# HCL Bank implementation

This is a small personal-banking demo. The React app in this folder talks to the Express API in `../backend`. Customer data is stored in PostgreSQL, not in the browser.

## How to run

1. Start the API from `../backend` with `npm run dev`. It listens on `http://localhost:5000`.
2. Start this app with `npm run dev`. Vite serves it on `http://localhost:5173`.
3. Open `/`, register, then sign in with the customer ID the API returns.

The frontend calls `http://localhost:5000/api/v1` unless `VITE_API_BASE_URL` is set. Interactive API docs are at `http://localhost:5000/api-docs`.

## Shape of the system

```text
Browser (React)
  pages and forms
  src/services/*.js     one function per API call
  src/services/http.js  shared Axios client
        |
        |  Authorization: Bearer <access token>
        v
Express API  /api/v1
  auth, users, dashboard, customers, beneficiaries, transfers
        |
        v
PostgreSQL   database hcl_hackathon
```

Every successful response is `{ success: true, data }`. Every failure is `{ success: false, error: { code, message, details } }`. The Axios client in `src/services/http.js` returns `data` and throws an `ApiError` with `message`, `code`, `status`, and `details`. It also reads the saved session and attaches the access token, so pages do not pass the token themselves.

The session is the only thing kept in the browser. `AuthContext` stores it in `localStorage` under `hcl_auth_session`.

## Frontend

| Path | Who can open it | What it does |
| --- | --- | --- |
| `/` | Anyone | Public introduction to the bank, with links to register and sign in |
| `/register` | Guests | Creates a customer and shows the generated customer ID |
| `/login` | Guests | Signs in with customer ID and password |
| `/dashboard` | Signed in | Accounts, recent activity, and offers |
| `/accounts/:accountId` | Signed in | One account and its latest transactions |
| `/transfer` | Signed in | Send money, then confirm with an OTP |
| `/benificiary` | Signed in | Beneficiary list. Edit, disable, enable, and delete |
| `/benificiary/add` | Signed in | New beneficiary, then OTP |
| `/benificiary/:id/edit` | Signed in | Change nickname and transfer limit, then OTP |
| `/profile` | Signed in | Name, email, customer ID, and join date |

The folder and route stay spelled `benificiary`.

Public pages use `PublicLayout`. Sign-in and registration also use `AuthLayout`, which sends an already signed-in person to the dashboard. Everything else sits inside `ProtectedRoute` and `DashboardLayout` (header and side nav).

In development the app is wrapped in React `StrictMode`. React mounts each page, cleans it up, and mounts it again, so each `useEffect` load runs twice. A production build calls each API once.

## Backend modules

Each module is a route file, a controller, a Zod schema, and a service. Controllers stay thin. Services talk to Postgres. Zod rejects a bad body before the service runs.

| Module | Base path | Used for |
| --- | --- | --- |
| Auth | `/api/v1/auth` | Register, login, refresh, logout, current user |
| Users | `/api/v1/users` | The same current-user profile, plus admin user routes |
| Dashboard | `/api/v1/dashboard` | Account summary and transactions |
| Customers | `/api/v1/customers` | Personalised offers on the dashboard |
| Beneficiaries | `/api/v1/beneficiaries` | Saved payees, bank list, OTP, status, delete |
| Transfers | `/api/v1/transfers` | Send money, with its own OTP |

`bankingProfile.service.js` is not its own route. The first time a customer opens the dashboard or starts a transfer, it creates two accounts, sample transactions, and offers if that customer does not have them yet.

## Auth

Register takes a name, email, and password. The API creates a 12-character customer ID (for example `HCL` plus 9 letters or digits) and returns it with the tokens. Sign-in uses that customer ID and the password. The login form does not describe the ID format. An invalid ID shows **Enter a valid Customer ID**.

Access tokens are short-lived JWTs. The refresh token is stored hashed in `refresh_tokens`. On load, `AuthContext` calls `GET /auth/me`. If the access token is expired, it calls `POST /auth/refresh` and saves the new pair. Logout clears the browser session and revokes the refresh token.

## Dashboard and profile

`GET /dashboard/summary` returns the greeting, total balance, and each account. The account number in that payload is the full number. The screen shows the masked form (`••••` and the last four digits) until the eye icon is clicked.

`GET /dashboard/transactions` is paged. The dashboard asks for the latest five. Account details asks for the latest ten for that account.

`GET /customers/me/personalized-content?type=offer` fills the offers on the dashboard.

`GET /auth/me` fills the profile page. The customer ID uses the same eye control.

## Beneficiaries

The bank dropdown comes from `GET /beneficiaries/banks`. The same list is what the create schema accepts.

Adding a beneficiary does not write the row immediately.

1. The form checks the account number, a retyped account number, bank, IFSC, nickname, and transfer limit while typing.
2. `POST /beneficiaries` checks the payload, blocks the customer's own account, blocks a duplicate account, and starts an OTP challenge.
3. `POST /beneficiaries/otp/verify` checks the code and inserts the row.
4. `POST /beneficiaries/otp/resend` issues a new code for the same challenge.

Editing is the same idea with `PATCH /beneficiaries/:id`. Only the nickname and transfer limit can change. Account number, bank, and IFSC stay on screen and locked.

Disable and enable are `PATCH /beneficiaries/:id/status` with `{ status: "Active" }` or `{ status: "Disabled" }`. The list asks for confirmation in a dialog first. A disabled beneficiary is hidden from the transfer form, and the transfer API rejects one with `BENEFICIARY_DISABLED`.

Delete is `DELETE /beneficiaries/:id`, also from a confirmation dialog. If that beneficiary already has transfers, the API returns `BENEFICIARY_IN_USE` and the dialog tells the customer to disable it instead.

The OTP is a random 6-digit code. The database stores a SHA-256 hash of `challengeId:otp`, not the code. It expires in 5 minutes, allows 5 wrong attempts, and the challenge itself lasts 30 minutes. Outside production the response includes `devOtp` so the screen can show the code without SMS.

## Transfers

`POST /transfers` takes `fromAccountId`, `beneficiaryId`, `amount`, and an optional `remarks`. Before any OTP is sent it checks that the account belongs to the customer, the account is active, the beneficiary belongs to the customer and is active, the amount is within that beneficiary's limit, and the balance covers it.

`POST /transfers/otp/verify` checks the code again inside a database transaction, debits the account, inserts a `transactions` row, and inserts a `transfers` row. The receipt (amount, beneficiary, reference) opens in a dialog. `GET /transfers` is the recent list on the same page.

## Where data is stored

With the current backend `.env`, `DATABASE_URL` is empty and embedded Postgres is on. The files live in `../backend/.postgres-data`. The database name is `hcl_hackathon` and the port is `5433`. That folder is gitignored.

| Data | Table |
| --- | --- |
| Customers and passwords | `users` |
| Refresh tokens | `refresh_tokens` |
| Accounts and balances | `accounts` |
| Statement lines, including transfer debits | `transactions` |
| Offers | `personalized_contents` |
| Saved payees | `beneficiaries` (`status` is `Active` or `Disabled`) |
| Beneficiary OTP challenges | `beneficiary_otp_challenges` |
| Completed payments | `transfers` |
| Transfer OTP challenges | `transfer_otp_challenges` |

## Tests

From `../backend`, `npm test` runs the auth, dashboard, beneficiary, and transfer tests against a temporary embedded Postgres. The frontend check is `npm run build`.
