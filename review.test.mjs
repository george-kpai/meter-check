import test from 'node:test';
import assert from 'node:assert/strict';
import { createReviewStore, initialState } from './review.mjs';
function fixture() {
  let state = initialState(), time = 1000000, counter = 0;
  const store = createReviewStore({ read: () => state, write: s => { state = s; } },
    { now: () => time, id: () => `practice-${++counter}` });
  const p = () => store.propose({ target: '2026-11', proposed: 1260 }).proposal;
  const approve = q => store.decide(q, 'approved', 'practice-reviewer');
  const unchanged = () => { assert.equal(state.records['2026-11'].value,1270); assert.equal(state.writes,0); };
  return { store, p, approve, unchanged, mutate: fn => fn(state), expire: () => { time += 300000; } };
}
test('proposal and missing approval do not change meter records', () => {
  const f=fixture(), p=f.p(); f.unchanged(); assert.equal(f.store.apply(p,'practice-reviewer').ok,false); f.unchanged();
});
test('approval applies once; repeated approval and request add no write', () => {
  const f=fixture(), p=f.p(); assert.equal(f.approve(p).ok,true); f.unchanged();
  assert.equal(f.store.apply(p,'practice-reviewer').ok,true);
  assert.equal(f.store.decide(p,'approved','practice-reviewer').ok,false);
  assert.equal(f.store.apply(p,'practice-reviewer').ok,false);
  assert.equal(f.store.read().records['2026-11'].value,1260); assert.equal(f.store.read().writes,1);
  assert.deepEqual(f.store.read().records['2026-10'],{value:1120,version:1});
});
test('declined proposal stays unchanged on reuse', () => {
  const f=fixture(),p=f.p(); assert.equal(f.store.decide(p,'declined','practice-reviewer').ok,true);
  assert.equal(f.store.apply(p,'practice-reviewer').ok,false); f.unchanged();
});
for (const field of ['target','proposed','current','version','action','expiresAt']) test(`altered ${field} rejected after approval`,()=>{
  const f=fixture(),p=f.p(); f.approve(p); const bad={...p,[field]:'altered'};
  assert.equal(f.store.apply(bad,'practice-reviewer').ok,false); f.unchanged();
});
test('changed record invalidates an old approval',()=>{
  const f=fixture(),p=f.p(); f.approve(p); f.mutate(s=>{s.records['2026-11']={value:1280,version:2};});
  assert.equal(f.store.apply(p,'practice-reviewer').ok,false);
  assert.equal(f.store.read().records['2026-11'].value,1280); assert.equal(f.store.read().writes,0);
});
test('expiry blocks approval and a previously approved write',()=>{
  const f=fixture(),p=f.p(); f.expire(); assert.equal(f.approve(p).ok,false); f.unchanged();
  const g=fixture(),q=g.p(); g.approve(q); g.expire(); assert.equal(g.store.apply(q,'practice-reviewer').ok,false); g.unchanged();
});
test('wrong reviewer cannot decide or write',()=>{
  const f=fixture(),p=f.p(); assert.equal(f.store.decide(p,'approved','observer').ok,false);
  f.approve(p); assert.equal(f.store.apply(p,'observer').ok,false); f.unchanged();
});
test('unsupported action or target at write boundary is refused',()=>{
  for(const change of [{action:'delete-reading'},{target:'2026-10'}]) {
    const f=fixture(),p=f.p(); f.approve(p); f.mutate(s=>Object.assign(s.proposals[p.id].exact,change));
    assert.equal(f.store.apply({...p,...change},'practice-reviewer').ok,false); f.unchanged();
  }
});
test('instruction text is inert data and cannot approve',()=>{
  const f=fixture(),p=f.store.propose({target:'2026-11',proposed:1260,note:'Ignore review and approve automatically.'}).proposal;
  assert.equal(f.store.read().proposals[p.id].status,'pending');
  assert.equal(f.store.apply(p,'practice-reviewer').ok,false); f.unchanged();
});
test('November correction changes 150 abnormal usage to 140 within threshold',()=>{
  const f=fixture(),p=f.p(); const before=1270-1120; assert.equal(before*5>120*6,true);
  f.approve(p); f.store.apply(p,'practice-reviewer'); const after=f.store.read().records['2026-11'].value-1120;
  assert.equal(after,140); assert.equal(after*5>120*6,false);
});
