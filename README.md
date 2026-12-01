# Jobtrail

Jobtrail is a browser-local job application tracker. Add job applications to a
five-stage pipeline, update their status with drag-and-drop, and view live
application metrics in Search Insights and Analytics.

## What it does

- Tracks applications in **Applied**, **In Progress**, **Follow Up / Hold**,
  **Rejected**, and **Offered** stages.
- Supports manual create, edit, search, filtering, drag-and-drop, and confirmed
  deletion of application records.
- Calculates Search Insights, Analytics, and the five-stage funnel from the
  same application data, so counts stay in sync.
- Starts with an empty pipeline. Records are saved in this browser's
  `localStorage`; there is no account or shared backend.
- Uses a responsive dark slate interface.

The app is in [`03_implementation/`](03_implementation/). The current product
specification and manual verification checklist are in
[`02_Plan/Jobtracker_Design_Blueprint.md`](02_Plan/Jobtracker_Design_Blueprint.md).
Current UI screenshots are in [`01_Design/`](01_Design/).

## Local preview

The current Vite preview is available at:

**http://localhost:5173/**

To run it locally from the repository root in PowerShell:

```powershell
cd 03_implementation
npm install
npm run dev
```

Open the localhost URL printed by Vite. If port 5173 is already in use, Vite may
choose another port. To verify a production build, run `npm run build` from
`03_implementation/`.

## Copy-ready prompt after cloning

Give this prompt to your coding assistant to set up and run the existing
project after cloning. It asks the assistant to get the app running, not
recreate it:

```text
I just cloned this Jobtrail repository and want to get the existing app running.

Read README.md and 02_Plan/Jobtracker_Design_Blueprint.md, then inspect the
project files in 03_implementation/ and follow the existing setup. Do not
rebuild, redesign, or replace the app.

Check whether dependencies are installed. If they are missing, run npm install
from 03_implementation/. Run the production build with npm run build, fix only
issues that prevent setup or startup, and then start the Vite development
server. Keep the server running and tell me the exact URL I should open.

Do not add sample applications, change product behavior, or clear existing
browser localStorage. If a command fails, explain the error and what you tried.
```

## Simple creation prompt

To recreate the app, give your coding assistant this prompt:

```text
Read 02_Plan/Jobtracker_Design_Blueprint.md and inspect the reference images
in 01_Design/. Then build the complete Jobtrail app in 03_implementation/,
following the blueprint's current requirements and verification checklist.
```
