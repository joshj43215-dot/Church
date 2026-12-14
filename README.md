# St. Benedict Mission

Website for St. Benedict Mission (Malayalam Qurbana in Birmingham). Shows Qurbana timings, announcements, and parish info.
Live site: [st-benedict-mission.vercel.app](https://st-benedict-mission.vercel.app)


## Built with
- Next.js & TypeScript
- Supabase
- Python (sync scripts in `/scripts`)
- Hosted on Vercel

## Local setup

Install packages and copy the env file:

```bash
npm install
cp .env.example .env.local
```

Fill in your Supabase keys in `.env.local`, then start the dev server:

```bash
npm run dev
```

Pushing to `main` deploys automatically to Vercel.
