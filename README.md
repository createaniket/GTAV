# FlowWork Frontend

Next.js 14 + TypeScript + Tailwind CSS + Zustand + Socket.io

---

## Prerequisites

| Tool | How to install |
|------|---------------|
| **Node.js 20+** | https://nodejs.org → Download LTS |
| **Backend running** | Must have `flowwork-backend` running on port 4000 first |

---

## Step 1 — Install dependencies

Open terminal in this folder (`flowwork-frontend`) and run:

```bash
npm install
```

---

## Step 2 — Create your .env.local file

```bash
cp .env.local.example .env.local
```

The defaults point to `http://localhost:4000` which is correct if your backend is running locally. No changes needed.

---

## Step 3 — Start the frontend

```bash
npm run dev
```

You should see:
```
▲ Next.js 14.2.5
- Local:        http://localhost:3000
- Ready in X ms
```

Open **http://localhost:3000** in your browser.

---

## Step 4 — Log in

Use any of the test accounts (set up by the backend seed):

| Email | Password | Role |
|-------|----------|------|
| admin@acme.com | Password123! | Admin |
| sarah@acme.com | Password123! | Manager |
| alice@acme.com | Password123! | Developer |
| bob@acme.com | Password123! | Developer |

On the login page you can click the account buttons to auto-fill the credentials.

---

## All npm commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm start` | Start production build |

---

## Pages

| URL | What it is |
|-----|-----------|
| `/auth/login` | Login page |
| `/auth/register` | Register page |
| `/dashboard` | Home dashboard with stats |
| `/projects` | Project list |
| `/projects/:id` | Kanban board (drag & drop) |
| `/chat/:channelId` | Real-time chat |
| `/todo` | Personal daily task list |
| `/reports` | Submit daily work report |
| `/reports/analytics` | Team productivity analytics (admin/manager) |
| `/admin/users` | User management (admin/manager) |
| `/settings` | Profile & preferences |

---

## Keyboard shortcuts

- `Cmd+K` (Mac) or `Ctrl+K` (Windows) — Global search

---

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Backend API URL |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:4000` | Socket.io server URL |

For staging/production just change these to point to your deployed backend.

---

## Common errors and fixes

**Page shows "Loading..." forever**
→ Backend isn't running. Start `flowwork-backend` first: `npm run dev` in that folder.

**"Network Error" or CORS error in console**
→ Check `NEXT_PUBLIC_API_URL` in `.env.local` matches where your backend is running.

**Port 3000 already in use**
→ Run `npm run dev -- -p 3001` to use port 3001 instead.

**`clsx` or `tailwind-merge` not found**
→ Run `npm install` again.
