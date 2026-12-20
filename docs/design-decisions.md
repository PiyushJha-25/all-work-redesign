# Design decisions — All work

At 10 am, a producer needs to answer:
1. Which jobs are overdue or due today?
2. What is blocked or waiting for client review, and who owns the follow-up?
3. Which actionable work should we tackle first?

The original list makes the reader scan nine columns and 50 equally weighted rows. For example, WRD-128 is both blocked and four days late, yet appears 28th. Completed jobs and repeated client/brand labels consume attention.

Move a small set of clickable deadline/status totals above the work list. Sort unresolved risks ahead of upcoming work, with overdue and blocked together in a single attention group. Retain status and due date independently, since a job can be both late and blocked. Separate client review from actionable work and collapse completed jobs. Group client and brand under the job title and expose original ID, type and owner details in an expandable panel. Replace inactive navigation links with working client filters. Use accessible text labels instead of relying on color.

Use the dataset's fixed date (20 November 2026); completed jobs cannot be overdue. Client review indicates an external dependency; blocked does not identify a blocker or its cause, so show the assigned owner, not an invented party. Keep all original records and IDs. Overload repeats the supplied records with distinct demo IDs; no new source fields.

## Layout iteration
On a short laptop screen, the first design pushed WRD-128 below the fold. The revised layout combines the date and page title, replaces duplicate filter chips with interactive summary cards, and places full owner names beside the deadline. The sidebar becomes a menu on small screens. The layout uses Google Stitch references, with original job records and computed totals. Motion is limited to focus, hover and opening details, with reduced-motion support.
