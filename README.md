# Block Pages

A small React + Tailwind board and an Express + SQLite API for composing pages from content blocks. Built with AI assistance. This guide runs everything locally without hosting or paid services.

| Folder                | What to look at                                      |
| --------------------- | ---------------------------------------------------- |
| [backend/](backend)   | API, SQL schema, Swagger and automated tests.        |
| [frontend/](frontend) | React board for sign-in, page navigation and blocks. |

Start reading the React code in [`App.jsx`](frontend/src/App.jsx). The sign-in form is in [`auth/`](frontend/src/auth), page controls and block rendering are in [`board/`](frontend/src/board), and API requests and common styles are in [`shared/`](frontend/src/shared).

## 1. Start the backend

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

## 2. Open the React board

From the repository root in a second terminal:

```sh
cd frontend
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open the local URL printed by Vite. Sign in with a regular demo account from your local `.env`, create a page, then add a text block. Reload the page and sign in again to check the text was saved in SQLite.

## 3. Check the API

With the backend running, open [Swagger UI](http://localhost:3000/docs/). Expand `POST /login`, click **Try it out**, and send the email and password of a demo account. Copy the returned `token`, click **Authorize**, and paste the token without the word `Bearer`. Then try `GET /pages`.

For repeatable checks, run `pnpm test` from `backend/` (no `.env` needed). Run `pnpm build` from `frontend/` to check the React build.

If you change the API port, set `API_PROXY_TARGET` in a local `frontend/.env` using [the example](frontend/.env.example).

See the [Backend guide](backend/README.md) for endpoints and permission rules.
