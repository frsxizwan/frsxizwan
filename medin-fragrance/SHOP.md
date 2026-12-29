# Running the shop

The website works without any of this: open `index.html` and people can browse, with TikTok Shop as the buy button. The steps below switch on members, the bag, payments and the admin.

## What runs where

| Part | Where | What it holds |
| --- | --- | --- |
| Pages | `index.html`, `css/`, `js/`, `assets/` | Nothing private |
| Server | `api/`, `server/` | Checks every login, price, promotion and stock count |
| Database | Postgres | Members, orders, prices, stock, promotions, uploaded pictures |
| Payments | Billplz | Card and bank details. They never reach this website |
| Email | Resend | Receipts, tracking numbers, password resets |

## Put it online

1. In Vercel, import this repository and set **Root Directory** to `medin-fragrance`. A shop is commercial use, so the project needs a Pro plan.
2. Add a Postgres database in the Singapore region and connect it to the project, so `DATABASE_URL` appears in the settings.
3. Add the values listed in `.env.example` under **Settings, Environment Variables**. Never put them in a file in this repository: it is public.
4. Deploy. The build prepares the database and fills in the 60 scents at their starting prices.
5. Open `/admin`, create an account with one of the emails in `ADMIN_EMAILS`, type the setup code, then scan the QR code with an authenticator app. The other admin does the same on their own phone.
6. Delete `SETUP_CODE` from the settings and deploy again. Nobody else can become an admin after that.
7. Keep `BILLPLZ_SANDBOX=1` and place a few test orders. When they arrive in the admin, put in the real Billplz keys, remove `BILLPLZ_SANDBOX`, deploy, and buy one bottle yourself.
8. In the admin, set the delivery fees and press **Open the shop**.

Preview deployments get their own web address. Give them their own database and leave the Billplz keys out, so a test never touches real orders.

## Using the admin

- **Orders:** paid orders arrive here and by email. Pack, add the tracking number, mark as shipped, and the customer gets an email. Cancelling puts the bottles back in stock, but the refund is done in Billplz.
- **Products:** change a price or stock beside each bottle and press Save, or set one price for a whole series. Leave stock empty if you don't count the bottles. At 0, the button becomes "Ask on WhatsApp". Untick "On sale" to take a scent off the shelves.
- **Promotions:** start from a festive design or from nothing. Choose the discount, the scents, the dates, and whether it needs a code or shows as a pop-up. It starts and ends by itself, in Malaysian time. The welcome offer is an ordinary promotion with "Only for a member's first order" ticked.
- **Settings:** open or close the shop, delivery fees, the emails of members who want news, and a list of who changed what.

Prices in `js/content.js` are only the starting prices. Once the database is filled, the admin decides.

## How customers' data is protected

- Passwords are stored as one-way hashes (scrypt). Login cookies cannot be read by scripts and only travel over HTTPS.
- Repeated guesses are blocked for logins, sign-ups, password resets, promo codes and the admin.
- Admins need a listed email, the one-time setup code and a phone code at every login. Admin logins last 12 hours, and every change is recorded.
- The server works out every total again. A changed price in the browser is refused.
- Payment messages count only with Billplz's signature and the right amount.
- Two people cannot buy the last bottle. Unpaid orders let go of their bottles after 60 minutes.
- A first-order discount is checked against the account and the phone number.
- Members can delete their account. Order records stay for tax, without the link to the account.

## Try it on your own computer

You need Node 22 and Postgres. Copy `.env.example` to `.env`, fill in `DATABASE_URL`, `BETTER_AUTH_SECRET`, `ADMIN_EMAILS` and `SETUP_CODE`, then:

```
npm install
npm run dev
```

With `TEST_PAY=1` and no Billplz key, checkout opens a pretend payment page. `npm test` runs the shop's checks against the empty database named in `TEST_DATABASE_URL`, and wipes it first.

## Files

`js/rules.js` prices, promotions, delivery and postcodes, shared by the page and the server. `js/shop.js` bag, login, checkout. `js/admin.js` the admin. `js/demo.js` a stand-in server for the preview only; the build leaves it out. `server/schema.sql` the database tables. `server/shop.js` orders and stock. `server/pay.js` Billplz. `server/auth.js` logins. `server/mail.js` emails.
