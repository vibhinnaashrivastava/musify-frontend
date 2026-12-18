# Musify Frontend

React + Vite frontend for the Musify music streaming application.

## Features

- Welcome and role selection flow (Listener / Administrator)
- User authentication (register/login)
- Admin authentication (login + invite-key signup)
- Role-based routing
- Browse songs and albums
- Audio player with queue/seek/volume/shuffle/repeat
- Like/dislike songs and save podcasts
- User profile with listening activity
- Admin dashboard and CRUD for songs, albums, and podcasts

## Tech stack

- React 19
- Vite 8
- Tailwind CSS 4
- React Router 7
- Axios
- Lucide React
- react-hot-toast

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create a local `.env` file (or copy `.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8080
```

3. Start the dev server:

```bash
npm run dev
```

## Scripts

```bash
npm run dev      # start dev server
npm run build    # production build
npm run lint     # run oxlint
npm run preview  # preview production build
```

## Environment variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the Musify Spring Boot backend (e.g. `http://localhost:8080` or your deployed API URL) |

## Deploy on Vercel

1. Push this frontend folder to a GitHub repository.
2. In Vercel, import the repository.
3. Framework preset: **Vite**.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add environment variable:
   - `VITE_API_BASE_URL` = your deployed backend URL
7. Deploy.

This repo includes `vercel.json` with an SPA rewrite so routes like `/admin/songs` and `/profile` work on refresh.

## Backend

This frontend expects the Musify Spring Boot API. Deploy the backend separately and point `VITE_API_BASE_URL` to it.
