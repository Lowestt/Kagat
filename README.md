<div align="center">

<img src="public/favicon.svg" alt="Kagat logo" width="72" height="72" />

# Kagat

**Where's the bite?** A mobile-first fishing companion for the Philippines.

Find spots near you, check live tide and weather, get lure picks for today's conditions,
log your catch, and book a trip with a local bangka captain.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-catch%20feed-3FCF8E?logo=supabase&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-maps-199900?logo=leaflet&logoColor=white)

</div>

---

> *Kagat* is Filipino for "bite", as in *"May kagat na!"* ("Got a bite!").

## Overview

Kagat helps anglers in the Philippines decide **where** to fish, **when** to go, and **what** to throw.
It covers **143 spots** across Luzon, the Visayas and Mindanao, saltwater and freshwater, shore and boat,
and blends live marine forecasts with local knowledge such as Filipino fish names, bangka trips and
PAGASA weather warnings.

The app is a working prototype. Live weather, tides, maps and routing come from real open data.
Bite scores, captains, trips and payments use sample data so the full flow can be tried end to end.

## Features

### 🎣 Spot finder (Home)
- Spots sorted by distance from your location, with a **bite score** from 0 to 100 (*Hot bite*, *Good*, *Fair*, *Slow*).
- Search by spot, province, town or fish species.
- Interactive sea map built on Leaflet.
- Location is optional. Without it, the app falls back to Batangas.

### 🌊 Spot detail
- **Live conditions** from [Open-Meteo](https://open-meteo.com): temperature, weather, rain chance, wind and gusts, sunrise.
- **Marine data** for saltwater spots: wave height, sea temperature, and a 48-hour **tide chart** with highs and lows.
- **Moon phase** and a suggested **best fishing window** (today or tomorrow) with the reason behind it.
- Fish you can target there, listed by local name (Talakitok, Lapu-lapu, Mangagat and more).
- **Getting there**: road route and turn-by-turn steps (OSRM), a shore-walk or boat-ride note, and one-tap
  handoff to Google Maps, Waze or Apple Maps.

### 🧠 Lure Advisor
- Picks the best lure for a spot from its habitat, target species, water type and the **current wind**.
- Explains why in plain language, for example: *"Wind 22 km/h NE: a heavier lure holds its line."*
- Suggests alternatives and skips boat-only gear for shore spots.

### 📸 Log a catch
- Snap a photo and record species, length, weight, and the lure or bait used.
- Size guidance, such as *"Under 25 cm. Consider releasing."*
- **Keep exact spot private**: only the province is shared unless you choose otherwise.
- Shared **catch feed** with live updates, powered by Supabase.

### 🚤 Trips and booking
- Browse trips from local bangka captains and guides: bangka trips, jigging, shore and lake guides.
- Add-ons: rod and tackle rental, live bait (*tabukol*), packed lunch.
- Checkout with **GCash**, **Maya** or card (prototype flow, no real charges).
- **Weather safety**: trips auto-pause when PAGASA issues a gale or typhoon warning, with a full refund.
- *My trip* page for each booking, saved on the device.

### 🧭 Captain mode
- A host dashboard with monthly earnings after commission, payouts to GCash, upcoming trips and weather alerts.

### 🔔 Notifications and ⭐ Pro
- Bite alerts and gale warnings, with per-type settings. Safety alerts always come through.
- **Kagat Pro** paywall (₱149/month or ₱1,190/year, 7-day free trial): AI Lure Advisor for every spot,
  Bite Alerts for saved spots, offline maps, tides and forecasts.

### 🎨 Polish
- Light, dark and system themes.
- Mobile-first layout with bottom tab navigation and safe-area support.
- Accessible components built on Radix UI and shadcn/ui.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 19, TypeScript, Vite 8 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4, shadcn/ui, Radix UI, lucide-react icons |
| Maps | Leaflet and react-leaflet |
| Backend | Supabase (Postgres, Auth with anonymous sign-in, Storage, Realtime) |
| Data APIs | Open-Meteo Forecast and Marine APIs, OSRM routing |
| Fonts | Geist, Plus Jakarta Sans |
| Linting | Oxlint |

## Getting started

### Prerequisites
- Node.js 20 or newer
- npm

### Install and run

```bash
git clone https://github.com/Lowestt/Kagat.git
```

```bash
cd Kagat
```

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173. The app is designed for phones, so use your browser's device toolbar
for the intended look.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with Oxlint |

## Install as an app

Kagat is a Progressive Web App (PWA), so people can install it straight from the browser, with no app store:

- **Android (Chrome)** and **desktop (Chrome, Edge)**: tap the download button at the top of the Home screen, or **Install app** in the browser menu.
- **iPhone and iPad (Safari)**: tap the download button for steps, or **Share → Add to Home Screen**.

Once installed it opens full screen with its own icon. The app shell, spots and photos work offline, and forecasts,
routes and map tiles you've already viewed stay available without signal.

Installing only works when the site is served over **HTTPS** (or `localhost`). To try the installable build locally:

```bash
npm run build && npm run preview
```

App icons are generated from `public/favicon.svg` with `npm run icons`.

## Connecting the catch feed (optional)

Everything except the shared catch feed works without any setup. To turn the feed on:

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql). It creates the `catches`
   table, row-level security policies, the `catch-photos` storage bucket and the realtime publication.
