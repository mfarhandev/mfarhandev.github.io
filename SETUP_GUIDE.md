# Dynamic Portfolio Setup Guide

## What has been added

- Exact title: **Senior Mobile App & AI Agent Engineer**
- Fixed project categories: **Apps, AI Agents, Games**
- Dynamic public project listing
- Secure `/admin.html` dashboard
- Add, edit, publish, order and delete projects
- Project image upload
- Android, iOS and live/demo links
- Netlify contact form prepared for email notifications

## Part 1 — Create the free Supabase backend

1. Create a Supabase account and a new project.
2. Open **SQL Editor**.
3. Copy and run the complete `SUPABASE_SETUP.sql` file.
4. Open **Authentication > Users** and create/invite this admin user:
   - `mfarhandev@gmail.com`
5. Set a strong password for that account.
6. Open **Project Settings > Data API**.
7. Copy the Project URL and anon/public key.
8. Open `assets/js/supabase-config.js` and replace:
   - `YOUR_SUPABASE_PROJECT_URL`
   - `YOUR_SUPABASE_ANON_KEY`

The anon key is designed for browser use. Database and storage security is enforced through the included Row Level Security policies.

## Part 2 — Test the admin dashboard

Run the site through a local server. Do not open HTML files directly with `file://` because JavaScript modules require HTTP.

Example:

```bash
python -m http.server 8080
```

Then open:

- Portfolio: `http://localhost:8080`
- Admin: `http://localhost:8080/admin.html`

Sign in using `mfarhandev@gmail.com` and the password created in Supabase.

## Part 3 — Publish through GitHub + Netlify

Recommended flow:

1. Create a private or public GitHub repository.
2. Upload all files inside the `farhan` folder to the repository root.
3. Create a Netlify account.
4. Choose **Add new project > Import an existing project**.
5. Connect GitHub and select the repository.
6. Build command: leave empty.
7. Publish directory: `.`
8. Deploy.

Every future GitHub push will automatically update the live portfolio.

## Part 4 — Send contact messages to your Gmail

The contact form is already configured as a Netlify Form.

After the first Netlify deployment:

1. Open your Netlify project.
2. Go to **Project configuration > Notifications > Emails and webhooks**.
3. Add **Form submission notification**.
4. Select form: `portfolio-contact`.
5. Notification email: `mfarhandev@gmail.com`.
6. Submit one test message from the live site.

Messages will also be visible in Netlify under **Forms**.

## Security notes

- Never place a Supabase `service_role` key inside website files.
- Only use the anon/public key in `supabase-config.js`.
- Keep the SQL policies enabled.
- Use a unique, strong admin password.
- `admin.html` is hidden from search engines, but real protection comes from Supabase Auth and Row Level Security.
