# Shortlist

A job board for the weeks when three companies are interviewing you and each has a different copy of your CV.

![Shortlist application stages](docs/board.png)

Open Mosaic, change its stage to Offer and clear the interview time. Save and reopen it to see the transition history. Search filters the cards while totals continue to describe the entire board. Clear board removes the examples. Export JSON includes all notes and CV text, so keep the file private.

## Design notes

- Each application keeps its own CV label and plain text snapshot. Editing one does not rewrite what another company received. Binary attachments and import are outside this version.
- In public/board.mjs the stage history grows only on a transition. The counters and reminders are derived each time. An interview today plus an overdue follow-up counts as two actions. Closing the card suppresses both.
- Dates use local calendar days. A past interview stays highlighted until cleared or closed. To explore the tradeoff, change the reminder rule to consider minutes and add a test for the end of the day.

## Run locally

From the repository root with Python 3.12, run `python -m http.server 8080 --bind 127.0.0.1 --directory public` and open http://127.0.0.1:8080. No bundler, account or API key is needed.

Use Node 24 for the logic tests. The browser check starts a temporary server and refreshes the screenshot with fictional data.

```sh
node --test
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

## Boundaries

One browser profile, one origin, one tab at a time. Browser storage is unencrypted and clearing site data removes edits. Use sample data on a dedicated local origin. Reminders appear in the open page only. There is no cloud sync or background service.

Built with Codex assistance for a student portfolio.
