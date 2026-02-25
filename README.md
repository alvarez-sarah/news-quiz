# Emotional News Assessment — Deployment Guide

A research-based quiz mapping emotional profiles to news behaviors, with aggregate
results collection and an admin dashboard. Built in React + Vite, backed by Supabase,
deployable to Netlify or Vercel in under 30 minutes.

---

## What's in this project

```
/
├── src/
│   ├── main.jsx          — App router (/ = quiz, /admin = dashboard)
│   ├── Quiz.jsx          — The 12-question assessment + results
│   ├── Admin.jsx         — Password-gated aggregate results dashboard
│   └── supabase.js       — DB client + save/fetch functions
├── index.html
├── vite.config.js
├── netlify.toml          — SPA routing for Netlify
├── vercel.json           — SPA routing for Vercel
├── supabase-setup.sql    — Run once to create the DB table
├── .env.example          — Copy to .env and fill in your values
└── package.json
```

---

## Step 1 — Set up Supabase (free tier, ~5 min)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click **New Project**, give it a name (e.g. `news-quiz`), pick a region
3. Once the project loads, go to **SQL Editor** → **New Query**
4. Paste the contents of `supabase-setup.sql` and click **Run**
5. Go to **Settings → API** and copy:
   - **Project URL** (looks like `https://abc123.supabase.co`)
   - **anon / public** key (long JWT string)

> **RLS note:** The SQL creates a Row Level Security policy that allows anonymous
> inserts but blocks anonymous reads. This means quiz takers can submit results
> but can't read other people's responses. For the `/admin` dashboard to read
> results, you have two options:
>
> **Option A (simpler):** Uncomment the "Allow anon reads" policy in the SQL.
> Your admin URL is password-protected by the app, which is fine for most uses.
>
> **Option B (stricter):** Keep reads blocked via anon key and use the Supabase
> dashboard directly to view data (Table Editor → quiz_results → Export CSV).
> This means the `/admin` route in your app won't load data, but your data is
> fully private.

---

## Step 2 — Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_PASSWORD=choose-something-strong
```

> `.env` is in `.gitignore` — it will NOT be committed to git. You'll set these
> as environment variables in Netlify/Vercel separately (see Step 4).

---

## Step 3 — Run locally to verify

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — take the quiz, then check
[http://localhost:5173/admin](http://localhost:5173/admin) to confirm results appear.

Check Supabase → Table Editor → `quiz_results` to see the saved row.

---

## Step 4 — Deploy to Netlify (recommended)

### 4a. Push to GitHub
```bash
git init
git add .
git commit -m "initial commit"
gh repo create news-quiz --public --push  # or use github.com manually
```

### 4b. Connect to Netlify
1. Go to [netlify.com](https://netlify.com) → **Add new site → Import from Git**
2. Select your GitHub repo
3. Build settings (Netlify usually auto-detects these):
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy site**

### 4c. Add environment variables in Netlify
Go to **Site settings → Environment variables → Add variable** for each:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_PASSWORD`

Then **Trigger a new deploy** (Deploys tab → Trigger deploy) so the build picks up the vars.

### 4d. (Optional) Add Netlify password protection for /admin
For stronger security than the in-app password:
- Site settings → **Access control → Password protection**
- Set a site-wide or path-specific password

---

## Step 5 — Embed on your website

Once deployed, your quiz lives at `https://your-site.netlify.app`.

### Option A: iframe embed (works in any CMS)

```html
<iframe
  src="https://your-site.netlify.app"
  width="100%"
  height="800"
  frameborder="0"
  scrolling="yes"
  style="border: none; border-radius: 4px;"
  title="What drives your news behavior?"
></iframe>
```

Paste this into your blog post or page's HTML editor. In WordPress, use the
**Custom HTML** block. In Squarespace, use a **Code** block.

**Tip:** The quiz is responsive — on mobile, 800px height may need adjustment.
You can use `allow="fullscreen"` and add JS to auto-resize the iframe if needed.

### Option B: Link out (simplest)
Just link to `https://your-site.netlify.app` — works perfectly as a standalone page.

---

## Step 6 — View aggregate results

Go to `https://your-site.netlify.app/admin` and enter your admin password.

You'll see:
- Total completions
- Profile distribution (which emotional profiles your audience clusters into)
- Average behavioral tendency scores across all respondents
- Completions per day (last 30 days)

**For raw data export:** Supabase dashboard → Table Editor → `quiz_results` →
click the download icon → Export as CSV. Each row contains all scores,
individual answers, timestamp, and the referring page URL.

---

## Deploying to Vercel instead

Same process, but use `vercel.json` (already included) instead of `netlify.toml`.

```bash
npm install -g vercel
vercel --prod
```

Set environment variables in the Vercel dashboard under **Settings → Environment Variables**.

---

## Customizing the quiz

- **Questions:** Edit the `QUESTIONS` array in `src/Quiz.jsx`
- **Profiles:** Edit the `PROFILES` object in `src/Quiz.jsx`
- **Scoring logic:** Edit `scoreAnswers()` in `src/Quiz.jsx`
- **Admin password:** Change `VITE_ADMIN_PASSWORD` in your env vars

---

## Privacy note

The quiz collects no personally identifiable information. Each submission stores:
- Which profile was assigned
- Behavioral tendency scores (aggregate counts, not individual answers... actually raw answers are stored too — remove the `raw_answers` field from `supabase.js` `saveResult()` if you prefer not to)
- Timestamp
- Referring URL (the page the quiz was embedded on, or empty if direct)

Consider adding a one-line disclosure near the quiz: *"Anonymous responses are
collected in aggregate to improve this tool."*

---

## Questions / issues

- Supabase docs: [supabase.com/docs](https://supabase.com/docs)
- Netlify docs: [docs.netlify.com](https://docs.netlify.com)
- Vite docs: [vitejs.dev](https://vitejs.dev)
