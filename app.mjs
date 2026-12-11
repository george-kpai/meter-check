import { mountChatbot } from './chatbot.mjs';
import { initialState, createReviewStore } from './review.mjs';
import { mountEvidencePanel } from './evidence-ui.mjs';
// New origin and key preserve the passed Session 7 practice evidence.
const STORE_KEY = 'meter-check:session10:practice:v1';
const $ = id => document.getElementById(id);
const adapter = {
  read: () => JSON.parse(localStorage.getItem(STORE_KEY) || JSON.stringify(initialState())),
  write: state => localStorage.setItem(STORE_KEY, JSON.stringify(state))
};
const store = createReviewStore(adapter);
let displayed = null;
const format = new Intl.NumberFormat('en-GB');
function render() {
  const state = store.read();
  const entries = Object.entries(state.records).sort(([a],[b])=>a.localeCompare(b));
  let previous=null, previousUsage=null;
  const rows=entries.map(([month,r])=>{
    const usage=previous===null?null:r.value-previous;
    const comparison=previousUsage>0?(usage*5>previousUsage*6?'Abnormal use':'Within threshold'):'No comparison';
    previous=r.value; previousUsage=usage;
    return [new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z')),
      format.format(r.value),usage===null?'Baseline':format.format(usage),comparison];
  }).reverse();
  const body=$('history').tBodies[0]; body.replaceChildren(); $('history-cards').replaceChildren();
  for (const values of rows) {
    const row=body.insertRow(); const card=document.createElement('li'); const dl=document.createElement('dl');
    values.forEach((value,i)=>{
      const cell=row.insertCell(); const dd=document.createElement('dd');
      if(value==='Abnormal use') for(const el of [cell,dd]) { const badge=document.createElement('span'); badge.className='badge'; badge.textContent=value; el.append(badge); }
      else {cell.textContent=value;dd.textContent=value;}
      const dt=document.createElement('dt');dt.textContent=['Month:','Meter reading (kWh):','Monthly usage (kWh):','Comparison status:'][i];dl.append(dt,dd);
    });card.append(dl);$('history-cards').append(card);
  }
  $('write-count').textContent=String(state.writes);
  $('record-value').textContent=`${state.records['2026-11'].value} kWh (version ${state.records['2026-11'].version})`;
  $('decision-log').textContent=JSON.stringify(state.decisions,null,2);
  $('proposal-state').textContent=displayed?state.proposals[displayed.id]?.status || 'unknown':'No proposal';
}
function reviewDisplay() {
  $('proposal-details').textContent=displayed?JSON.stringify({
    proposalId:displayed.id,action:displayed.action,target:displayed.target,
    current:displayed.current+' kWh',proposed:displayed.proposed+' kWh',
    recordVersion:displayed.version,expiresAt:new Date(displayed.expiresAt).toISOString()
  },null,2):'Create a proposal to inspect the exact correction.';
}
async function transaction(fn) {
  if(!navigator.locks || location.protocol==='file:') {
    $('review-result').textContent='Use the localhost preview in a browser with Web Locks. Writes are blocked here.';return;
  }
  try {
    const result=await navigator.locks.request(STORE_KEY,fn);
    $('review-result').textContent=result.ok?(result.reason||'Proposal created. Meter record unchanged.'):result.reason;
    render();reviewDisplay();
    return result;
  } catch { $('review-result').textContent='Practice storage unavailable. No successful write confirmed.'; return {ok:false,reason:'Practice storage unavailable.'}; }
}
$('create-proposal').addEventListener('click',()=>transaction(()=>{
  const result=store.propose({target:'2026-11',proposed:Number($('proposed-reading').value),note:$('practice-note').value});
  if(result.ok)displayed=result.proposal;return result;
}));
$('approve-proposal').addEventListener('click',()=>transaction(()=>{
  const role=$('reviewer-role').value;
  const decision=store.decide(displayed,'approved',role);
  return decision.ok?store.apply(displayed,role):decision;
}));
$('decline-proposal').addEventListener('click',()=>transaction(()=>store.decide(displayed,'declined',$('reviewer-role').value)));
$('repeat-write').addEventListener('click',()=>transaction(()=>store.apply(displayed,$('reviewer-role').value)));
window.addEventListener('storage',event=>{if(event.key===STORE_KEY)render();});
try {render();reviewDisplay();}catch {$('review-result').textContent='Practice storage unavailable.';}
mountEvidencePanel(()=>store.read(),draft=>transaction(()=>{
  const record=store.read().records[draft.target];
  if(!record || record.version!==draft.version || record.value!==draft.current) return {ok:false,reason:'Record changed. Compare the evidence again.'};
  const result=store.propose({target:draft.target,proposed:draft.proposed,
    note:'Reviewed evidence draft: '+draft.sources.map(s=>s.file+' SHA-256 '+s.sha256).join('; ')});
  if(result.ok){displayed=result.proposal;$('proposed-reading').value=String(draft.proposed);}
  return result;
}));

mountChatbot(() => {
  // Fault injection is opt-in, loopback-only and separate from meter records.
  const testing = ['127.0.0.1', 'localhost'].includes(location.hostname) &&
    new URLSearchParams(location.search).get('classroomTests') === '1';
  if (testing && sessionStorage.getItem('meter-check:test-only-outage') === '1')
    throw new Error('Simulated local lookup outage');
  return store.read();
});
