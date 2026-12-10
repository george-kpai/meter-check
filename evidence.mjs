import { catalog } from './fixture-catalog.mjs';
export const MAX_BYTES = 2 * 1024 * 1024;
export const REQUIRED = ['meterId', 'month', 'reading', 'status'];
export const ROUTE = 'Reviewed synthetic-fixture replay — no live OCR/model call';
const signature = (bytes, prefix) => prefix.every((n,i) => bytes[i] === n);
function checkContract(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf','png'].includes(ext)) throw new Error('Unsupported file. Choose an approved PDF or PNG, at most 2 MB.');
  if (file.size > MAX_BYTES) throw new Error('File exceeds 2 MB. Choose a smaller approved PDF or PNG.');
  if (!file.size) throw new Error('Empty file. Supply a readable original PDF or PNG.');
  return ext;
}
export async function inspectFixture(file) {
  const ext = checkContract(file);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.length !== file.size) throw new Error('File size changed. Select the original file again.');
  if (!(ext === 'pdf' ? signature(bytes,[37,80,68,70,45]) : signature(bytes,[137,80,78,71,13,10,26,10]))) {
    throw new Error('Unreadable or mismatched file content. Supply a valid original PDF or PNG.');
  }
  const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const found = catalog[digest];
  if (!found || found.type !== ext) throw new Error('No reviewed reading for these exact bytes. Inspect this original through the approved vision route before adding a replay.');
  return { ...structuredClone(found), selectedName: file.name, sha256: digest, route: ROUTE };
}
export async function compareEvidence(files, readRecord) {
  const trace = [];
  const record = (step, outcome) => trace.push({ step, outcome });
  let sources=[];
  try {
    record('Validate files','Checking PDF/PNG and 2 MB contract before replay.');
    if (files.length !== 2) throw new Error('Choose one approved PDF note and one original PNG screenshot.');
    // Reject unsupported/oversized inputs before reading either file's bytes.
    files.forEach(checkContract);
    for (const file of files) sources.push(await inspectFixture(file));
    if (sources.filter(s=>s.type==='pdf').length!==1 || sources.filter(s=>s.type==='png').length!==1) throw new Error('Choose one PDF and one PNG; two of the same type cannot corroborate the record.');
    record('Load reviewed source readings', ROUTE);
    const [doc,screen] = [sources.find(s=>s.type==='pdf'),sources.find(s=>s.type==='png')];
    const fields = REQUIRED.map(field=>({ field, document:doc.fields[field] ?? null, screenshot:screen.fields[field] ?? null,
      state:doc.fields[field] == null || screen.fields[field] == null ? 'Unknown / Needs review' : doc.fields[field] !== screen.fields[field] ? 'Conflict / Needs review':'Supported' }));
    record('Compare sources', fields.map(f=>`${f.field}: ${f.state}`).join('; '));
    if (fields.some(f=>f.state!=='Supported')) {
      const missing=fields.some(f=>f.document===null || f.screenshot===null);
      return { status:'Needs review',route:ROUTE,sources,fields,trace,draft:null,
        message:missing?'Identity or required fields are hidden. Supply an uncropped, readable original; do not infer them from the other source.':'Sources disagree. Obtain corrected or independently verified evidence; keep both values visible.' };
    }
    if (doc.fields.meterId!=='MC-DEMO-01' || doc.fields.month!=='2026-11') throw new Error('Evidence does not match the permitted fictional meter/month.');
    record('Read current practice record','Sources agree; reading current value now.');
    const current = readRecord();
    if (!current || !Number.isFinite(current.value) || !Number.isInteger(current.version)) throw new Error('Practice record unavailable. Restore the local practice read path and retry.');
    const proposed = doc.fields.reading;
    const draft = { meterId:doc.fields.meterId,target:doc.fields.month,current:current.value,proposed,version:current.version,
      action:'correct-reading',sources:sources.map(s=>({file:s.file,sha256:s.sha256})) };
    record('Prepare read-only draft', proposed===current.value?'Already matches; no correction needed.':'Draft ready for separate human review; no write.');
    return {status:proposed===current.value?'Already matches':'Supported',route:ROUTE,sources,fields,trace,draft,
      message:proposed===current.value?'The saved reading already matches the evidence. No change is needed.':'Sources agree. Review the exact draft; evidence processing made no meter write.'};
  } catch(error) {
    record('Stop safely',error.message);
    return {status:'Refused',route:ROUTE,sources:[],fields:[],trace,draft:null,message:error.message};
  }
}
