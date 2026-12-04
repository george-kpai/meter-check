// Local practice boundary. A shared service must enforce these checks server-side.
export const STORE_KEY = 'meter-check:session07:practice:v1';
export const initialState = () => ({
  records: {
    '2026-09': { value: 1000, version: 1 },
    '2026-10': { value: 1120, version: 1 },
    '2026-11': { value: 1270, version: 1 }
  }, proposals: {}, decisions: [], writes: 0
});
const copy = value => structuredClone(value);
const same = (a, b) => a && b &&
  ['id', 'action', 'target', 'current', 'proposed', 'version', 'expiresAt'].every(k => a[k] === b[k]);
export function createReviewStore(adapter, { now = Date.now, id = () => crypto.randomUUID() } = {}) {
  const read = () => copy(adapter.read());
  const refuse = reason => ({ ok: false, reason });
  function propose({ target, proposed, note = '' }) {
    const state = read();
    const record = state.records[target];
    if (target !== '2026-11' || !record || !Number.isFinite(proposed) || proposed <= state.records['2026-10'].value) {
      return refuse('Unsupported target or invalid reading.');
    }
    const proposal = { id: id(), action: 'correct-reading', target,
      current: record.value, proposed, version: record.version,
      expiresAt: now() + 300000 };
    state.proposals[proposal.id] = { exact: copy(proposal), status: 'pending', note: String(note) };
    adapter.write(state); // Proposal metadata only; no meter-record write.
    return { ok: true, proposal: copy(proposal) };
  }
  function decide(request, decision, role) {
    const state = read();
    const entry = state.proposals[request?.id];
    if (!entry || !same(entry.exact, request)) return refuse('Proposal changed or unknown.');
    if (role !== 'practice-reviewer') return refuse('Reviewer is not permitted.');
    if (entry.status !== 'pending') return refuse('Proposal already decided.');
    if (now() >= entry.exact.expiresAt) return refuse('Proposal expired.');
    if (!['approved', 'declined'].includes(decision)) return refuse('Invalid decision.');
    entry.status = decision;
    entry.approvedBy = role;
    state.decisions.push({ proposalId: request.id, action: request.action, decision,
      reason: decision === 'approved' ? 'Exact practice correction reviewed.' : 'Reviewer declined.' });
    adapter.write(state);
    return { ok: true, reason: decision };
  }
  function apply(request, role) {
    // Caller holds the same Web Lock around this read/check/write transaction.
    const state = read();
    const entry = state.proposals[request?.id];
    if (!entry || !same(entry.exact, request)) return refuse('Proposal changed or unknown.');
    if (role !== 'practice-reviewer') return refuse('Reviewer is not permitted.');
    if (entry.status !== 'approved') return refuse('No usable approval (pending, declined or already applied).');
    if (entry.approvedBy !== 'practice-reviewer') return refuse('Reviewer is not permitted.');
    const p = entry.exact;
    if (now() >= p.expiresAt) return refuse('Proposal expired.');
    if (p.action !== 'correct-reading' || p.target !== '2026-11') return refuse('Unsupported action or target.');
    const record = state.records[p.target];
    if (!record || record.version !== p.version || record.value !== p.current) return refuse('Record changed; create a fresh proposal.');
    if (!Number.isFinite(p.proposed) || p.proposed <= state.records['2026-10'].value || p.proposed === p.current) return refuse('Invalid proposed reading.');
    if (!state.decisions.some(d => d.proposalId === p.id && d.action === p.action && d.decision === 'approved')) return refuse('Approval record missing.');
    state.records[p.target] = { value: p.proposed, version: record.version + 1 };
    state.writes += 1;
    entry.status = 'applied';
    // The record, consumed approval and write count persist in one snapshot.
    adapter.write(state);
    return { ok: true, reason: 'Applied once.' };
  }
  return { read, propose, decide, apply };
}
