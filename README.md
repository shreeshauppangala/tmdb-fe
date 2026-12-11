# TMDB Discovery (`tmdb-fe`)

A responsive web application for discovering trending movies and TV shows, searching across movies, TV series, and people, and exploring detailed media metadata powered by [The Movie Database (TMDB)](https://www.themoviedb.org/) API.

## Features

- **Trending Discovery**: Browse daily trending movies and TV shows with a featured hero banner.
- **Debounced Multi-Search**: Search across movies, TV shows, and people from the home view with instant result previews and clear controls.
- **Rich Detail Pages**: Dedicated routes for `movie`, `tv`, and `person` (`/:type/:id`) featuring:
  - Posters/portraits, backdrops, ratings, release/air dates, runtimes, and genres
  - "At a Glance" metadata (box office budget/revenue, languages, networks, production companies, biographical facts)
  - Cast & crew credits, TV seasons & latest episode details, and recommendations
  - Embedded YouTube trailer and video player dialog
- **Server-Side API Proxy**: Keeps your TMDB API key off the client bundle by proxying `/api/tmdb/*` requests through `src/setupProxy.js` in development and `server.js` in production.
- **System Theme Support**: Automatically adapts between light and dark Material UI themes via `prefers-color-scheme`.

## Tech Stack

- **UI & Styling**: React 18, TypeScript, Material UI v5 (`@mui/material`), Emotion
- **Routing & State**: React Router v6, TanStack React Query v5
- **Networking & Utilities**: Axios, Day.js, `usehooks-ts`
- **Tooling & Testing**: Create React App (`react-scripts`), Jest, React Testing Library, ESLint (Airbnb + TypeScript), Prettier, Husky & `lint-staged`

## Prerequisites

- **Node.js** (v16+ recommended) and **npm**
- A **TMDB v3 API key** (obtainable from your [TMDB account API settings](https://www.themoviedb.org/settings/api))

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a `.env` file in the project root:

   ```env
   TMDB_API_KEY=your_tmdb_v3_api_key
   TMDB_BASE_URL=https://api.themoviedb.org/3/
   ```

   > **Note:** Both `src/setupProxy.js` and `server.js` read `TMDB_API_KEY` (falling back to `REACT_APP_API_KEY`) and `TMDB_BASE_URL` (falling back to `REACT_APP_BASE_URL`, defaulting to `https://api.themoviedb.org/3/`). Keeping the key in `TMDB_API_KEY` prevents `react-scripts` from embedding it into client-side JavaScript.

3. **Run in development mode**

   ```bash
   npm start
   ```

   Opens the app at [http://localhost:5173](http://localhost:5173) with `/api/tmdb` requests proxied automatically.

## Available Scripts

| Script | Command | Description |
| --- | --- | --- |
| Start dev server | `npm start` | Runs the app in development mode at `http://localhost:5173`. |
| Run tests | `npm test` | Launches the Jest / React Testing Library test runner. |
| Production build | `npm run build` | Bundles the app for production into the `build/` directory. |
| Serve production | `npm run serve` | Runs `node server.js` to serve `build/` and proxy `/api/tmdb` (uses `PORT`, default `5173`). |

## Production Serving & Deployment

- **Local / Node server**: Build the static bundle and run the included Node HTTP server (which handles SPA fallback routing and `/api/tmdb` proxying):

  ```bash
  npm run build
  npm run serve
  ```

- **Firebase Hosting**: A `firebase.json` configuration (pointing to `build/`) and `.github/workflows/` CI workflows for Firebase Hosting are included. Note that static hosting alone will require a rewrite or backend proxy for `/api/tmdb/*` endpoints to resolve.

## Project Structure

```text
├── public/                 # Static HTML template and assets
├── src/
│   ├── api/
│   │   └── tmdb.ts         # Axios client, image URL helpers, and TMDB endpoints
│   ├── components/         # Shared UI components (DataCards, etc.)
│   ├── constants/
│   │   └── interface.ts    # TypeScript interfaces for TMDB payloads
│   ├── Views/
│   │   ├── 404/            # Not found view
│   │   ├── Details/        # Movie, TV show, and person detail views & sections
│   │   ├── Home/           # Hero banner and trending grids
│   │   └── Search/         # Debounced multi-search component
│   ├── App.tsx             # Router, React Query provider, and app shell
│   ├── setupProxy.js       # CRA dev proxy for /api/tmdb
│   └── theme.ts            # MUI light/dark theme configuration
├── server.js               # Production static server + /api/tmdb proxy
├── firebase.json           # Firebase Hosting configuration
└── package.json
```
