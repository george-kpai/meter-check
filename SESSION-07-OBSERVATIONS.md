# Session 7 genuine local observations

Date: 4 December 2026, Europe/London. Environment: browser preview at `http://127.0.0.1:8077/`, isolated fictional Session 7 store. These observations precede the final source commit; final commit and reproduction checks are recorded separately during handoff.

## Approved correction — George operated approval

Codex prepared proposal `8c3b9d71-7c55-4222-a130-f542bb58fba2`: action `correct-reading`, target `2026-11`, current 1270 kWh, proposed 1260 kWh, record version 1, expiry `2026-12-04T03:05:37.750Z`.

Before: November reading 1270, usage 150, Abnormal use, meter-record writes 0. Proposal creation did not change these values. George confirmed in chat that he personally clicked Approve exact proposal and apply once. Codex subsequently inspected the page and decision log: reading 1260, version 2, usage 140, Within threshold, meter-record writes 1, decision approved. The approval click itself was not operated by Codex.

## Meaningful decline — George operated decline and retry

Codex prepared a fresh proposal with distinct current/proposed values. Before creation: November 1260 kWh, version 2, usage 140, Within threshold, cumulative meter-record writes 1.

Exact proposal displayed for review:

```json
{
  "proposalId": "54ae482a-4109-4168-9bac-84cb4eca47b3",
  "action": "correct-reading",
  "target": "2026-11",
  "current": "1260 kWh",
  "proposed": "1250 kWh",
  "recordVersion": 2,
  "expiresAt": "2026-12-04T03:31:00.653Z"
}
```

Expected: proposal alone makes no meter-record write; decline and subsequent guarded-write attempt also make no meter-record write. George was instructed to inspect the values/expiry, click Decline proposal, then Check guarded write (no new approval). George reported done. Codex then inspected the live DOM without making either decision.

Observed: proposal state declined; refusal `No usable approval (pending, declined or already applied).`; November still 1260 kWh, version 2; usage still 140 and Within threshold. Cumulative meter-record writes remained 1. Therefore this declined case added **zero writes**.

Redacted decision record visible in the app:

```json
{
  "proposalId": "54ae482a-4109-4168-9bac-84cb4eca47b3",
  "action": "correct-reading",
  "decision": "declined",
  "reason": "Reviewer declined."
}
```

An earlier declined no-op proposal (1260 to 1260) remains in history; it is not substituted for this stronger case.

## Other evidence and limitations

Codex ran `node --test review.test.mjs`: 15 passing, 0 failing. These use in-memory fictional fixtures, simulated decisions and a controlled test clock. They cover proposal-only/missing approval, approve once and repeat, decline, altered proposal fields, changed record, expiry, wrong reviewer, unsupported action/target, instruction text, and derived usage/flag. They are automated local unit tests, not George's personal clicks or shared-database proof.

The browser role is simulated. Production authentication, server-side permissions and shared-database transactions are not demonstrated. Nothing has been pushed, published, sent externally or submitted. Final source commit, source-access arrangement and six private Hub fields are addressed separately during handoff.

## George's explanation (provided in chat)

The app must re-check approval at the save point because approval can go stale — the proposal may expire, be declined, be replayed, or the underlying record may have changed between the decision and the write. Checking and writing inside the same locked operation ensures only the exact, still-valid, unused approval can change the record and prevents races and double-writes. In this local prototype that atomic boundary is a browser Web Lock, but a production version would additionally need authenticated reviewer permissions and an atomic server/database transaction with an idempotency constraint — the browser controls alone do not provide that security.

George supplied the explanation above after AI guidance about approval validation and prototype limits. It is not presented as unaided assessment work. Codex implemented the prototype, wrote and ran automated tests, prepared proposals and inspected outcomes. George chose the action, personally approved the original correction, and personally declined and retried the meaningful second correction.
