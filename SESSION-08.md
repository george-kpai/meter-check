# Session 8 — Meter Check evidence review

Assigned edition: `open-shed-session-08-personal-app-v1`. Branch: `codex/session-08-evidence-review`, based on the passed Session 7 commit `2cb97504fd63fbf8bdbd09876423274961d237ed`. George reported Neo's approval to use Meter Check synthetic evidence rather than the supplied Help Desk example.

## Run this exact source locally

From this folder, run `python serve.py` and open **http://127.0.0.1:8088/**. Python 3 serves static files with the correct JavaScript-module MIME type. Use a modern browser with local storage, Web Crypto and Web Locks. No installation, API key, Supabase, hosted Langfuse or paid model call is needed. Keep the published app untouched.

Automated checks: `node --test review.test.mjs evidence.test.mjs`. The actual development checks used Node v26.13.0 and Python 3.11. The app is buildless HTML/JavaScript. Do not regenerate fixture files to run it.

Session 8 uses a distinct origin/port and key `meter-check:session08:practice:v1`. The Session 7 store and passed evidence are preserved. A fresh browser profile/origin starts with September 1000, October 1120 and November 1270. Do not clear existing learner observations merely to repeat a check; use a fresh isolated browser profile or agree a supervised run.

## What the two routes actually do

1. **Original visual inspection:** Codex generated rights-cleared synthetic meter fixtures, opened original PNGs through `view_image`, and inspected a rendered original PDF page. The first actual reading is preserved in VISUAL-INSPECTION.md, dated 10 December 2026. This was AI-assisted fixture authoring followed by inspection, not a blind OCR benchmark. George still needs to inspect the originals himself.
2. **App replay:** the panel explicitly labels its output as a reviewed synthetic-fixture replay, not live OCR or a model call. PDF/PNG type, content signature and 2 MB limit are checked. SHA-256 byte hashes select only reviewed source readings in fixture-catalog.mjs. Renaming an exact original is allowed; changing bytes or supplying an unreviewed file safely refuses a replay. No arbitrary document extraction is implemented.

`make-fixtures.py` records how synthetic originals were made. It is not required for running the application and needs PyMuPDF/Pillow. Regeneration changes source bytes and may invalidate recorded hashes: re-inspect and review the catalog if originals change. Never silently inherit a reading from a filename. The rendered PDF-page PNG is for inspection, not a substitute accepted screenshot.

## Required fields and sources

One PDF and one original PNG must corroborate meter ID, month, reading and check status. The work note is shown as a document-only fact; it is not invented for the screenshot. See VISUAL-INSPECTION.md for exact page and screen locations.

- Note: MC-DEMO-01; 2026-11; 1260 kWh; Checked; synthetic transcription correction work note.
- Clear screenshot: same four required values; no work-note field.
- Crop: 1260 kWh and Checked visible; identity/month Unknown.
- Conflict: MC-DEMO-01 and 2026-11 visible, but 1280 kWh conflicts with the note's 1260.
- CSV is unsupported. The unreadable PNG is deliberately invalid. Oversized PNG is generated in browser memory solely to exercise the 2 MB refusal.

## Workflow and write boundary

Validate files → load reviewed readings → compare source facts. Missing/conflicting facts stop at comparison, before the evidence workflow calls its current-record reader. This does not prevent the pre-existing history view or before/after evidence check from reading the local baseline; the trace is specific to the evidence workflow.

Only agreeing sources may read the current November record and prepare a read-only draft. Processing evidence changes no record, proposals, decisions or write count. The UI displays the whole practice snapshot comparison before/after processing. A local trace records actual steps; it is not a hosted Langfuse trace.

Clicking **Send supported draft to human review** rechecks source bytes and current value/version, then creates a pending proposal in the existing Session 7 review panel with a new five-minute expiry. This is proposal metadata, not a meter-record write or approval. The person may inspect and decide later; no approval is performed by this evidence workflow. Do not click Approve for Session 8 zero-write checks.

The Session 7 guard is retained, including exact payload, role simulation, expiry/version checks and repeat-write prevention. Browser Web Locks coordinate cooperating same-origin tabs only. Local roles and replay hashes are not secure production authentication or attestation. A shared service would need authenticated permissions and an atomic database transaction/idempotency constraint.

## Checks and recording

George's pre-run prediction: no automatic change; human review and approval are required. Codex's per-case expected results were stated before browser checks. Automated fixture decisions are distinct from George's personal actions.

Use the Practice case selector and Compare selected practice case. Record each actual message, field comparison, trace, draft state and unchanged meter reading/write count. Try Clear, Cropped, Conflict, Unsupported, Oversized and Unreadable, then restore Clear to demonstrate recovery. Original files can also be selected using the local file inputs; no upload leaves the device.

Actual Codex-run outputs are saved under `evidence/session-08-browser-final.json` and `evidence/session-08-handoff.json`. All seven final browser comparisons left November 1270/version 1 and meter-record writes 0; every entire snapshot was unchanged. Handoff left the record unchanged with a pending proposal. Earlier first-run outputs are separately retained, including one capture while the status text was still processing. The final rerun waited for terminal UI messages.

One display issue was found and corrected: refused cases initially used a misleading work-note label for all rows. Refused rows now remain Unknown / Needs review. The affected cases were rerun and recorded. File metadata is now validated for both files before either file's bytes are opened.

## Submission checklist — six existing Hub entries

1. Repository URL: existing george-kpai/meter-check repository, with approved source sharing or supervised access to the exact Session 8 commit. This branch is not pushed yet.
2. Full tested commit: obtain the exact 40-character local commit after checks; include these local reproduction steps.
3. Sources and field comparison: synthetic source names, PDF/PNG and 2 MB contract, source locations, actual inspection route/date, values and Unknowns. Label replay separately.
4. Uncertainty/refusal/recovery: actual crop/conflict/unsupported or oversized results, recovery guidance and successful corrected-input rerun.
5. Safe handoff/write checks: unchanged values/counts and pending Session 7 proposal; no automatic approval or meter write.
6. Explanation/AI help/limits: George's own visual check and explanation, Codex implementation/tests, actual original-image route, and replay/security limits.

George makes his own declaration and final Hub submission. No PR, deployment, paid API or automatic write is required. This development branch remains local unless source sharing is separately approved. Do not merge into the Pages main branch.
