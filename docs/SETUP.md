# Setting up and looking after the website

For the person who runs the server. It needs Node.js 20.9 or later and PostgreSQL.

## First installation

1. Create an empty PostgreSQL database and a user for it.
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `AUTH_SECRET`, `SETUP_TOKEN`, `SITE_URL` and `CRON_SECRET`. Keep a private copy of `.env`: without the same `AUTH_SECRET` the saved mail password cannot be read.
3. Run `npm ci`, `npm run build` (it creates the database tables first), then `npm run start` (port 3000). Put a web server with HTTPS in front of it, allowing uploads of 45 MB.
4. Open `/admin/setup`, enter the setup code and create the first administrator.
5. In the admin, under **Email**, enter the mail server and press **Send test email**. Under **Contacts**, enter each team's address.

## On Vercel

Add the settings of step 2 to the project (never to Git) and deploy. When `DATABASE_URL` is there, each deployment creates or updates the tables. Then open `/admin/setup`.

## Updates

Run `npm ci`, `npm run build`, then restart. The build updates the database tables by itself.

## Daily reminder about unanswered enquiries

Add a daily timer on the server (cron), with your own address and `CRON_SECRET`:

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

## Before launch

Set `ALLOW_INDEXING=1` to let search engines list the site, and renew the date in `public/.well-known/security.txt` once a year.
