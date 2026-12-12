# ContentFlow

ContentFlow helps a brand manager deliver four reels and four statics each month. Track deadlines, ownership, and production status, then share a read-only publication plan with the client.

Built with React, Vite, TypeScript, Express, Drizzle, and Neon PostgreSQL.

## Run locally

From the repository root, use Node 24 and a Neon database.

```sh
cd content-tracker
npm ci --prefix server
npm ci --prefix client
cp server/.env.example server/.env
```

Fill in the database URL, manager email and bcrypt password hash, and three independent random secrets. The frontend defaults to `/api`.

```sh
npm run db:migrate --prefix server
npm run db:seed --prefix server
npm run dev --prefix server
```

In another terminal, run `npm run dev --prefix client` from `content-tracker`. Open `http://localhost:5173`.

GitHub Actions requests a Slack deadline report daily at 9:00 AM IST. GA4 records `dashboard_viewed`, `post_status_updated`, and `client_view_opened`. See the [deployment and verification guide](content-tracker/DEPLOYMENT.md) for configuration.

Next, add client feedback, creative assets, and a calendar with social publishing integrations.
