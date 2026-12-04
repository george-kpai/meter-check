# Meter Check Session 7 local practice

Assigned edition: `open-shed-session-07-personal-app-v1`. Base commit: `59855eb9bf6fe328cb1799f67f6d59bcfaab523a`. Branch: `codex/session-07-human-review`. This is a separate Git worktree; no push or deployment is authorized.

## Run and test

Use Python 3 to run `python serve.py`, then open http://127.0.0.1:8077/ . This server declares the correct MIME type for JavaScript modules on Windows. Do not use a file URL. Use a modern browser with Web Locks and local storage. Node runs the dependency-free checks with `node --test review.test.mjs`. Implementation was initially checked with Node v26.13.0, Git 2.42.0 and Python 3.11 on 4 December 2026.

## Practice correction

The isolated store starts with September 1000, October 1120 and November 1270 kWh. Propose November 1270 to 1260. The exact target, old and proposed values, record version and five-minute expiry are displayed. Creating a proposal persists metadata but leaves meter records and their write count unchanged.

The human clicks Approve or Decline. Approval and apply use one Web Lock on the practice store. The boundary checks the canonical proposal, role, decision record, expiry, allowed action/target, current version/value and proposed value. One localStorage snapshot contains the corrected record, consumed proposal and incremented meter write count. Repeats cannot write again. All cooperating app mutations use that same lock.

The original direct-save form is replaced in this practice copy; it cannot bypass review. History calculation and responsive presentation remain available for the seeded fictional readings. November usage changes from 150 (Abnormal use) to 140 (Within threshold) after the chosen correction.

## Human checks still needed

1. Create a proposal, inspect the exact values/expiry, then personally Decline. Confirm November 1270 and meter writes 0. Retry guarded write and inspect refusal.
2. Create a fresh proposal, inspect it, then personally Approve. Confirm November 1260, usage 140, Within threshold and meter writes 1.
3. Repeat the guarded write. Confirm no second write. Read the redacted decision log and record your own observations.

If five minutes pass, create a new proposal before deciding. Do not treat a coding instruction as approval of a specific in-app proposal. Existing Session 4 evidence remains in README.md and the original worktree.

## Limits and evidence

Storage key: `meter-check:session07:practice:v1`; no original `meter-check:reading:` keys are read or changed. No external calls, real records, database, model API or messages are involved. The preview binds only to loopback. Proposals and decision logs are separate from the count of meter-record writes.

The role selector is explicitly simulated, not secure identity. Anyone controlling the browser or localStorage can tamper with this local prototype. Web Locks protect cooperating same-origin tabs, not malicious storage editors. A shared production store must authenticate the reviewer and perform the same validations, record-version comparison, approval consumption and update inside one server/database transaction with an idempotency constraint. Browser success does not prove shared-store security.

Automated tests simulate decisions and a controlled clock; label them Codex-run tests. Personal approve/decline evidence must come from George's actual actions. A redacted decision record contains only a practice proposal ID, action, decision and reason. No grade, live database or hosted application check is implied.

Final tested commit, genuine human results and the six private Hub evidence entries remain pending. Keep this branch local until George separately authorizes source sharing; pushing this feature to the public Pages main branch would violate the local-only task.
