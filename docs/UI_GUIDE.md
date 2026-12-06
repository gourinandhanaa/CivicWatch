# CivicWatch UI guide

Stack: React + Tailwind (`frontend/tailwind.config.js`, `frontend/src/index.css`), Heroicons (`@heroicons/react/24/outline` and `/24/solid`), Inter font.

## Look
Civic blue (`brand-*`), slate neutrals, rounded-2xl cards with soft shadow, generous spacing, emerald / amber / sky for status, red for danger.

## Shared classes (index.css) — use them instead of long utility strings
- Buttons: `btn-primary`, `btn-secondary`, `btn-danger`, `btn-ghost`, add `btn-sm` for small.
- Forms: `label`, `input` (+ `input-error`), `field-error`.
- Surfaces: `card`, `card-pad`.
- Alerts: `alert-error`, `alert-success`, `alert-info`.
- Badges: `badge-pending`, `badge-progress`, `badge-resolved`, `badge-neutral`.
- Tables: wrap in `table-wrap`, use `<table className="table">`.

## Shared components (src/components)
`AppLayout` (sidebar shell for signed-in pages — pages render inside it), `AuthShell` (login-style pages), `PageHeader`, `StatusBadge` / `SeverityBadge`, `EmptyState`, `DashboardCard`, `ConfirmationModal`, `LoadingSpinner`, `RefreshButton`, `Logo`.

## Rules
Pages inside `AppLayout` must not add their own sidebar, `min-h-screen`, page background or outer max-width — just a `PageHeader` and content. Responsive: mobile first, tables scroll horizontally, grids collapse to one column.
