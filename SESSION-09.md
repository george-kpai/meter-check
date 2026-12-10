# Session 9 — Meter Check read-only Chatbot

Assigned edition: open-shed-session-09-product-owner-app-v1.
Local classroom practice: deterministic matching of supported question templates against the same current browser records as history. No live model, network call, API key or hosted trace. Live selected/reported model and matching trace ID checks remain pending. OPENAI_MODEL is not configured in this practice mode.

Run `node --test review.test.mjs evidence.test.mjs chatbot.test.mjs`.
Run `python serve-session09.py` and open http://127.0.0.1:8089/ . This launcher binds only to loopback and serves .mjs as text/javascript. If port 8089 is already in use, use the existing preview or stop only your own preview before starting another. Historical serve.py still uses Session 8 port 8088.

Open Chatbot and ask:
1. What is the saved November 2026 meter reading? Expected initial answer: 1,270 kWh; source records["2026-11"], version 1.
2. What is the December 2026 meter reading? Expected: No saved reading found for December 2026.

Storage key: meter-check:session09:practice:v1. Missing storage reads the fictional seed without persisting it. Read-only chat does not create proposals, approvals or record writes. It reads current saved values, not pending correction evidence. Matching is deliberately limited and is not general natural-language understanding. Source identifies the local record, not an independently verified physical meter.

No push, merge, deployment or live API use is authorised by this document. Personal observations and final declarations belong to George. Record actual browser results separately from automated checks.
