# Less UI

Every screen says as little as it can while still being usable. These apply to every app and every client, and a change to one page applies to its siblings.

## Text

- Delete text a person can act without: intros, subtitles that restate the title, helper lines under a setting, "nothing happens until you confirm".
- Secondary explanations are tooltips, never sublabels or paragraphs. A field has one label; text under it is only for an error.
- Use the words a customer would, one term per thing on every surface. No codebase, protocol or infrastructure names.
- Write plain, literal copy: no slogans, cute headings, "X, not Y", eyebrow labels, numbered steps like "01", or all caps.
- A button names its action ("Create client", not "Submit"), in sentence case ("New task"). Page names and the Mac menu bar keep title case.
- Never join facts with `·` or `|`. Lay them out, or drop one. `brand literals` counts `·`.
- A short date is "Dec 21". No ISO dates, and no "Due" or "Overdue" beside a date that its place or color already explains.

## Say each thing once

- A group header says it for its rows: no "Due today" under Today, no "Assigned by" under Assigned to you, no status chip the header names.
- A row under a client or project header does not name that client or project.
- One banner, badge or count per fact. A sidebar badge means no banner saying the same.

## Less

- No counts, timestamps, IDs, word counts or file paths unless the person can act on them.
- A badge is for an exception, never the default state. Color only carries meaning: no wash or edge to decorate a row.
- No decorative icons, rings or cards around plain rows, no nested borders. Never a sparkles icon (`brand literals` counts it); use one that says what the action does.
- Status a person cannot act on (last synced, the release they are on) is in Settings. The sidebar's foot speaks only when something is wrong or unusual.
- A section with nothing in it is hidden. An empty state is one short line, with a button only when it can add the missing thing.
- A control that has nothing to act on (a date range with no data, Back on the first step, Sync with nothing connected) is hidden.

## Actions and layout

- A header has one filled button at most. The next most common action may sit beside it; the rest go in a More menu, destructive ones included.
- A page's filters are one filter bar; more than a few go behind one Filter button.
- A long list is capped with "Show more".
- A short task is one form, not a wizard, and not a page of its own when a form elsewhere can take its fields.
- Wrap a title rather than cut it off. A placeholder never looks like a filled value.
