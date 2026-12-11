# Session 10 — Meter Check browser checks

Local classroom practice based on the current Session 10 product-owner requirements. This is a user-requested adaptation to Meter Check, not the supplied Open Shed browser-lab exercise. The pinned Hub assignment still names open-shed-session-10-assessed-v1 and its connected Open Shed repository/PR route. Trainer assessment mapping remains unresolved. Do not claim this adaptation fulfils that handoff automatically.

## Setup and run

- Node 22.14.0 (.nvmrc), Cucumber 12.9.0 and Playwright 1.62.1, with exact package-lock.json.
- Run npm ci --ignore-scripts using the prepared Node runtime. No browser installation is performed by this command.
- These checks deliberately use the existing installed Google Chrome (Playwright channel chrome), rather than a downloaded pinned Chromium. Actual browser version is recorded per scenario. This differs from the original lab browser setup.
- Run npm run test:unit, then npm run test:browser with Node 22.14.0 active.
- The browser runner starts and closes its own ephemeral 127.0.0.1 server. No external BASE_URL or manual preview is needed. Each scenario uses a fresh browser context and fictional seeded local storage.
- output/session-10/<timestamp>/ contains actual cucumber.html, cucumber.json, console.txt, run.json, per-scenario observations/screenshots and an intermediate outage screenshot. Output and node_modules are ignored. Preserve genuine failures rather than overwriting a prior run.

## Three executing Gherkin scenarios

features/chatbot.feature binds to reusable browser-tests/steps.mjs:
1. November saved answer: exact 1,270 kWh reply and records["2026-11"], version 1 source.
2. December missing answer: exact no-match reply and no matching saved record.
3. Simulated outage then retry: first show a good answer, inject a local lookup failure, assert the retry message and Source: Unavailable replace it, remove the fault, and assert the correct saved answer/source return.

Each checks the complete persisted fictional snapshot remains byte-for-byte unchanged, writes are zero and there is no proposal. Browser traffic is restricted to GETs on the runner's origin; the server restricts served paths. No live AI, paid API, public players or deployed systems are tested. Live model/trace checks remain pending. Local browser automation is not CI.

## Fault boundary and limits

Only a loopback hostname, explicit ?classroomTests=1 query and sessionStorage flag meter-check:test-only-outage=1 together enable the injected exception before reading records. The flag is separate from meter records and is controlled by the test steps. Without the query, ordinary practice ignores it. The catch handler displays a retry message. This simulates a local lookup outage, not an OpenAI/provider failure or actual service availability.

Session 10 uses meter-check:session10:practice:v1. Earlier sessions and their browser state are preserved. Generated observations identify Codex as operator; George's later personal observations must be labelled separately. run.json records the base commit plus dirty working-tree status and source hashes; use baseCommit as the exact tested revision only when workingTree is empty. A dirty run identifies a base revision plus the recorded source hashes, not a clean tested commit. No CI run, push, PR, merge or deployment is claimed.

The current requested three scenarios do not include the separate deliberately wrong expectation exercise in the older pinned workbook. No deliberate failure or correction is claimed from a green run.