3. In **Authentication → Sign In / Providers**, turn on **Allow anonymous sign-ins**.
4. Copy `.env.example` to `.env.local` and fill in your project URL and anon key:

   ```bash
   cp .env.example .env.local
   ```

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```

The anon key is meant to be public. Row-level security protects the data: anyone can read the feed, and
signed-in users can only post or delete their own catches and photos.

## Project structure

```
kagat/
├── public/                 Favicon and spot photos
├── supabase/
│   └── schema.sql          Catch feed table, RLS policies, storage bucket
└── src/
    ├── App.tsx             Routes and app shell
    ├── pages/              Home, Spot, Advisor, LogCatch, Trips, BookTrip, Pay,
    │                       MyTrip, Captain, Notifications, Pro, Credits
    ├── components/
    │   ├── app/            SeaMap, RouteMap, TideChart, BiteScore, BottomNav…
    │   └── ui/             shadcn/ui primitives
    ├── lib/
    │   ├── conditions.ts   Open-Meteo weather, marine, tide, moon, best window
    │   ├── route.ts        OSRM road routing and turn-by-turn steps
    │   ├── directions.ts   Map app deep links and trip estimates
    │   ├── location.tsx    Geolocation with Batangas fallback
    │   ├── catches.ts      Supabase catch feed
    │   ├── booking.ts      Trip offers, add-ons and saved bookings
    │   ├── bite.ts         Bite score levels
    │   └── theme.tsx       Light, dark and system theme
    └── data/
        ├── spots.ts        143 fishing spots
        ├── towns.ts        Town centres for browsing nearby spots
        ├── lures.ts        Lure catalogue used by the Advisor
        └── photos.ts       Unsplash photo metadata
```

## Privacy

- Your location is used only to sort spots by distance. It is kept for the browser session only.
- Coordinates sent to the routing server are rounded to about 100 m, so a precise home location is never shared.
- Catch posts show only the province unless you choose to share the exact spot.
- Bookings, your angler name and theme preference are stored only on your device.

## Responsible fishing

Marine sanctuaries and no-take parks, such as Apo Reef and Tubbataha, are left out of the spot list on purpose.
The app nudges anglers to release undersized fish, and the trip flow puts weather safety first.
Always check local regulations and PAGASA advisories before heading out.

## Data and credits

- Weather and marine data: [Open-Meteo](https://open-meteo.com) (CC BY 4.0)
- Routing: [OSRM](https://project-osrm.org) on OpenStreetMap data
- Map tiles and town centres: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Photos: [Unsplash](https://unsplash.com) photographers, credited in the app under **Pro → Photo credits**
- Spot locations are approximate (town or bay level). Bite scores, trips, captains and prices are sample data.

---

<div align="center">
Made for Filipino anglers. Tight lines! 🎣
</div>
