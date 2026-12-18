# Web01Condo — Condo Listing & Interactive Map Platform

Full-stack condominium listing web application built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Leaflet** interactive maps, and an **Express 5** REST API backend.

## Features

- **Interactive Map View:** Browse condo listings spatially using **Leaflet** map integration (`leaflet`, `@types/leaflet`).
- **Full-Stack CRUD API:** Express 5 backend (`server/index.ts`) with automatic JSON data seeding (`server/seedData.ts`) and local persistence (`server/data/listings.json`).
- **Modern Frontend:** React 19, TypeScript 5.9, Tailwind CSS v4, and Lucide icons.
- **Developer Tooling:** Concurrent API + Vite dev server (`npm run dev`), strict TypeScript build (`npm run build`), and `oxlint` linting.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet, Lucide React
- **Backend:** Node.js, Express 5, CORS, `tsx`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Run both the Express API (`:3001`) and Vite dev server concurrently:

```bash
npm run dev
```

3. Build for production or run linter:

```bash
npm run build
npm run lint
```
