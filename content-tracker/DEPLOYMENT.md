# Deploy and verify ContentFlow

## 1. Configure the workspace

Use Node 24 and a Neon PostgreSQL database dedicated to the workspace. The backend environment template lists every setting. Generate each of `JWT_SECRET`, `CLIENT_SHARE_TOKEN`, and `AUTOMATION_SECRET` with a separate `openssl rand -hex 32` invocation. For the manager password hash, run the following from `content-tracker/server` after `npm ci`. Enter the password on standard input and press Enter, then Ctrl+D.

```sh
node --input-type=module -e 'import bcrypt from "bcryptjs"; let password = ""; for await (const chunk of process.stdin) password += chunk; console.log(await bcrypt.hash(password.replace(/\r?\n$/, ""), 12));'
```

For interactive input, use a private terminal. Enter the resulting hash in the host’s environment settings. If placing it in `.env`, quote it as a literal value. Share demo credentials through a separate private channel.

## 2. Deploy React and Express together

1. In the Render Dashboard, create a Blueprint from this repository and set **Blueprint Path** to [`content-tracker/render.yaml`](render.yaml). Supply the database URL, manager email, password hash, and a URL-safe client share token when prompted. Render generates the JWT and automation secrets. If you already have a Blueprint, update its path in **Settings** once the file is on the linked branch. See the [Render documentation on custom Blueprint paths](https://render.com/changelog/blueprints-now-support-custom-filenames-and-paths).
2. The build compiles both packages. On startup, Drizzle applies migrations and Express serves the frontend and API on the same HTTPS origin. `CLIENT_URL` defaults to `RENDER_EXTERNAL_URL` on Render. Set `CLIENT_URL` explicitly to the final HTTPS origin when using a custom domain or another host. Keep `TRUST_PROXY_HOPS` aligned with the number of proxies in front of Express. See the [Express proxy guide](https://expressjs.com/en/guide/behind-proxies/).
3. For a new database, point the backend’s local `.env` at the same Neon database and run `npm run db:seed --prefix server` from `content-tracker` after migrations. The seed creates four reels and four statics and aborts if posts already exist.
4. Confirm `/api/health` returns HTTP 200. Render’s free service sleeps after 15 minutes without traffic and can take about a minute to wake up. The scheduled workflow checks health before sending the report. See the [Render free service limits](https://render.com/docs/free#spinning-down-on-idle).

## 3. Connect Slack and enable the scheduler

1. Add a [Slack Incoming Webhook](https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks/) to the intended channel. Set `SLACK_WEBHOOK_URL` on the server.
2. Set the repository’s Actions secrets to the deployed origin (`API_BASE_URL`, without `/api`) and the same `AUTOMATION_SECRET` configured on the server. The workflow targets 9:00 AM IST and runs from the default branch. GitHub can delay scheduled runs. See the [scheduled workflow reference](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule).
3. Once the workflow is on the default branch, run **ContentFlow daily Slack report** from the Actions tab. Confirm delivery in Slack. Run it again on the same Kolkata date to confirm `already_sent` and a single message. A request without the bearer secret should return HTTP 401.

The report includes unpublished overdue posts from any retainer month. A unique date key claims the run atomically. A rejected Slack request can be retried after correcting it. After a timeout, uncertain response, or interrupted `PENDING` execution, verify the channel before resetting the execution for that day. Slack may have accepted a request even when the application did not receive confirmation.

## 4. Connect GA4 and verify the events

1. Create a GA4 property and web stream. Under the stream’s **Measurement Protocol API secrets**, create a secret and set `GA4_MEASUREMENT_ID` and `GA4_API_SECRET` on the server. Turn off Enhanced Measurement for this stream. ContentFlow sends the three named events through the server and uses no browser tag.
2. Set `GA4_DEBUG=true` temporarily. Open the dashboard, successfully change a post status, and open a valid shared link in a fresh private window. In DebugView, verify `dashboard_viewed`, `post_status_updated`, and `client_view_opened`, then remove the debug flag. The analytics payload uses an ephemeral client ID and fixed page locations. See the [Measurement Protocol verification guide](https://developers.google.com/analytics/devguides/collection/protocol/ga4/verify-implementation?client_type=gtag).

## 5. Verify the submission build

- Login, check the four-reel and four-static demo month, then create, edit, change the status of, and delete a test post. Confirm dashboard metrics refresh.
- Share the selected month. Copy and open the link in a private window. Verify the schedule, progress, and empty-month state. A wrong token should display an unavailable message. A public API response should have `Cache-Control: no-store` and expose just the title, type, status, and go-live date for each post.
- Log out and confirm `/login`, an expired `access_token`, and HTTP 401 from `/api/auth/me`. Open `/dashboard` directly to check the redirect. Inspect a production login’s cookie for `Secure`, `HttpOnly`, and `SameSite=Lax`.
- Run `npm run build --prefix client`, `npm run lint --prefix client`, and `npm run build --prefix server` from `content-tracker`. Confirm `/api/unknown` returns JSON HTTP 404 and a direct visit to a client link loads the SPA.
- Add the GitHub repository and deployed demo URL to the submission. Include the manager credentials separately. Keep the webhook, GA4 API secret, and runtime credentials in the provider settings.
