# Launch checklist

This file is private. Do not publish it, and do not treat the public site as ready for paid work until the items below are decided.

## Operator facts still unpublished

- Legal name of the contracting party
- Registered address and company number
- Telephone, if any. The public email is contact@scenefloww.com.
- Governing law and venue for disputes
- Hosting region and backup location
- Retention period for enquiries and project files
- Named subprocessors, if any are later connected

The public privacy policy and terms describe only what the software does today. They do not name an entity, a court, or a compliance certification.

## This deployment

- The published address is contact@scenefloww.com. Enquiry and contact records are stored in SQLite at `data/ledger.sqlite`. They are not relayed to that mailbox.
- Someone has to read `/staff/queue` and reply from contact@scenefloww.com. The site does not send mail.
- Public sign-up at `/sign-up` creates a workspace owner. That account is not staff and cannot read `/staff/queue`. Staff is the user whose email matches `STAFF_EMAIL`, created on first sign-in when the users table is empty, or marked on startup when that email already exists. `STAFF_PASSWORD` must be at least 10 characters. See `env.example`. Do not commit `.env.local`.
- `SESSION_SECRET` should be set in production. If it is missing, a secret is written under `data/`.
- Set `NEXT_PUBLIC_SITE_URL` before a public deployment so canonical URLs are not localhost.
- Uploads are limited to 32 MB and stored on the local disk. There is no private object storage and no resumable upload.
- ffprobe is not installed here, so duration, frame rate, dimensions and codec are not measured. The interface says so.
- No transcription provider and no language model are connected. Starting a video does not invent a script, a citation, timings, or a file.
- Planned prices are published: Starter $19, Creator $49, Studio $99 per month, with video, word-count, render and revision allowances. Annual is ten times the monthly price. No payment provider is implemented. Do not insert a subscription row and treat it as paid. `BILLING_PROVIDER` is ignored until a real adapter exists. Accounts are not on a plan. Starting a video does not research, narrate, fetch footage, or render.
- Passwords are hashed with scrypt. Session tokens are stored as hashes. Media links expire after 15 minutes and can be refreshed by a project member.
- SQLite is a single-server store. It is not a substitute for hosted Postgres, backups, or a worker queue.
- Do not upload private channel material, including any uncleared Fortune Trail footage. The public site does not present a sample film.
- The documentary 1440 preset matches the internal long-form documentary delivery shape (2560×1440, H.264, AAC, 30 fps, 3–6 second beats, chapter card in the first ten minutes). The public site does not name an internal pilot channel.

## Before calling this a production launch

- Confirm the unpublished operator facts and update the privacy and terms pages to match.
- Move the database and media to private hosted storage.
- Install ffprobe on the worker, not in the request process.
- Connect outbound mail only after naming the provider in the privacy policy.
- Watch the queue, or do not invite the public to send enquiries.
