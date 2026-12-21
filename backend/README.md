# Block Pages Backend

An Express + SQLite API for creating, sharing, and publishing pages made of reusable content blocks. Built with AI assistance. The local demo and test instructions below do not require a hosted account.

## Run locally

1. Use Node.js 24 or newer and pnpm 11.25.0. In this directory, run `pnpm install --frozen-lockfile --ignore-scripts` and `pnpm test`.
2. Copy `.env.example` to `.env`. Fill in three separate disposable names, emails and passwords. Use synthetic addresses and distinct passwords of at least eight characters. The first account is Super Admin; the other two are General Users whose Editor/Viewer permissions are assigned per page.
3. Start with `node --env-file=.env src/app.js --seed`, then `node --env-file=.env src/app.js` (or inject the same environment variables in your terminal and run `pnpm seed` and `pnpm start`). The seed reuses existing accounts and does not reset their passwords. Never commit `.env` or the SQLite file.
4. For hosting, set your injected PORT, HOST and DB_PATH (the example settings are local only). DB_PATH must be on a persistent volume; use one instance, route through HTTPS, and seed that same database. No production URLs or credentials are embedded in the code.

## Scripts

| Command                                           | What it does                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pnpm install --frozen-lockfile --ignore-scripts` | Installs the dependencies recorded in the lockfile.                                |
| `pnpm test`                                       | Runs the HTTP integration test with a temporary SQLite database. No `.env` needed. |
| `pnpm seed`                                       | Creates the three demo accounts using your configured environment variables.       |
| `pnpm start`                                      | Starts the Express API using your configured environment variables.                |

If you keep settings in a local `.env` instead of exporting them into your shell, use the two `node --env-file=.env` commands above.

## Review the code

1. Start with `src/app.js` to see how Express connects the routes.
2. Open `src/auth/` for registration, login and account activation.
3. Read `src/pages/` for page access, sharing and publishing.
4. Read `src/blocks/` for block operations, nesting and order.

### Format as you save

Open the repository folder in VS Code and install the recommended **Prettier - Code formatter** extension. With dependencies installed (`pnpm install --frozen-lockfile --ignore-scripts`), saving a supported file formats it using this repository's settings. No global editor settings need to change.

- `pnpm format` formats the project.
- `pnpm format:check` checks formatting without editing files.

## Project folders

| Path                                           | What you'll find                                                  |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [src/app.js](src/app.js)                       | Entry point: connects Express to the feature routes.              |
| [src/auth](src/auth)                           | Accounts, register/login, session checks and password hashing.    |
| [src/pages](src/pages)                         | Create, share and publish pages; check page permissions.          |
| [src/blocks](src/blocks)                       | Create, validate, move, restore and search content blocks.        |
| [src/images](src/images)                       | Upload and serve images using page permissions.                   |
| [src/shared](src/shared)                       | Environment settings, database connection and shared HTTP errors. |
| [src/shared/schema.sql](src/shared/schema.sql) | SQLite tables and indexes. The API logic is JavaScript.           |
| [test](test)                                   | HTTP regression test for the main flows.                          |

## Try the API in Swagger

With the API running, open `http://localhost:3000/docs/`. Try `POST /login` with a seeded account, copy its token into **Authorize**, then try `GET /pages`. The docs are served locally and do not keep authorization across reloads. Swagger does not replace the automated HTTP test.

## API quick guide

Use JSON bodies and `Authorization: Bearer <token>` on non-public API calls except register/login. Omit authentication to GET a published page. Start by logging in as Admin or one of the seeded users.

| Method and path               | Example or behavior                                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| GET /health                   | Health check                                                                                                      |
| POST /register                | `{"username":"Demo User","email":"new@example.test","password":"example-only-1"}`; inactive                       |
| POST /login                   | `{"email":"<your demo editor email>","password":"<your demo password>"}` → token and user ID                      |
| POST /logout                  | Revokes only the current bearer token; responds with 204                                                          |
| GET /users                    | Admin-only                                                                                                        |
| PATCH /users/:id              | Admin-only, e.g. `{"active":true}`; username and email can also be changed                                        |
| DELETE /users/:id             | Admin-only; deletes the ordinary user and their pages                                                             |
| POST /pages                   | `{"title":"Example"}`                                                                                             |
| GET /pages?limit=20&offset=0  | Accessible pages                                                                                                  |
| GET /pages/:id                | Page and ordered nested blocks                                                                                    |
| PATCH /pages/:id              | Owner/Admin, `{"title":"Updated","published":true}`                                                               |
| DELETE /pages/:id             | Owner/Admin                                                                                                       |
| GET /published/:id            | Public read-only content if published                                                                             |
| PUT /pages/:id/shares/:uid    | `{"role":"viewer"}` or `{"role":"editor"}`                                                                        |
| DELETE /pages/:id/shares/:uid | Remove access                                                                                                     |
| POST /pages/:id/blocks        | `{"type":"text","data":{"text":"hello"}}`; optional `parent` (toggle ID), `after` (sibling ID), default both null |
| POST /pages/:id/images        | Multipart field `image`, optional `alt`, `caption`, `parent`, `after`. PNG/JPEG/WebP, 5 MB maximum.               |
| GET /pages/:id/images/:bid    | Same access as page, including anonymous read only if published                                                   |
| PATCH /blocks/:id             | `{"version":1,"data":{"text":"edited"}}`                                                                          |
| POST /blocks/:id/move         | `{"version":1,"page":"<destination ID>","parent":null,"after":null}`; omit page to stay on current page           |
| DELETE /blocks/:id            | JSON `{"version":1}`; soft-delete subtree                                                                         |
| POST /blocks/:id/restore      | Restore entire deleted batch in 7 days                                                                            |
| GET /blocks/:id/history       | Owner/editor/admin; records actor ID, time and before/after, with prior page ACL respected                        |
| GET /search?q=hello           | Searches accessible live blocks; up to 100 hits                                                                   |

Block data examples: heading `{"level":1,"text":"Heading"}`; text `{"text":"Body"}`; post `{"title":"Post","body":"Content","tags":["first"]}` (server stamps author/date); checklist `{"items":[{"text":"Task","done":false}]}`; toggle `{"title":"Details","collapsed":false}`. Upload creates the image block; PATCH image metadata with alt and caption. A write with an obsolete version returns 409; reload before retrying.

## Design and limitations

- Role checks and page sharing are separate. An Editor can change blocks, while only the owner or admin can administer page sharing and publishing. Image bytes live in the same durable SQL database and inherit current object authorization.
- Sibling ordering uses predecessor pointers: insertion and move update only adjacent links, not every sibling. A database transaction serializes structural changes. Cross-page moves update every live descendant's page. Soft-deleted descendants already removed before a cross-page move keep their historical location; a restore is refused if the original parent no longer exists on that page. Restore remembers sibling order at deletion. It inserts after the closest surviving original predecessor, or before the closest surviving original successor. If neither remains in the same page and parent, it restores at the start. Blocks deleted before this change use their previous predecessor-only fallback. If the parent has moved deeper and restoring would exceed the nesting limit, the request is rejected without restoring any blocks.
- SQLite is single-instance oriented. The hosted review demo was smoke-tested for Swagger and demo sign-ins. Multi-instance load, exhaustive boundary checks and employer acceptance are not verified. This preview checks file signatures, not full image decoding; no malware scan. Swagger is included. Optional real-time notifications and Docker Compose are not implemented.
- Keep the SQL file and credentials private. Before sharing a hosted demo, verify all three logins, read-only viewer behavior, anonymous public reads, private-image access, and persistence after restart. Share demo credentials privately, never in this repository.
