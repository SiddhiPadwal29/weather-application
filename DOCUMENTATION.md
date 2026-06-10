# Weather Application

## Project Description
SkyGauge is a high-performance, responsive full-stack weather application designed to fetch and analyze real-time climate conditions and multi-day forecasts. It uses an elegant Express-based back-end proxy to safely handle third-party credentials (OpenWeatherMap API) without exposing them to client browsers, and features an automatic, keyless fallback to the Open-Meteo API when credentials aren't set. 

The application is built using modern **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Recharts** for elegant data visualization.

---

## Features
- **Real-Time Weather Metrics**: Displays accurate metrics for temperatures, humidity, barometric pressure, wind speeds, wind headings, and sunrise/sunset timestamps.
- **5-Day Weather Forecast**: Renders a clean daily bento grid of conditions, temperatures, rain probabilities, and average wind speeds.
- **Interactive Autocomplete Search**: Features input debouncing and geocoding to quickly discover micro-coordinates for global cities.
- **Dynamic Chart Outputs**: Renders an interactive temperature trend visualizer detailing daily max/min curves using Recharts.
- **Fahrenheit / Celsius Unit Conversion**: Instant conversion updates across all active widgets and visual charts.
- **Favorite Cities Collection**: Saves favorite cities to browser `localStorage` for instant navigation upon refresh.
- **Full Geolocation Tracking**: Detects local GPS coordinates instantly through safe browser geolocation hooks.
- **Full Error & Load Feedback States**: Generates warning alerts, loading animations, and soft fallback states for unstable networks.

---

## Setup & Installation Instructions

### Prerequisite Environment
Ensure you have **Node.js v18+** installed on your system.

### Steps to Run Locally

1. **Acquire API Credentials**
   - Head over to [OpenWeatherMap API](https://openweathermap.org/api) and sign up for a free current-weather subscription key.

2. **Configure Environment Variables**
   - Copy the template `.env.example` into a new file named `.env` in the root directory:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` and fill in your OpenWeatherMap key:
     ```env
     OPENWEATHER_API_KEY="your_api_key_here"
     ```
   *Note: If this key is left blank, the application will automatically fall back to the keyless Open-Meteo free API so the dashboard is immediately functional.*

3. **Install Dependencies**
   ```bash
   npm install
   ```

4. **Launch the Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser to play with the application.

5. **Production Bundle Compilation**
   To compile and run the production environment locally:
   ```bash
   npm run build
   ```
   This compiles the asset files inside `/dist` and outputs a bundled Node production file `/dist/server.cjs` using esbuild. Start it with:
   ```bash
   npm start
   ```

---

## Code Structure Explanation

```text
/
├── server.ts                 # Full-stack server proxying geocode & weather queries
├── package.json              # Builds targets, scripts, and dependency maps
├── metadata.json             # AI Studio frame permissions & capability profiles
├── index.html                # Entry wrapper template
├── src/
│   ├── main.tsx              # React mounting root
│   ├── App.tsx               # Primary dashboard orchestration & state controller
│   ├── index.css             # Tailwind v4 globals, font configurations, and scrollbars
│   ├── types.ts              # Global TypeScript strictly defined weather type structures
│   └── components/
│       ├── CitySearch.tsx    # Autocomplete searching with debouncing & suggestions
│       ├── WeatherIcon.tsx   # Condition-to-asset vector icon resolver using lucide-react
│       ├── FavoriteCities.tsx# localStore favorite location quick-access pills
│       ├── WeatherTrends.tsx # Interactive temperature outlook charts via Recharts
│       └── CurrentConditions.tsx # Main weather telemetry reading indicators
```

### Component Hierarchy Diagram

```text
       [ App.tsx ] (State Engine: activeCity, units, favorites, loading)
            │
            ├───► [ CitySearch.tsx ] (Autocomplete predictions via Geocode)
            │
            ├───► [ FavoriteCities.tsx ] (Pills mapping, localStore sync)
            │
            ├───► [ CurrentConditions.tsx ] (Visual readouts)
            │          │
            │          └───► [ WeatherIcon.tsx ] (Dynamic Lucide mapper)
            │
            ├───► [ WeatherTrends.tsx ] (Recharts Lines graph representation)
            │
            └───► [ WeatherForecast.tsx ] (5-column Daily forecast cards)
                       │
                       └───► [ WeatherIcon.tsx ] (Dynamic Lucide mapper)
```

---

## Technical Requirement Fulfillment Matrix

| Required Spec | Technical Approach & Implementation Details |
| :--- | :--- |
| **OpenWeatherMap Integration** | Implemented on Express server. Uses dynamic coordinate-based queries. If API keys are absent, falls back gracefully to Open-Meteo structures so deployment runs out-of-the-box. |
| **Current Weather Readings** | Formats barometric pressure, UV levels, Sunrise, Sunset, humidity, wind, temperature and detailed descriptions in an eye-safe dashboard. |
| **5-Day Daily Forecast**| Maps incoming 5-day parameters and groups them cleanly by date. Details max/min, rain chances, average gust speeds and matching weather icons. |
| **City Autocomplete Search** | Inputs are debounced by 400ms to preserve network request footprints, executing Geocoder lookups instantly to list countries and states. |
| **Unit Conversion (°C/°F)** | Central state maps active degrees and conversion formulas, propagating live metric updates immediately across charts, tooltips, and lists. |
| **Favorite Storage** | Saved favorites are stored with browser `localStorage`, supporting instant deletion and quick-link queries. |
| **Responsive Design** | Custom tailored using mobile-first Tailwind v4 breakpoints, with a bento dashboard that reflows elegantly for mobile portrait screens up to ultrawide desktops. |
| **Error & Loading Indicators** | Safe geolocation indicators detect GPS permission flags immediately, while standard search failures display user-facing alerting state prompts. |
| **Graphic Visualizers** | Standardized trend charts using Recharts lines to plot max/min temperature differences. |
