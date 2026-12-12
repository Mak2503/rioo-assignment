# ContentFlow

ContentFlow helps a brand manager deliver four reels and four statics each month. Track deadlines, ownership, and production status, then share a read-only publication plan with the client.

Built with React, Vite, TypeScript, Express, Drizzle, and Neon PostgreSQL.

## Run locally

Use Node 24 and a Neon database. Run these commands from `content-tracker`.

```sh
npm ci --prefix server
npm ci --prefix client
cp server/.env.example server/.env
```

In `server/.env`, set `DATABASE_URL`, `CLIENT_URL=http://localhost:5173`, and `MANAGER_EMAIL`. Generate the bcrypt password hash and three independent secrets using the [environment setup guide](DEPLOYMENT.md#1-configure-the-workspace). The frontend defaults to `/api`.

```sh
npm run db:migrate --prefix server
# Optional demo data for an empty database
npm run db:seed --prefix server
npm run dev --prefix server
```

In another terminal, run `npm run dev --prefix client` from `content-tracker`. Open `http://localhost:5173` and sign in with the configured email and original password.

GitHub Actions requests a Slack deadline report daily at 9:00 AM IST. GA4 records `dashboard_viewed`, `post_status_updated`, and `client_view_opened`. See the [deployment and verification guide](DEPLOYMENT.md) for configuration.

Next, add client feedback, creative assets, and a calendar with social publishing integrations.
