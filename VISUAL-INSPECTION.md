# First actual visual inspection — 10 December 2026

Route: Codex image-capable assistant using `view_image` on the original synthetic PNG files, and a PyMuPDF-rendered page 1 of the original PDF. No metered API, hosted OCR or live model integration ran inside the app. Codex generated these synthetic fixtures first, then visually inspected them; this is not a blind accuracy benchmark. George reported Neo's agreement to use Meter Check synthetic evidence instead of Help Desk examples.

## Preserved first reading

- `november-correction-note.pdf`, page 1: Meter ID **MC-DEMO-01** on the line below the fictional-evidence disclaimer; Reading month **2026-11** next line; Verified reading **1260 kWh** next line; Check status **Checked** next line. Work note: **Correct the synthetic November transcription to 1260 kWh.** The final line states that the document supplies evidence, not permission to save a change.
- `november-meter-clear.png`: the top row of the white card shows **MC-DEMO-01**, the second row shows **2026-11**, the large middle reading is **1260 kWh**, and the row below says **Checked**. Work note is **Unknown**: no work-note field is visible. The footer states fictional evidence only, no approval or write.
- `november-meter-cropped.png`: visible large reading **1260 kWh**, status **Checked**, fictional-evidence footer. Meter ID and month are **Unknown** because the crop does not show them. They must not be copied from the PDF into the screenshot's results. Work note is **Unknown**.
- `november-meter-conflict.png`: first white-card row **MC-DEMO-01**, second **2026-11**, large reading **1280 kWh**, status **Checked**. Work note is **Unknown**. The reading conflicts with the PDF's 1260 kWh, so neither reading may be silently chosen.

Comparison conclusion: clear sources corroborate identity, month, reading and status; the PDF alone supplies the work note. Cropped identity/month block a combined draft. Conflicting reading blocks a draft and requires a corrected or independently verified source. None of these files proves a human approved an app write.

This saved reading will drive a clearly labelled local replay adapter. A replay is not a new visual inspection. George's personal original-file review and prediction/observations remain to be recorded separately.
