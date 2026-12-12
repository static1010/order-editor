# Order Editor

A small full-stack app for editing and saving a car dealer's parts order: one dealer (`Autohaus Nord GmbH`), one order (`ORD-2026-0001`) and a catalog of 8 parts and accessories.

- `backend/`: Express 5 + TypeScript, data kept in memory, runs on port **7329**
- `frontend/`: React 19 + TypeScript + Redux Toolkit (RTK Query), webpack dev server on port **8833**. The dev server forwards `/api` to the backend.

## Requirements

- Node.js **24** or later
- npm **11** or later

## Running

Use two terminals.

```bash
# Terminal 1: backend
cd backend
npm install
npm run start:dev        # http://localhost:7329  (health check: /ready)

# Terminal 2: frontend
cd frontend
npm install
npm run start:dev        # http://localhost:8833
```

Open http://localhost:8833.

## Tests

```bash
cd backend  && npm test   # validation, totals, duplicates, failed save keeps the order unchanged
cd frontend && npm test   # loading/retry, add/edit/remove, validation, failed save → retry, locking while saving
```

To run everything in one package (lint, type-check, tests and format check): `npm run validate`.

## API

| Method and path | Description |
|---|---|
| `GET /api/products` | `{ products: [{ id, name, price }] }` (`price` is in integer cents, EUR) |
| `GET /api/order` | `{ order: { id, number, customer, currency, items[], totalPrice, updatedAt } }` |
| `PUT /api/order` | Body: `{ items: [{ productId, quantity }] }`. Validates the items, replaces the saved items and returns `{ order }` with the totals recalculated. |

Invalid requests get **400** `{ message, errors: [{ field, message }] }`.

## Implementation decisions

- **Money is integer cents in EUR everywhere.** The backend calculates line totals and the order total from its **own catalog**. Any price or total the client sends is ignored.
- **Duplicate products are merged.** If the same `productId` appears more than once in a save request, the quantities are added together into one line, kept at the position of the first occurrence. This is more forgiving than rejecting the request, and the result is still one line per product.
- **Saves are atomic.** The new order is built completely first and then replaces the stored one in a single assignment. If validation fails or the save fails, the last saved order stays exactly as it was.
- **Validation runs on both sides.**
  - A quantity must be a whole number from 1 to 999. The upper limit keeps orders realistic and totals readable.
  - Frontend: the quantity is kept as the text the user typed, so invalid input such as `0`, `-1`, `1.5`, `1000` or `abc` is shown with a message next to the field.
  - Backend: a zod schema checks the request shape and the 1–999 range. The service checks that every product exists and that merged duplicate lines do not go above 999.
- **Editing while saving: the editor is locked.** While a save is in progress, the product list and the item table sit inside a disabled `<fieldset>`, and the Save button shows "Saving…". This guarantees that what the user sees is exactly what was sent, so nothing typed during the save can be silently lost or overwritten by the server's response. Saves are short, so the lock costs little. If the save fails, the edits stay and Save is available again to retry.
- **Frontend state:**
  - Server data is fetched through RTK Query.
  - The editable draft lives in a Redux slice (`draft-order-slice.ts`) together with a *baseline*: the last loaded or saved version. Comparing the draft with the baseline drives the unsaved-changes indicator, Discard, and Save being enabled only when something changed.
- **Product search runs on the client.** The catalog is small and already loaded by `GET /api/products`, so filtering in the browser is instant and needs no extra requests, debouncing or loading states. With a large, paginated catalog the search would move to the server (`GET /api/products?search=`).
- **One source for the API types.** The backend owns the API types (`backend/src/types/order.ts`). The frontend re-exports them with `export type`, so the two sides cannot drift apart and no backend code is bundled.
- **No backend-for-frontend layer.** The template project needs one for its portal integration, but here the frontend talks to the backend directly through the dev server proxy.
- **The project structure follows two existing team projects** (an Express microservice and a React microfrontend), with all company-specific infrastructure removed: database, workflow engine, SSO, tracing and deployment.

## Simulating a failed save

- **In the UI:** tick **"Simulate save failure"** and click **Save order**.
  1. The request fails with a clear error message.
  2. Your edits stay on screen, and the saved order on the server is unchanged.
  3. Untick the box and click **Save order** again. The retry succeeds.
- **Through the API:** send the header `x-simulate-failure: true` with `PUT /api/order`. The backend validates the request, then returns **500** without storing anything.

  ```bash
  curl -X PUT http://localhost:7329/api/order -H "Content-Type: application/json" \
       -H "x-simulate-failure: true" -d '{"items":[{"productId":"p-002","quantity":4}]}'
  ```

In local development each save also waits `saveDelayMs` (800 ms, set in `backend/config/local-dev.json`), so the saving state is visible.

## Requirements covered

**Core:**
- Order number, customer, product list, order items and total are shown, with a loading state and an error state with Retry.
- Add product: a new product starts at quantity 1, and adding an existing product increases its quantity by 1.
- Edit quantity and remove items. Line totals and the order total update live, and an empty state is shown when there are no items.
- Quantity validation with messages. Saving is blocked when the order is invalid or empty.
- Save: a saving indicator, no double submit, success and failure messages, edits kept after a failure, and retry.
- After a successful save, reloading the page shows the saved order.
- Backend: product and order endpoints, a save endpoint with validation, totals calculated on the server, the order left unchanged on failure, and a simulated failure.
- Labels on all fields, everything usable with the keyboard, and messages announced through `role="alert"` / `role="status"` / `aria-live`.
- Tests on both sides.

**Stretch (all done):**
- Case-insensitive product search with a "no matches" message
- Unsaved-changes indicator
- Discard changes
- Save enabled only when there are changes
- After **Add**, focus returns to the product search field

## Verification

- Automated tests: see [Tests](#tests).
- Manual checks:
  - `curl` the three endpoints, including 400 responses for an empty order, a zero, negative, fractional or string quantity, and an unknown product.
  - The simulated 500 response leaves `GET /api/order` unchanged.
  - In the browser: add, edit and remove items; enter invalid quantities; save and reload; simulate a failed save and retry; discard changes; search; keyboard-only use with Tab, Enter and Space.

## Known limitations

- Data lives in memory and resets when the backend restarts. There is only one order and one customer, as the task requires.
- There is no concurrency control. If two browser tabs save, the last save wins (an `updatedAt` or version check would fix this).
- The frontend total is a live preview. The server's total is authoritative and is shown again after saving.
- There is no production server setup for the frontend (`npm run build` produces static files in `frontend/dist`).

## What I would do next

1. Optimistic concurrency: send the order version with each save and reject stale saves.
2. Debounced server-side validation messages per line (e.g. a product that is no longer in the catalog).
3. End-to-end tests (Playwright) that cover the full flow against the real backend.
4. Generate the API types from an OpenAPI spec, so responses are also checked at runtime, not only at compile time.
