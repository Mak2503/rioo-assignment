# RIOO Assignment

- [RIOO website](rioo-website/) is the agency site built with Next.js and GSAP.
- [ContentFlow](content-tracker/README.md) tracks four reels and four statics per month and shares a read-only schedule. It uses React, Express, Drizzle, and Neon PostgreSQL.

## Run locally

Use Node.js 24 and npm. Run each block from the repository root.

### RIOO website

```sh
npm ci --prefix rioo-website
npm run dev --prefix rioo-website
```

Open `http://localhost:3000`.

### ContentFlow

```sh
npm ci --prefix content-tracker/server
npm ci --prefix content-tracker/client
cp content-tracker/server/.env.example content-tracker/server/.env
```

In `content-tracker/server/.env`, set `DATABASE_URL` to a Neon connection string, `CLIENT_URL=http://localhost:5173`, and `MANAGER_EMAIL`. Use the [environment setup guide](content-tracker/DEPLOYMENT.md#1-configure-the-workspace) to generate `MANAGER_PASSWORD_HASH` and the three secrets.

```sh
npm run db:migrate --prefix content-tracker/server
# Optional demo data for an empty database
npm run db:seed --prefix content-tracker/server
npm run dev --prefix content-tracker/server
```

In another terminal, start the frontend.

```sh
npm run dev --prefix content-tracker/client
```

Open `http://localhost:5173` and sign in with the configured email and original password. The API runs on port `4000`.

See [deployment, Slack, and GA4 setup](content-tracker/DEPLOYMENT.md).
