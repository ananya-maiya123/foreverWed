# Deploying ForeverBegins

One Docker image serves the website and the API from the same address. These steps
use Render, MongoDB Atlas, Razorpay and Resend. Any host that runs a Dockerfile works.

Never put real keys in this repository. Type them into the host's settings page.

## Before you start

- Merge the change you want to deploy into `main` and check that CI is green.
- Use **new** values for every password and secret. Do not reuse the ones from development.

## 1. Database (MongoDB Atlas)

1. Create a project used only for production, then a cluster near your users.
2. Database Access: add a user with a long generated password and the role
   `readWrite` on the `foreverwed` database only. Do not use an admin role.
3. Network Access: add your host's outbound IP addresses. Avoid `0.0.0.0/0`; if your
   plan gives you no fixed address and you must use it, that password is the only lock.
4. Copy the `mongodb+srv://` connection string. It uses TLS by default.
5. Check what backups your plan includes. If none, schedule `mongodump` (section 7).

## 2. Email (Resend)

1. Add your domain and create the DNS records Resend shows.
2. Create an API key with sending access only.
3. Set `SENDER_EMAIL` to an address on that domain. Without a verified domain, password
   reset and RSVP emails will not reach customers.

## 3. Web service (Render)

1. New > Blueprint, and pick this repository. `render.yaml` describes the service.
2. Fill in the values it asks for:

| Name | Value |
| --- | --- |
| `MONGO_URL` | Connection string from step 1 |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Demo owner account; 12 or more characters |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Test keys first, live keys in step 6 |
| `RAZORPAY_WEBHOOK_SECRET` | A new random value: `openssl rand -hex 32` |
| `RESEND_API_KEY`, `SENDER_EMAIL` | From step 2 |
| `ANTHROPIC_API_KEY` | From platform.claude.com, for the AI writing helper in Premium. Leave empty to switch it off. Use prepaid credit with auto-reload off, so that it can never cost more than you put in. `AI_DRAFTS_PER_DAY` (500) limits the whole site |
| `R2_ENDPOINT`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | From section 9; leave all four empty to keep photos in the database |
| `PUBLIC_APP_URL` | The site address, e.g. `https://example.com`, no trailing slash |

3. Deploy, then open `/api/health`. It should say `{"status":"ok"}`.

The free plan sleeps when idle. Use a paid plan before taking real customers.

## 4. Check the visitor address (important)

Rate limits count requests per visitor, so the app must see real visitor addresses.

1. Open `/api/my-ip` and compare it with your address from any "what is my IP" site.
2. If they differ, raise `TRUSTED_PROXY_HOPS` by one, redeploy and look again.
3. Then try to fake it. The answer must not be `1.2.3.4`:

```bash
curl -H "X-Forwarded-For: 1.2.3.4" https://YOUR-SITE/api/my-ip
```

Too low, and all visitors share one limit and get blocked together. Too high, and
attackers can dodge the limits.

## 5. Domain

Add the domain in Render, create the DNS record it shows, and wait for the certificate.
Update `PUBLIC_APP_URL` to match. Check that `http://` redirects to `https://`.

## 6. Payments (Razorpay)

1. In Test mode, add a webhook to `https://YOUR-SITE/api/payments/webhook` with the
   events `payment.captured` and `order.paid`, using your `RAZORPAY_WEBHOOK_SECRET`.
2. Make a test payment. Make a second one and close the tab right after paying; the
   site should still unlock. Look for blocked requests in the browser console.
3. Switch to live keys and add the same webhook in Live mode.

**Do not launch with `rzp_test_` keys: anyone could unlock a site with a test card.**

## 7. Backups

```bash
mongodump --uri "$MONGO_URL" --db foreverwed --gzip --archive=foreverwed-$(date +%F).gz
```

Store dumps somewhere private and encrypted, delete old ones on a schedule, and practise
restoring into a separate database:

```bash
mongorestore --uri "$RESTORE_URL" --gzip --archive=foreverwed-DATE.gz --nsFrom 'foreverwed.*' --nsTo 'restore_test.*'
```

## 8. Updates and rollback

- Back up first. On start, the app creates its indexes, moves unused duplicate weddings
  into `weddings_archive`, and copies open orders into `payments`. With photo storage set
  up, it also moves uploads there. It deletes nothing else.
- To roll back, use Rollback on the Render deploy list. Never roll back to a version from
  before the security audit: it accepts reused payments.

## 9. Photo storage (Cloudflare R2)

1. Create a **private** bucket. Leave public access and the r2.dev address off.
2. Create an API token with Object Read & Write, limited to that bucket.
3. Set the four `R2_` values together. The app refuses to start with only some of them.

About two minutes after it starts, the app moves existing uploads out of the database. Each
copy is checked before the original is removed. Uploads pause at 9 GB, below R2's free 10 GB;
change that with `STORAGE_LIMIT_GB`.

`mongodump` does not include files in R2: copy the bucket separately. Once files have moved,
do not remove the `R2_` values or roll back to a version without them, or photos stop loading.

## 10. Plans and prices

`backend/plans.py` holds the prices and limits; `frontend/src/lib/plans.js` describes them to
visitors, so change both. `CLASSIC_PRICE_INR` and `WEDDING_PRICE_INR` (Premium) override prices.
The free offer is a card people make and download in their browser (`/create`), so nothing is stored
for it. `FREE_PLAN_OPEN=true` would also allow free websites; leave it unset. Look
for "refund may be due" in the logs: it means one site was paid for twice.

## Bringing data from an older site

Copy it with `mongodump` and `mongorestore`. Photo links adjust themselves. Everyone signs in
again once. Customers who used Google sign-in choose "Forgot your password?" to set a password.

## Looking after it

Weekly: failed payments and `ERROR` lines in the logs, database size, Resend quota.
Monthly: dependency updates, a test restore, a test password reset.
Set an uptime monitor on `/api/health`, and a spending alert on every paid service.

If a secret leaks, replace it at the provider first, then in Render. Changing
`JWT_SECRET` signs everyone out.

## 11. Several invitations per account

An account can have up to 20 invitations, drafts included (`MAX_INVITATIONS` in
`backend/server.py`). If free websites are open, only 3 can be free or unfinished at a time. Each has its own link,
photos, replies and plan.

**Do not roll back to a version from before this change.** Those versions expect one invitation
per account, and at startup they move an account's extra unpaid ones into the `weddings_archive`
collection. Nothing is erased, but their links stop working until they are moved back. If something
goes wrong, fix it with a new version instead.
