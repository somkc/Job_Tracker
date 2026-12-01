# Jobtrail - Product and Implementation Blueprint

This is the current, as-built specification for the Jobtrail application in
`03_implementation/`. Use it as the source of truth when maintaining or recreating
the app. Older design prompts in this file's history described seeded data,
extra stages, interviews, contacts, and a split analytics pane; those are not
part of the current product.

## Product scope

Jobtrail is a private, browser-local job application tracker. It provides:

- A five-stage application pipeline with manual create, edit, drag-and-drop,
  search, filters, and per-application delete.
- Search Insights and Analytics views calculated from the same application
  records as the pipeline.
- An empty first-run experience. Do not add demo applications or seed data.
- A dark slate interface with indigo, mint, amber, and coral accents.
- Responsive layouts; all five columns fit at desktop widths, and the pipeline
  scrolls horizontally on narrow screens.

There is no sign-in, backend, shared workspace, interviews page, or contacts
page. Data saved in one browser is not available to other users or devices.

## Navigation and views

The sidebar contains exactly these destinations:

1. **Search Insights** - the dashboard overview.
2. **Application Pipeline** - the Kanban board and primary workspace.
3. **Analytics** - detailed metric cards, role-match rows, and the stage funnel.

Use the same labels in the sidebar, page heading, breadcrumb, and any visible
references to the board. The dashboard component/file may retain its technical
name, `DashboardOverview`.

The sidebar has a weekly application goal indicator. Do not show a placeholder
person name, avatar, or job title.

## Application pipeline

The columns, in display order, are:

1. Applied
2. In Progress
3. Follow Up / Hold
4. Rejected
5. Offered

The initial pipeline is empty. Each column shows a zero count, an empty-state
message, and an Add action. The top-level Add application action defaults the
new record to Applied; a column-level Add action preselects that column's
stage.

Cards show the role and company, stage age, source, resume, seniority, work
mode, optional salary/notes, and applicable status/reminder badges. Clicking a
card opens its details. Dragging it to another column updates its stage,
`stageEnteredAt`, `updatedAt`, and `stageHistory`.

The board filters by source, resume, and follow-up status, and searches role or
company. Filters and search affect the visible board only, not the underlying
application totals.

## Add, edit, and delete

The Add application modal contains:

- **General info:** company name and role title (required), role level, location
  / work mode.
- **Source & tracking:** source, job URL, resume used.
- **Initial status & dates:** date applied, current stage, follow-up reminder
  toggle and reminder days.
- **Optional details:** recruiter contact, expected salary, notes.

Company and role are required. If a job URL is provided, it must start with
`http://` or `https://`. New records receive an ID, timestamps, and an initial
stage-history entry. The reminder defaults to enabled with a seven-day delay.

Users can edit a card's details and stage from the details view. Deleting a
card requires confirmation. Cancel, Escape, or clicking outside the Add modal
closes it without creating a record.

## Shared metrics and funnel behavior

`App.jsx` owns one application array. `getMetrics()` derives all dashboard and
analytics values from that array; do not maintain independent board, dashboard,
or analytics datasets.

The Analytics **Funnel Breakdown** contains one row per pipeline stage in the
same order as the board. Values are counts of applications currently in each
stage; they are not cumulative conversion totals. Adding, editing, moving, or
deleting a card must update the funnel and both summary views immediately.

Search Insights includes:

- Total applications, in-progress count, response rate, and follow-ups due.
- A five-stage breakdown, weekly activity, in-progress application list, and
  source metrics.
- The same stage counts in its hiring funnel.

Analytics includes:

- Total, response rate, in-progress, and follow-up summary cards.
- Role-match percentages calculated from the current role titles.
- A five-stage funnel matching the pipeline counts.

Metric semantics:

- Follow Up / Hold is counted as a follow-up due.
- An enabled reminder becomes due when its age in stage reaches the configured
  number of days. Rejected and Offered records are not reminder-due.
- In Progress, Rejected, and Offered are considered replied for response-rate
  calculations.
- Weekly counts use the record creation date (or applied date when needed).

