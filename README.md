# scenefloww

Production workspace for documentary teams. Public pages explain the managed pilot. The workspace keeps scripts, voiceover files, guides, asset decisions, reviews and deliveries for people who have been invited.

## Run

```bash
cp env.example .env.local
npm install
npm run dev
```

Set `STAFF_EMAIL` and `STAFF_PASSWORD` before using sign-in. The first sign-in creates the owner. Project files and the enquiry queue are stored under `data/`, which is not committed.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Unresolved setup for a public launch is listed in `private/LAUNCH_CHECKLIST.md`.
