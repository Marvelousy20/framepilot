# scenefloww

AI production engine for documentary videos. A video starts with a topic and a word count. This server saves that idea and estimates the narration length. Research, narration, footage and rendering are not connected, and billing does not charge.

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
