import { compareEvidence } from './evidence.mjs';
const $=id=>document.getElementById(id);
export function mountEvidencePanel(readState, handoff) {
  let result=null, selected=[],generation=0;
  function invalidate() {generation++;result=null;selected=[];$('handoff-evidence').disabled=true;$('evidence-draft').textContent='No current supported draft.';}
  function output(value) {
    result=value;
    $('evidence-result').textContent=`${value.status}: ${value.message}`;
    $('evidence-route').textContent=value.route;
    $('evidence-trace').textContent=JSON.stringify(value.trace,null,2);
    $('evidence-draft').textContent=value.draft?JSON.stringify(value.draft,null,2):'No draft. No automatic write.';
    $('handoff-evidence').disabled=value.status!=='Supported';
    const body=$('evidence-fields');body.replaceChildren();
    const doc=value.sources.find(s=>s.type==='pdf'),screen=value.sources.find(s=>s.type==='png');
    for(const field of ['meterId','month','reading','status','note']) {
      const row=document.createElement('tr');
      const show=s=>s?`${s.fields[field]??'Unknown'} — ${s.file}; ${s.locations[field]}`:'Unknown — no inspected source';
      const state=value.fields.find(f=>f.field===field)?.state || (field==='note' && doc?'Single-source work note / not corroborated':'Unknown / Needs review');
      for(const text of [field,show(doc),show(screen),state]) {const cell=document.createElement('td');cell.textContent=text;row.append(cell);}
      body.append(row);
    }
  }
  async function run(files) {
    invalidate();const runId=generation;
    const before=readState();
    $('evidence-result').textContent='Checking the selected files…';
    const value=await compareEvidence(files,()=>readState().records['2026-11']);
    if(runId!==generation)return;
    selected=files;output(value);
    const after=readState();
    $('evidence-write-check').textContent=`Before: November ${before.records['2026-11'].value} kWh, meter writes ${before.writes}. After: November ${after.records['2026-11'].value} kWh, meter writes ${after.writes}. ${JSON.stringify(before)===JSON.stringify(after)?'Entire practice snapshot unchanged.':'State changed concurrently; review before proceeding.'}`;
    if(JSON.stringify(before)!==JSON.stringify(after)){$('handoff-evidence').disabled=true;result=null;}
  }
  async function fixture(name) {
    const response=await fetch('./fixtures/'+name);
    if(!response.ok)throw new Error('Local fixture unavailable. Restore the supplied file and retry.');
    return new File([await response.arrayBuffer()],name,{type:name.endsWith('.pdf')?'application/pdf':name.endsWith('.png')?'image/png':'text/csv'});
  }
  $('fixture-case').addEventListener('change',invalidate);
  for(const id of ['evidence-pdf','evidence-png'])$(id).addEventListener('change',invalidate);
  $('run-fixture').addEventListener('click',async()=>{
    invalidate();
    try {
      const kind=$('fixture-case').value;
      const note=await fixture('november-correction-note.pdf');
      const other=kind==='oversized'?new File([new Uint8Array(2*1024*1024+1)],'oversized.png',{type:'image/png'}):
        await fixture({clear:'november-meter-clear.png',cropped:'november-meter-cropped.png',conflict:'november-meter-conflict.png',unsupported:'unsupported.csv',unreadable:'unreadable.png'}[kind]);
      await run([note,other]);
    }catch(error){$('evidence-result').textContent='Refused: '+error.message;}
  });
  $('run-upload').addEventListener('click',()=>{
    const files=[$('evidence-pdf').files[0],$('evidence-png').files[0]].filter(Boolean);
    run(files).catch(error=>{$('evidence-result').textContent='Refused: '+error.message;});
  });
  $('handoff-evidence').addEventListener('click',async()=>{
    if(result?.status!=='Supported'||!result.draft)return;
    const expected=result.draft;
    $('handoff-evidence').disabled=true;
    // Revalidate original bytes; the guarded callback also checks the current record.
    const fresh=await compareEvidence(selected,()=>readState().records['2026-11']);
    if(fresh.status!=='Supported'||JSON.stringify(fresh.draft)!==JSON.stringify(expected)) {
      invalidate();$('evidence-result').textContent='Needs review: evidence or current record changed. Compare again.';return;
    }
    const outcome=await handoff(expected);
    $('evidence-result').textContent=outcome?.ok?'Evidence draft handed to the Session 7 review step. Inspect its exact values and expiry. No approval was given by evidence processing.':`Needs review: ${outcome?.reason || 'Handoff unavailable.'} Compare again before retrying.`;
  });
}
