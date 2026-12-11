# Meter Check

**Session 10 local classroom practice:** see [SESSION-10.md](SESSION-10.md) for three Gherkin/Playwright browser checks, exact setup, generated reports and assessment limits. Older session instructions below are historical.

**Session 9 local classroom practice:** see [SESSION-09.md](SESSION-09.md). Run `python serve-session09.py` and open http://127.0.0.1:8089/ for the read-only Chatbot. Live model and trace checks remain pending. Earlier session notes below are historical.

**Session 8 local practice:** start with [SESSION-08.md](SESSION-08.md). It documents the evidence panel, original visual inspection, labelled replay, zero-write checks and local preview on port 8088. Session 7/4 notes below are historical context. No Session 8 deployment has occurred.

**Session 7 local practice:** this branch contains an isolated approval-before-write exercise. Start with [SESSION-07.md](SESSION-07.md) for current run instructions and limitations, and [SESSION-07-OBSERVATIONS.md](SESSION-07-OBSERVATIONS.md) for attributed human observations. The Session 4 notes below are preserved historical evidence, not the current branch's run instructions. Nothing on this branch has been deployed.

Session 4 personal app, material edition `open-shed-session-04-personal-sites-v2`.

## Purpose

A browser-local log for synthetic monthly electricity meter readings. Save a reading, inspect usage since the previous recorded month, and see an abnormal-use flag when usage is more than 20% above the previous positive usage interval. This is a learning demonstration, not a billing or diagnostic tool.

## Run

Open `index.html` in a modern browser with JavaScript and local storage enabled. Alternatively, from this folder run `python -m http.server 8045 --bind 127.0.0.1` and open `http://127.0.0.1:8045/`. No package installation, API key or external service is required.

An empty log is seeded with synthetic readings: September 2026 = 1000, October = 1120, November = 1270. Changes remain in this browser and origin; they do not follow another device or hosted URL.

## Source and actual checks

Recovered from the learner's Git bundle at `a5cb468dc5b62c9698c5a5322b9ec8a4277876b2`. The app source was not changed during recovery. The following checks were operated by Codex through the browser on 27 November 2026, Europe/London, against that commit served on localhost. They are local observations, not learner-operated checks, GitHub CI or hosted-demo checks.

| Check | Expected | Observed |
| --- | --- | --- |
| Main action | Save August 2026 = 900; show success and a new oldest row. | `Reading saved.` appeared; August was 900 and Baseline. September usage became 100, October 120, November 150 with Abnormal use. |
| Empty input | Saving blank fields should show errors without adding a reading. | `Enter a month.` and `Enter a meter reading.` appeared; the original three rows remained. |
| Narrow window and repeated action | At a 375 × 375 CSS viewport, show labelled cards instead of the table; save July 2026 = 800. | Cards showed all four labels newest first and retained November's Abnormal use badge. Saving succeeded and July appeared as Baseline. DOM measurements reported viewport width 375 and document scroll width 360. |
| Reload | Previously saved August reading should remain. | August 2026 = 900 remained after page reload. |

## Reviewed improvement and provenance

The original Meter Check chat contains report that a 375 × 375 browser test still showed a table. I requested stacked mobile cards, then specified a 480px breakpoint. The final HTML contains both representations and CSS selects cards at widths up to 480px and the table above that width. The current repeat check confirmed cards at 375px. The original problem is reported in the earlier chat; this repository's single original commit does not contain the before version. 

## Review, privacy and limits

- This source contains synthetic examples and browser-local storage; no network calls, external assets or credentials were found in the HTML review.
- There is no account system, cloud sync, editing or deletion control. Clearing browser data may remove readings.
- Usage is the difference between recorded entries, even if months are skipped. Decreasing cumulative readings are accepted and can produce negative usage. Real meter rollover/replacement and billing rules are not implemented.
- Browser storage failures are reported. Cross-device support and all browser combinations have not been established.
- README was prepared by Codex. The earlier chat records instructions/review and AI-assisted implementation. Trainee must review this account and provide personal explanation and declaration.
- GitHub publication, matching hosted version, hosted main-action repeat and teacher access remain pending. An existing owner-only Sites version has a different source commit; reconcilliation must be done before submission.

## Submission handoff

Submit only after approving the repository and deployment, confirming the final full commit, repeating the hosted main action, and arranging teacher access. If this README or hosting configuration is committed, use the final tested descendant commit for submission and retain the original recovery commit in history. Personal declarations and final submission belong to the Trainee.
