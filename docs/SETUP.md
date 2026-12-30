# Setting up and looking after the website

For the person who runs the server. It needs Node.js 20.9 or later and PostgreSQL.

## First installation

1. Create an empty PostgreSQL database and a user for it.
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `AUTH_SECRET`, `SETUP_TOKEN`, `SITE_URL` and `CRON_SECRET`. Keep a private copy of `.env`: without the same `AUTH_SECRET` the saved mail password cannot be read.
3. Run `npm ci`, `npm run build` (it creates the database tables first), then `npm run start` (port 3000). Put a web server with HTTPS in front of it (allow requests of 5 MB: large files are sent in pieces).
4. Open `/admin/setup`, enter the setup code and create the first administrator.
5. The dashboard shows what is left to do: the mail server (**Email (SMTP)**, then **Send test email**), the test address and each team's address (**Teams and addresses**), and a second administrator (**People**).

The administrator account is made once: `/admin/setup` closes for good afterwards. An update never removes accounts or content.

## On Vercel

Add the settings of step 2 to the project (never to Git) and deploy. When `DATABASE_URL` is there, each deployment creates or updates the tables. Then open `/admin/setup`.

## Updates

Run `npm ci`, `npm run build`, then restart. The build updates the database tables by itself.

## Daily reminder and clean-up

The same daily call reminds teams of unanswered enquiries and deletes CVs older than the period set in the admin (12 months unless changed). On Vercel it is set in `vercel.json`. Elsewhere add a daily timer on the server (cron), with your own address and `CRON_SECRET`:

    0 7 * * * curl -fsS -H "Authorization: Bearer YOUR_CRON_SECRET" https://YOUR_SITE/api/reminders

## Health check

`/api/health` answers 200 when the site and its database are working, and 503 when the database cannot be reached.

## Backup

Everything changed in the admin (words, uploads, enquiries, accounts) is in the database. Back it up every day and keep the copies on another machine:

    pg_dump --format=custom "$DATABASE_URL" > website-$(date +%F).backup

Keep the `.env` file with the backups, stored securely. The code and the pictures that came with the site are in Git.

## Restore

1. Stop the website.
2. Create an empty database and point `DATABASE_URL` at it.
3. Run `pg_restore --no-owner --dbname "$DATABASE_URL" website-YYYY-MM-DD.backup`.
4. Start the website and check `/api/health`, then sign in.

## The assistant

The service is chosen by the server settings alone (Vercel: Settings, Environment Variables), then deploy.

- **Groq:** `ENYO_LLM_BASE_URL=https://api.groq.com/openai/v1` and `ENYO_LLM_API_KEY` (a key from the Groq console). The models default to `openai/gpt-oss-120b`, `openai/gpt-oss-20b` and, when one is busy, `qwen/qwen3.8-27b`. The free plan allows each about 100 requests a day and 8,000 units of text a minute; past that the assistant moves to the next model, then to its basic mode.
- **Claude:** leave `ENYO_LLM_BASE_URL` empty and set `ENYO_LLM_API_KEY` (a key from the Claude Console, with credit on the account).

`ENYO_LLM_MODEL`, `ENYO_LLM_FAST_MODEL` and `ENYO_LLM_FALLBACK_MODELS` change the models. Then open **Assistant** in the admin and press **Test connection**. Teach it answers under **Assistant, Knowledge**. Model services retire models: if the test says a model is unknown, look at the service's present list.

## Settings for the platform credit

`PLATFORM_NAME`, `PLATFORM_POWERED_BY`, `PLATFORM_MAKER`, `PLATFORM_URL`, `PLATFORM_SUPPORT_EMAIL` and `PLATFORM_SUPPORT_PHONE` set the "Powered by" mark of the staff pages. All are optional.

## Uploaded files and database space

Uploads are kept in the database (a picture up to 15 MB, a film up to 60 MB, 450 MB in all). A free database holds 0.5 GB; a large film can instead be given as an `https://` address. To keep files on a server's disk later, replace the one object `store` in `src/server/storage.ts`.

## Checks before publishing a change to the code

On a local copy with an empty local database (never the live one):

    node scripts/check-admin.mjs     # every admin screen and each role
    node scripts/check-fields.mjs    # every field: change, publish, find, undo
    node scripts/check-assistant.mjs # the assistant, against the stand-in in scripts/fake-claude.mjs

The first lines of each file say which settings they need.

## Before launch

In this order:

1. **Confirm Nigeria's contacts with the client.** The present website gives no street address, telephone or opening hours for Nigeria. What the site shows now (122-132 Oshodi Apapa Expressway, Isolo; the placeholder number +234 123 456 7890; Monday to Friday, 8:00 to 17:00) is marked "to confirm" in the admin and **must not go live on afriventures.com unconfirmed**. Change it under Teams and addresses, or in the offices.
2. Confirm the street address of Afri Ventures FZE in Dubai. Until then no address is shown for the United Arab Emirates; only Mega Brands FZE and Trinity Ventures FZE show the JAFZA office.
3. Ask the client for Sunseed Nigeria's right email (the old site's is misspelt; africa@afriventures.com is used meanwhile).

Then: Under **Teams and addresses**, tick **The site has launched**: until then all team mail goes to the test address only. Set `ALLOW_INDEXING=1` to let search engines list the site, and renew the date in `public/.well-known/security.txt` once a year.
