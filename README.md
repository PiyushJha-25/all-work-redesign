# All work — Atelier Ops

A priority-first redesign of the supplied production work tracker. Built with native HTML, CSS and JavaScript; no dependencies or build step.

## Run
```sh
python -m http.server 8000
```
Open http://localhost:8000. Use the Data preview control for 50, 0 or 250 jobs, and the theme button for light/dark. Filters, summary cards, client navigation, search, expandable groups, pagination and job details all use the original JSON.

## Design note

**Three questions at 10 am**
1. Which jobs are overdue or due today?
2. What is blocked or waiting for client review, and who owns the follow-up?
3. What should the team tackle first?

**What I removed, grouped and moved:** I removed inactive navigation, not data. I grouped client, brand and ID under each title, placed type and full owner roles in a detail dialog, and collapsed completed jobs. I moved deadline and status totals above the queue, then sorted unresolved risks before today's deadlines, upcoming work and completed work. A blocked-and-overdue job appears once in the queue while retaining both labels. Overdue and other summary counts can overlap. Summary counts are workspace-wide; filters narrow the queue. Relative due labels and status text make urgency apparent without relying solely on color. On narrow screens, rows stack rather than requiring horizontal scrolling.

The app uses the supplied reference date (20 Nov 2026). Completed jobs do not count as late. Client review implies a client dependency, but blocked jobs have no recorded cause, so the app deliberately avoids guessing. All source data is preserved. Overloaded preview repeats the source with unique demo IDs and progressively reveals rows.

**AI use:** Google Stitch provided visual references for the compact layout, typography and colour palette. ChatGPT assisted with auditing the supplied data, exploring information hierarchy, implementation and automated tests. Design decisions were developed from the assignment's actual morning workflow, not from hard-coded mock metrics.

## Verify
```sh
node tests/logic.test.mjs
```
The original starter screenshot is in docs/starting-screen.png; fuller design notes are in docs/design-decisions.md.

## Deploy
Use GitHub Pages from the main branch root, or import the repository into Vercel/Netlify as a static site (no build command).
