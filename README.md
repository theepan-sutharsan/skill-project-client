# Community Skill-Swap — Frontend Client

Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui.

---

## Tech stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4
- shadcn/ui components (`@/components/ui/*`)
- axios via shared `@/lib/api-client`
- react-hook-form + zod
- sonner (toast notifications)
- lucide-react (icons)

---

## Folder structure

```
client/
├── app/
│   ├── layout.tsx              # AuthProvider, Toaster
│   ├── page.tsx                 # public landing page
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── admin/
│       ├── layout.tsx           # sidebar shell, auth-gated
│       ├── dashboard/page.tsx
│       ├── user-skills/         # post/edit skills offered & wanted
│       ├── members/             # browse/search, send swap request
│       ├── swap-requests/       # sent/received, accept/decline
│       ├── sessions/            # confirmed sessions + scheduling
│       └── skills/              # master skill catalog
├── components/
│   ├── ui/                      # shadcn primitives
│   ├── auth-guard.tsx           # AuthenticatedRoute, GuestRoute
│   └── status-badge.tsx         # shared status pill
├── providers/
│   └── auth-provider.tsx        # login/register/logout, localStorage
├── lib/
│   ├── api-client.ts            # axios + Bearer token interceptor
│   └── utils.ts                 # cn() helper
├── types/                       # mirrors API to_dict() shapes
├── services/                    # typed API calls per entity
└── sections/                    # page-level view components
```

---

## Setup

```bash
cd client
npm install
cp .env.local.example .env.local
# edit .env.local if your API runs somewhere other than http://127.0.0.1:5000

npm run dev
```

Runs at `http://localhost:3000`. Make sure the Flask API (see `../api/README.md`)
is running first — register/login and every page depend on it.

---

## Pages overview

| Route                          | Purpose                                              |
|---------------------------------|-------------------------------------------------------|
| `/`                              | Public landing page                                   |
| `/auth/login`, `/auth/register`| Auth (JWT stored in localStorage)                     |
| `/admin/dashboard`               | My offers/wanted, requests sent/received, sessions    |
| `/admin/user-skills`             | List/post/edit your offered & wanted skills           |
| `/admin/members`                 | Browse/search members, filter by location, send swap request |
| `/admin/swap-requests`           | Sent & received requests; accept/decline; schedule    |
| `/admin/sessions`                | Confirmed sessions list + scheduling form             |
| `/admin/skills`                  | Master skill catalog (admin-style CRUD)               |

## Demo flow for viva

1. Register two accounts (User A, User B) at `/auth/register`.
2. As A: go to **My Skills → Post a skill**, add an "offer" (e.g. Guitar) and
   optionally a "wanted" skill.
3. Log out, log in as B, post an "offer" skill too (e.g. Python).
4. As B: go to **Members**, find A, click **Request** on A's offered skill,
   pick the skill you (B) offer in return, send the request.
5. Log back in as A: go to **Swap Requests → Received**, **Accept** the request.
6. Click **Schedule** to set a date/time — this creates a `sessions` row.
7. Check **Dashboard** on both accounts to show requests sent/received and the
   confirmed session syncing on both sides.
