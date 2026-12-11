# scenefloww

Workspace for documentary videos. Public pages describe the software. An account holds scripts, voiceover files, guides, asset decisions, reviews and deliveries. Billing is not connected, and this release does not call a model.

## Run

```bash
cp env.example .env.local
npm install
npm run dev
```

Anyone can create an account at `/sign-up`. That account is not a paid plan. Set `STAFF_EMAIL` and `STAFF_PASSWORD` before the first sign-in if the operator account should be able to read the message queue. Project files and contact records are stored under `data/`, which is not committed.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

Unresolved setup for a public launch is listed in `private/LAUNCH_CHECKLIST.md`.
