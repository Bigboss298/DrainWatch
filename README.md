# DrainWatch Frontend

DrainWatch is a community incident reporting and recovery application. This repository's current application is the frontend, built with React, TypeScript, and Vite.

## Requirements

- Node.js 22 or later
- npm

## Run locally

From the repository root, run:

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The frontend can start independently, but sign-in and data-backed workflows need the DrainWatch API to be available.

## API configuration

Vite proxies requests from `/api` to `http://localhost:5000` by default. Set `VITE_API_PROXY` in `frontend/.env.local` to change the proxy target, then restart the development server:

```env
VITE_API_PROXY=http://localhost:5000
```

To bypass the Vite proxy, set `VITE_API_URL` to the API base URL, including `/api`:

```env
VITE_API_URL=http://localhost:5000/api
```

The shared Axios client attaches the persisted session token to API requests. Authentication state is managed with Zustand, and server data is fetched with TanStack Query.

## Available commands

Run these from `frontend/`:

```powershell
npm run dev       # Start the local development server
npm run build     # Type-check and create the production build in dist/
npm run preview   # Preview the production build locally
npm run format    # Format frontend source and configuration files
```

## Frontend structure

```text
frontend/
  src/
    app/           # Router and application setup
    components/
      features/    # Reporting and recovery workflow components
      layout/      # Application and authentication layouts
      ui/          # Shared interface components
    pages/         # Landing, authentication, reporting, workspace, and impact screens
    services/      # API modules and shared Axios instance
    store/         # Zustand authentication and UI state
    styles/        # Global styles
    types/         # API and session types
    utils/         # Shared helpers
```

The application includes routes for the landing page, sign-in, resident and agency registration, incident reporting, workspace, impact, and report and recovery opportunity details. Role-restricted screens use the session role to control access.
