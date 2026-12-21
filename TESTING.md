# Testing Block Pages

Use a fresh local database and fictional accounts. Do not run write tests on the hosted review demo.

## What to check for every change

| Case                   | What to verify                                                                          |
| ---------------------- | --------------------------------------------------------------------------------------- |
| Valid input            | Action succeeds, shows a confirmation and saves exactly what was intended.              |
| Empty or invalid input | Form explains or blocks it; a direct API request must also be rejected.                 |
| Limits                 | Test the maximum and one above it, not just an average input.                           |
| Access                 | Check signed out, owner, editor and viewer when permissions change.                     |
| Failure and retry      | Check the message, confirm the failed action did not change data, then retry.           |
| Regression             | Reproduce a bug, add a test that fails, fix it, then rerun the affected flow and suite. |

## Run the checks

- Backend/API: from the repository root run `pnpm --dir backend test`. It uses a temporary SQLite database.
- Frontend: run `pnpm --dir frontend build`, then follow the local setup in [README](README.md) and try the board in a browser. Verify sign-in (empty, invalid and valid), create a page, add a text block, switch pages, and sign out.
- API without React: use local Swagger to check both accepted and rejected requests. A 400 for invalid input, 401 without sign-in or 403 without permission can be a passing test.

Record what you actually ran, any failures, and what you still didn't cover. A green build by itself does not prove the browser flow works.
