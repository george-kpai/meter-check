// Local classroom practice: deterministic matching, no model or network call.
export function answerQuestion(question, state) {
  const q = String(question).trim();
  const match = /^what is the (?:saved )?(september|october|november|december) 2026 meter reading\?$/i.exec(q);
  if (!match) return { reply: 'No saved answer found for that question.', source: null };
  const months = {september:'09', october:'10', november:'11', december:'12'};
  const month = '2026-' + months[match[1].toLowerCase()];
  const name = match[1][0].toUpperCase() + match[1].slice(1).toLowerCase();
  const record = state.records?.[month];
  if (!record) return { reply: `No saved reading found for ${name} 2026.`, source: null };
  if (!Number.isFinite(record.value) || !Number.isInteger(record.version) || record.version < 1)
    return {reply: 'Saved record is invalid; review the record before using it.', source: null};
  return { reply: `The saved ${name} 2026 meter reading is ${new Intl.NumberFormat('en-GB').format(record.value)} kWh.`,
    source: `Local practice store: records["${month}"], version ${record.version}.` };
}
export function mountChatbot(readState) {
  const form = document.getElementById('chatbot-form');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const reply = document.getElementById('chatbot-reply');
    const source = document.getElementById('chatbot-source');
    try {
      const result = answerQuestion(document.getElementById('chatbot-question').value, readState());
      reply.textContent = result.reply;
      source.textContent = result.source ? 'Source: ' + result.source : 'Source: No matching saved record.';
    } catch {
      reply.textContent = 'Practice records are unavailable. No answer confirmed; try again when storage is available.';
      source.textContent = 'Source: Unavailable.';
    }
  });
}
