# CampusConnect Hub

A full-featured campus social platform for students and admins — built with React + Vite + Tailwind CSS + Firebase. Real-time notice board, doubt forum, resource sharing, and student portfolio cards.

## Run & Operate

- `pnpm --filter @workspace/campusconnect run dev` — start the frontend (port auto-assigned via workflow)
- `pnpm --filter @workspace/campusconnect run typecheck` — typecheck the frontend
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite 7 + Tailwind CSS v4 + shadcn/ui
- Routing: Wouter
- Animation: Framer Motion
- Forms: React Hook Form + Zod
- Auth: Firebase Authentication (Email/Password)
- Database: Firebase Firestore (real-time via onSnapshot)
- Notifications: Sonner
- Backend API: Express 5 (pre-configured, not used by frontend — Firebase is the data layer)

## Where things live

- `artifacts/campusconnect/src/` — entire React frontend
- `artifacts/campusconnect/src/lib/firebase.ts` — Firebase app init (auth + db)
- `artifacts/campusconnect/src/contexts/AuthContext.tsx` — auth state + real-time user profile
- `artifacts/campusconnect/src/pages/` — all page components
- `artifacts/campusconnect/src/components/` — shared UI components
- `artifacts/campusconnect/README.md` — full project README for GitHub

## Firebase Environment Variables

All stored as Replit environment variables (shared):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## Architecture decisions

- Firebase is the sole backend — no Express routes are used by the frontend. Firestore `onSnapshot` drives all real-time updates.
- First registered user automatically receives the `admin` role. Subsequent users default to `student`.
- AuthContext manages both Firebase Auth state and the Firestore user profile in a single effect with proper listener cleanup (profile listener is torn down on auth state changes before a new one is started).
- All CSS custom properties in index.css are set to a real dark theme palette — no placeholder `red` values remain.

## Product

- **Notice Board** — admins post announcements with priority levels; all users see real-time updates
- **Doubt Forum** — any user can post questions and reply to threads; real-time sync
- **Resource Sharing** — share study materials with download links, filter by category
- **Student Portfolio** — profile cards for all users; edit your own profile inline

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Run `pnpm --filter @workspace/campusconnect run typecheck` after any AuthContext or Firebase changes.
- Do not reinitialize Firebase — import `auth` and `db` from `@/lib/firebase` everywhere.
- Firestore security rules are in test mode; tighten before production deployment.
