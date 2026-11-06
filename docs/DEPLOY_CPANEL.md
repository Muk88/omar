# Deploying on cPanel

The site is one small Node.js (Express) app. cPanel runs it with **Setup Node.js App** (Phusion Passenger). It needs no database and no build on the server, and uses about 60–100 MB of memory.

## 1. Before you start

- A cPanel plan with **Setup Node.js App** and **Node.js 22** (ask your host if you don't see it).
- The domain pointing to the hosting account, with **SSL** active (cPanel → SSL/TLS Status → Run AutoSSL).
- An email account for the website to send from (cPanel → Email Accounts), e.g. `website@yourdomain`.

## 2. Upload the code

**Option A: Git (recommended).** cPanel → Git™ Version Control → Create → clone `https://github.com/Muk88/omar.git` into e.g. `/home/USER/omar` (outside `public_html`). To update later, use Pull or Deploy.

**Option B: File Manager.** Download the repository as a ZIP, upload it to `/home/USER/omar` and extract it. Do **not** upload `node_modules`, `.env` or `data/`.

## 3. Create the Node.js app

cPanel → **Setup Node.js App** → **Create Application**:

| Setting | Value |
|---|---|
| Node.js version | 22.x |
| Application mode | Production |
| Application root | `omar` (the folder from step 2) |
| Application URL | your domain (e.g. `www.example.co.ke`) |
| Application startup file | `app.js` |

Click **Create**.

## 4. Environment variables

In the same screen, either add the variables there (Environment variables → Add Variable), or create `/home/USER/omar/.env` from `.env.example` with File Manager. The minimum is:

- `NODE_ENV` = `production`
- `SITE_URL` = `https://www.example.co.ke`
- `SESSION_SECRET` = a long random string (at least 32 characters; the app refuses to start in production without it)
- The `SMTP_*`, `MAIL_FROM`, `CONTACT_TO_EMAIL` and `MEDIA_TO_EMAIL` values. cPanel → Email Accounts → *Connect Devices* shows the SMTP server, port (465, SSL) and username.

Optional: `DATA_DIR` (to keep content outside the app folder), `TURNSTILE_*`, `PLAUSIBLE_DOMAIN`.

Content source: `CONTENT_SOURCE` = `static` (default: His work, Agenda, Contacts, Blog and Gallery come from `content/static/`) or `database` (they come from the admin). Restart the app after changing it. See [API.md](API.md). `API_CORS_ORIGINS` is only needed if another website will call the API from a browser.

## 5. Install and start

In Setup Node.js App, click **Run NPM Install**, then **Restart**. (With Terminal access you can instead run the `source …/activate` command shown at the top of the screen, then `npm install --omit=dev`.)

If `sharp` fails to install, the site still works; uploads are then stored without resizing. Ask the host to enable it, or resize photos to about 2000 px wide before uploading.

## 6. First visit

1. Open `https://your-domain/`. The starter content loads automatically on first start.
2. Open `https://your-domain/admin`. You'll be asked to **create the first Admin account**. This page only works while no account exists, **so do it straight after deploying**.
3. In the admin, open **Site settings & contacts** and fill in the phone, emails, address, social links, WhatsApp number and the “Published by” line.
4. Send a test message from **Contact Us** and check it arrives by email and appears under **Messages**.

## 7. Backups (important)

All content lives in two places. Back both up (cPanel → Backup, or download them regularly):

- `data/` (or your `DATA_DIR`): pages, news, events, projects, users and messages, as JSON files. Each file has a `.bak` copy of its previous version.
- `public/uploads/`: uploaded photos and PDFs.

Updating the code (git pull) never touches these folders.

## 8. Updating the site

1. On your computer: make changes, run `npm run build` (and `node scripts/build-images.js` if photos changed), then `npm test`, and commit and push.
2. In cPanel: Git → Pull (or upload the changed files), then Setup Node.js App → **Run NPM Install** (only if `package.json` changed) → **Restart**.

## Troubleshooting

| Problem | What to check |
|---|---|
| “Incomplete response” / 503 | Setup Node.js App → open the app → check `stderr.log` in the app folder. Usually a missing `SESSION_SECRET` or the wrong Node version. |
| Contact emails don’t arrive | Check the SMTP settings; try port 587 with `SMTP_SECURE=false`. Messages are still saved under Admin → Messages. |
| Images not resized | `sharp` could not load on this server (see step 5). The dashboard shows a notice. |
| Changes don’t appear after editing code | Click **Restart** in Setup Node.js App. |
| Locked out of the admin | Another Admin can reset your password under Team. If no Admin can sign in, stop the app, delete `data/users.json` and visit `/admin/setup` again. |

## Other hosts

The same app runs on any Node 22 host (VPS with PM2/systemd, Railway, Render): set the environment variables and run `npm install --omit=dev && node app.js`. Keep `data/` and `public/uploads/` on persistent storage.
