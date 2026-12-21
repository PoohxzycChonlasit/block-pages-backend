# Block Pages

An Express + SQLite API for creating, sharing and publishing pages made of blocks. The React board is an optional demo. Built with AI assistance.

## Try the API online

1. Open [Swagger UI](https://block-pages-backend-production.up.railway.app/docs/).
2. In **POST /login**, select **Try it out** and sign in with a demo account shared privately.
3. Copy the returned token into **Authorize** without the word Bearer. Then run **GET /pages** to see the pages that account can access.

Try **GET /health** to check whether the API is up. If **GET /pages** returns 401, sign in again and replace the token in **Authorize**. Do not share demo credentials or tokens publicly.

## Try the React board online

Open the [React board](https://block-pages-backend-production.up.railway.app/board/) and sign in with one of the privately shared demo accounts. It is a simple way to navigate pages and add text blocks; use Swagger for the full API.

## Run locally

Start the backend first. Skip the React steps if you only need the API.

### 1. Start the backend

Use Node.js 24 or newer and pnpm 11.25.0. Open a terminal:

```sh
cd backend
pnpm install --frozen-lockfile --ignore-scripts
```

Make a copy of [`backend/.env.example`](backend/.env.example) named `.env` in the same folder (PowerShell: `Copy-Item .env.example .env`). Fill in the three demo users with different fictional emails and passwords of at least eight characters. Keep the default local host and port for this walkthrough. The first account is the super admin; the other two are regular users. Do not commit `.env`.

```sh
node --env-file=.env src/app.js --seed
node --env-file=.env src/app.js
```

Keep this terminal open. If you run the seed again, it does not reset existing passwords.

### 2. Open the optional React board

From the repository root in a second terminal:

```sh
cd frontend
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open the local URL printed by Vite. Sign in with a regular demo account from your local `.env`, create a page, then add a text block. Reload the page and sign in again to check the text was saved in SQLite.

### 3. Test the local API

With the backend running, open [Swagger UI](http://localhost:3000/docs/). Expand `POST /login`, click **Try it out**, and send the email and password of a demo account. Copy the returned `token`, click **Authorize**, and paste the token without the word `Bearer`. Then try `GET /pages`.

For repeatable checks, run `pnpm test` from `backend/` (no `.env` needed). Run `pnpm build` from `frontend/` to check the React build.

If you change the API port, set `API_PROXY_TARGET` in a local `frontend/.env` using [the example](frontend/.env.example).

See the [Backend guide](backend/README.md) for endpoints and permission rules.

The hosted board is built with **pnpm --dir frontend build:board**. The generated bundle in **backend/public/board/** is checked in so the existing Railway backend-only build can serve it without a separate host. For future releases, remove only superseded generated assets before committing a replacement bundle.

See [the testing checklist](TESTING.md) for valid, invalid and boundary cases.
