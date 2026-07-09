---
name: SGS ESGIS v2.0 architecture
description: Key decisions and constraints for the SGS ESGIS room-scheduling SPA
---

# SGS ESGIS v2.0 — Architecture decisions

## Storage
- Pure localStorage, no API calls. Keys: `sgs:utilisateurs`, `sgs:salles`, `sgs:reservations`, `sgs:session`, `sgs:init`
- `sgs:init` is the idempotency flag — if set, `initialiserStore()` is a no-op (no double-seeding)

## Auth
- Matricule-only auth (no email). Password stored as djb2 hash with fixed salt (`SGS-ESGIS-2026-SALT`).
- Teacher registration requires secret key `ENS-ESGIS-2026` — checked in store, not UI.
- Default admin: matricule `ADMIN-001`, password `admin2026`. Credentials NOT displayed in the UI.

## Date comparison
- Use `dateLocaleAujourdhui()` in sgs-store.ts for all "today" comparisons — avoids UTC timezone shift bugs.
- `toISOString().split('T')[0]` was replaced everywhere.

## Route protection
- `/planning` is intentionally public (spec allows non-logged visitors to browse the cascade filter).
- `/historique` requires any valid session; `/salles` requires admin or enseignant; `/admin` requires admin.
- `RootRedirect` component uses `useEffect` + navigate to avoid "setState during render" React error.

## Business rules (enforced in store only)
- Anti-collision: checks salle status (`Indisponible` blocks) + minute-level time overlap on same salle+date.
- Non-repudiation: enseignant can only delete own reservations; admin can delete any.
- `getActiveReservations()` = date >= today (local). Used for default planning view.
- `getHistoriqueReservations()` = date < today (local). Used for History tab.
