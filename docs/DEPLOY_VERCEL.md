# Deploying to Vercel

The site is production-ready for deployment to Vercel as a Serverless Express application.

## 1. Quick Deploy via Vercel Dashboard

1. Push your repository branch to GitHub (`git push`).
2. Go to [vercel.com](https://vercel.com) and click **Add New... → Project**.
3. Select your repository (`omar`).
4. In **Project Settings**:
   - **Framework Preset**: Other (automatically detected)
   - **Build Command**: `npm run build`
   - **Output Directory**: (leave empty / default)
   - **Install Command**: `npm install`

5. **Environment Variables**:
   Add the following environment variables in the Vercel project settings:
   - `NODE_ENV`: `production`
   - `CONTENT_SOURCE`: `static` *(serves verified static files on the public site; admin edits save to the database)*
   - `SESSION_SECRET`: *(32+ character random string)*
   - `SUPABASE_URL`: `https://uljlvmusvdiduxhlmqre.supabase.co`
   - `SUPABASE_ANON_KEY`: `sb_publishable_1jr-Y3jHZknd34gTveoy6g_l_u52Oxb`
   - `SUPABASE_SERVICE_ROLE_KEY`: `sb_secret_IuCEOmCXZqCjJ7F9JlL2VQ_dgZcpPPL`
   - `SITE_URL`: *(your Vercel URL, e.g. `https://your-project.vercel.app`)*

6. Click **Deploy**.

## 2. Architecture on Vercel

- **Vercel Serverless Function**: `api/index.js` boots the Express app and handles all routes via `vercel.json` rewrites.
- **Static Assets**: All files in `public/` (CSS, JS, fonts, images, favicons) are served directly by Vercel CDN at the edge.
- **Content Sources**:
  - **Public Site**: When `CONTENT_SOURCE=static`, His work, Agenda, Contacts, Blog, and Gallery are served directly from the verified static files in `content/static/`.
  - **Admin Panel**: When logged into `/admin`, editors read and update live database records.
- **Supabase Integration**:
  - Admin accounts (`admin_users`) and contact messages (`messages`) sync directly with Supabase PostgreSQL.
