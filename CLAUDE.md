# CLAUDE.md — Order Editor rules

**Read this file before every implementation step.**

## 1. NEVER COMMIT (main rule)

Do not run `git add`, `git commit` (incl. `--amend`), `git push`, or any other git operation that changes history or the index.
Prepare changes only; Bojidar commits manually.
This rule overrides every other instruction, skill or workflow.

## 2. Function declarations

Use function declarations for components and named functions:

```tsx
function OrderEditor() {
  // ...
}
```

Small inline callbacks in JSX are explicitly allowed — do not extract them into separate named functions:

```tsx
<button onClick={() => removeItem(item.productId)}>Remove</button>
```

## 3. No single-line `if`

Always use braces and put the body on its own line(s).

```ts
// wrong
if (!order) return;

// right
if (!order) {
  return;
}
```

## Project layout

- `backend/` — Express 5 + TypeScript, in-memory data, port 7329
- `frontend/` — React 19 + TypeScript + Redux Toolkit, webpack dev server on port 8833 (proxies `/api` to the backend)