## Persistence and migration

Applications are stored in browser `localStorage` using
`jobtrail-applications-v2`. A clean browser starts with an empty list. There is
no demo reset action.

On load, older `Follow Up` stage values in v2 records and their stage history
are normalized to `Follow Up / Hold`, so saved applications remain visible in
the renamed column. The obsolete `jobtrail-applications-v1` key is removed.
Keep this migration if the stage label changes again.

## Visual references

The screenshots in `01_Design/` are captured from the running implementation.
They are visual references, not seeded application data. A clean runtime still
starts empty.

| File | View |
| --- | --- |
| [kanbanBoardDesign.png](../01_Design/kanbanBoardDesign.png) | Application Pipeline |
| [dashboardDesign.png](../01_Design/dashboardDesign.png) | Search Insights |
| [AnalyticsBoard.png](../01_Design/AnalyticsBoard.png) | Analytics |
| [add_new_application.png](../01_Design/add_new_application.png) | Add application modal |

## Implementation map

- `03_implementation/src/App.jsx` - shared application state, persistence,
  navigation, stage changes, and modal wiring.
- `03_implementation/src/components/Sidebar.jsx` - navigation and weekly goal.
- `03_implementation/src/components/KanbanBoard.jsx` and
  `KanbanCard.jsx` - stages, filters, board actions, and cards.
- `03_implementation/src/components/AddApplicationModal.jsx` and
  `ApplicationDetailsModal.jsx` - create, edit, and delete flows.
- `03_implementation/src/components/DashboardOverview.jsx` and
  `AnalyticsDashboard.jsx` - live reporting views.
- `03_implementation/src/utils/metrics.js` - shared status and metric calculations.
- `03_implementation/src/index.css` - dark theme, layout, and responsive styles.

The app uses React and Vite with JSX, `lucide-react`, native HTML drag-and-drop,
and the project's CSS styles. Keep the existing component patterns and avoid
adding another data store or charting dependency for these views.

## Run locally

From the repository root, run:

```powershell
cd 03_implementation
npm install
npm run dev
```

Open the localhost URL printed by Vite. Run a production build with
`npm run build`.

## Verification checklist

Run this checklist after changing the pipeline, metrics, persistence, or UI:

1. **Fresh state:** Clear the app's local storage or use a clean browser profile.
   Confirm the five stages appear empty, all counts are zero, and no demo cards
   or placeholder profile appear.
2. **Create in Applied:** Use the header Add application action, leave Current
   stage as Applied, fill the required fields, and create. Confirm the card is
   in Applied (not just counted in reports), then refresh and confirm it remains.
3. **Create in a selected stage:** Use a column Add action and create a record.
   Confirm its stage is preselected and the card appears in that exact column.
   Include Follow Up / Hold in this check.
4. **Funnel counts:** Add one record to each of the five stages. Confirm each
   Analytics funnel row equals the corresponding board column count and the
   Search Insights stage breakdown. Move one card and verify the source and
   destination counts update in all views.
5. **Edit and delete:** Change an application's stage/details and save. Confirm
   the card and metrics update. Cancel a delete and confirm the record remains;
   confirm a delete and confirm it disappears from the board and reports.
6. **Form validation and dismissal:** Try submitting without company or role,
   provide an invalid URL, and confirm the error is visible. Verify Cancel,
   Escape, and clicking outside close the modal without creating a record.
7. **Search and filters:** Search by role and company, then test source, resume,
   and follow-up filters. Reset filters and confirm all records reappear.
8. **Stage migration:** Load a saved v2 application with stage `Follow Up` and
   stage-history entries using that value. Confirm both normalize to
   `Follow Up / Hold` and remain visible.
9. **Responsive and console check:** Check desktop and narrow viewports. Confirm
   all five columns fit at desktop widths and remain reachable by horizontal
   scrolling on narrow screens, modal controls are usable, and no new console
   errors occur.
10. **Build:** Run `npm run build` and confirm it succeeds.

Do not leave test applications in the user's browser storage after manual
verification.
