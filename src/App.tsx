import React, { useState, useEffect } from "react";
import {
  CloudSun,
  Loader2,
  Navigation,
  CloudLightning,
  AlertCircle,
  HelpCircle,
  Github,
  Award
} from "lucide-react";
import { CitySearchResult, WeatherData } from "./types";
import { CitySearch } from "./components/CitySearch";
import { CurrentConditions } from "./components/CurrentConditions";
import { WeatherForecast } from "./components/WeatherForecast";
import { FavoriteCities } from "./components/FavoriteCities";
import { WeatherTrends } from "./components/WeatherTrends";

// 4 High-quality fallback/default cities for new users
const DEFAULT_CITIES: CitySearchResult[] = [
  {
    name: "London",
    state: "England",
    country: "United Kingdom",
    countryCode: "GB",
    lat: 51.5074,
    lon: -0.1278,
    timezone: "Europe/London"
  },
  {
    name: "Tokyo",
    state: "Tokyo Prefecture",
    country: "Japan",
    countryCode: "JP",
    lat: 35.6895,
    lon: 139.6917,
    timezone: "Asia/Tokyo"
  },
  {
    name: "New York",
    state: "New York",
    country: "United States",
    countryCode: "US",
    lat: 40.7128,
    lon: -74.0060,
    timezone: "America/New_York"
  },
  {
    name: "Mumbai",
    state: "Maharashtra",
    country: "India",
    countryCode: "IN",
    lat: 19.0760,
    lon: 72.8777,
    timezone: "Asia/Kolkata"
  }
];

export default function App() {
  // Unit conversion state (Celsius vs Fahrenheit)
  const [isCelsius, setIsCelsius] = useState<boolean>(() => {
    const saved = localStorage.getItem("weather-is-celsius");
    return saved !== null ? saved === "true" : true;
  });

  // Saved Favorite Cities state
  const [favorites, setFavorites] = useState<CitySearchResult[]>(() => {
    const saved = localStorage.getItem("weather-favourites");
    return saved ? JSON.parse(saved) : DEFAULT_CITIES;
  });

  // Current Active City
  const [activeCity, setActiveCity] = useState<CitySearchResult>(() => {
    const saved = localStorage.getItem("weather-active-city");
    return saved ? JSON.parse(saved) : DEFAULT_CITIES[0];
  });

  // Weather data, loading, and error states
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Sync isCelsius state to localStorage
  useEffect(() => {
    localStorage.setItem("weather-is-celsius", String(isCelsius));
  }, [isCelsius]);

  // Sync favorites state to localStorage
  useEffect(() => {
    localStorage.setItem("weather-favourites", JSON.stringify(favorites));
  }, [favorites]);

  // Sync activeCity to localStorage
  useEffect(() => {
    localStorage.setItem("weather-active-city", JSON.stringify(activeCity));
  }, [activeCity]);

  // Fetch weather data from Express backend proxy
  const fetchWeather = async (city: CitySearchResult) => {
    setIsLoading(true);
    setError(null);
    try {
      const url = `/api/weather/data?lat=${city.lat}&lon=${city.lon}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Could not retrieve weather server data. Please try again later.");
      }
      const data = await response.json();
      setWeatherData(data);
    } catch (err: any) {
      console.error("Error fetching weather:", err);
      setError(err.message || "Failed to load weather conditions. Check API endpoints.");
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch on mount or when active city changes
  useEffect(() => {
    fetchWeather(activeCity);
  }, [activeCity]);

  const handleSelectCity = (city: CitySearchResult) => {
    setActiveCity(city);
  };

  // Toggle Favorite Action
  const handleToggleFavorite = () => {
    const exists = favorites.some((f) => f.lat === activeCity.lat && f.lon === activeCity.lon);
    if (exists) {
      setFavorites(favorites.filter((f) => !(f.lat === activeCity.lat && f.lon === activeCity.lon)));
    } else {
      setFavorites([...favorites, activeCity]);
    }
  };

  const handleRemoveFavorite = (cityToRemove: CitySearchResult, event: React.MouseEvent) => {
    event.stopPropagation(); // prevent clicking background row
    setFavorites(favorites.filter((f) => !(f.lat === cityToRemove.lat && f.lon === cityToRemove.lon)));
  };

  // Geo-location request action
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser software.");
      return;
    }
    
    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Attempt reverse search for coordinates, or default name
          const searchUrl = `/api/weather/search?q=${latitude},${longitude}`;
          
          // Fallback reverse-geolocator metadata structure
          const locatedCity: CitySearchResult = {
            name: `Your Location`,
            state: "Active Device Coordinates",
            country: "Local Horizon",
            countryCode: "GPS",
            lat: latitude,
            lon: longitude,
            timezone: "auto"
          };
          
          setActiveCity(locatedCity);
        } catch (err) {
          console.error("Reverse lookup error:", err);
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        console.error("Geo error:", err);
        if (err.code === 1) {
          setError("Location permission denied. Please enable location accesses.");
        } else {
          setError("Failed to fetch GPS location parameters. Try search autocomplete.");
        }
      },
      { timeout: 8000 }
    );
  };

  const isFavorite = favorites.some((f) => f.lat === activeCity.lat && f.lon === activeCity.lon);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col p-4 sm:p-8 md:p-12 overflow-x-hidden border-4 sm:border-8 border-zinc-900">
      
      {/* Massive Bold Typography Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 pb-8 border-b border-zinc-800 gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] md:text-xs font-bold tracking-[0.4em] uppercase text-indigo-505 text-indigo-400 mb-3 underline underline-offset-8">
            Weather telemetry & analysis portal
          </span>
          <h1 className="text-[48px] sm:text-[72px] md:text-[96px] leading-[0.85] font-black tracking-tighter uppercase select-none">
            Sky<span className="text-zinc-650 text-zinc-600 italic">Gauge</span><br />
            Forecast <span className="text-indigo-500">Hub</span>
          </h1>
        </div>
        <div className="flex flex-col items-start md:items-end w-full md:w-auto gap-4">
          <div className="text-left md:text-right flex flex-col items-start md:items-end">
            <div className="text-[36px] md:text-[54px] font-thin leading-none mb-1 tracking-tighter text-zinc-400">
              WEEK <span className="font-bold text-zinc-100">04</span>
            </div>
            <div className="px-3.5 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase tracking-widest leading-none">
              Client Proxy Engaged
            </div>
          </div>

          {/* Unit Conversion Button & Project Metadata */}
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={() => setIsCelsius(true)}
              className={`flex-1 md:flex-none px-4 py-2 border font-mono text-[11px] uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer ${
                isCelsius
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/40"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              [ Celsius - °C ]
            </button>
            <button
              onClick={() => setIsCelsius(false)}
              className={`flex-1 md:flex-none px-4 py-2 border font-mono text-[11px] uppercase tracking-wider font-bold transition-all duration-200 cursor-pointer ${
                !isCelsius
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/40"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              [ Fahrenheit - °F ]
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow space-y-10">
        
        {/* Search and Action Bar */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 w-full">
            <CitySearch onSelectCity={handleSelectCity} isLoadingWeather={isLoading} />
          </div>
          
          <button
            onClick={handleLocateMe}
            disabled={isLocating}
            className="md:col-span-4 w-full py-3.5 bg-zinc-900 hover:bg-zinc-850 active:bg-zinc-950 disabled:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 disabled:border-zinc-850 text-zinc-200 disabled:text-zinc-650 font-mono text-xs uppercase tracking-widest flex items-center justify-center space-x-2.5 transition-all duration-300 cursor-pointer active:scale-98"
          >
            {isLocating ? (
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            ) : (
              <Navigation className="w-4 h-4 text-emerald-400 fill-current" />
            )}
            <span>{isLocating ? "[ Locating Dev App... ]" : "[ Acquire GPS Position ]"}</span>
          </button>
        </section>

        {/* Global Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-2.5xl flex items-start space-x-3 text-red-400 animate-in fade-in slide-in-from-top-1">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm leading-tight text-red-300">Weather API Notice</p>
              <p className="text-xs text-red-400/90 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Weather Dashboards Layout */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 className="w-12 h-12 text-sky-400 animate-spin" />
            <p className="text-sm font-medium text-slate-400 font-mono tracking-wider animate-pulse">
              SYNCING WITH METRIC STATION...
            </p>
          </div>
        ) : weatherData ? (
          <div className="space-y-12 animate-in fade-in duration-500">
            {/* Sector 01: Favorites */}
            <div className="border-t border-zinc-800/80 pt-6">
              <h2 className="text-xs font-bold tracking-[0.25em] uppercase text-zinc-500 mb-6 font-mono">01. Favorite Stations</h2>
              <FavoriteCities
                favorites={favorites}
                activeCity={activeCity}
                onSelectCity={handleSelectCity}
                onRemoveFavorite={handleRemoveFavorite}
              />
            </div>

            {/* Sector 02: Current weather conditions */}
            <div className="border-t border-zinc-800/80 pt-6">
              <h2 className="text-xs font-bold tracking-[0.25em] uppercase text-zinc-500 mb-6 font-mono">02. Live Telemetry Readings</h2>
              <CurrentConditions
                weather={weatherData.current}
                city={activeCity}
                isCelsius={isCelsius}
                isFavorite={isFavorite}
                onToggleFavorite={handleToggleFavorite}
                source={weatherData.source}
              />
            </div>

            {/* Sector 03: Chart Outlooks */}
            <div className="border-t border-zinc-800/80 pt-6">
              <h2 className="text-xs font-bold tracking-[0.25em] uppercase text-zinc-500 mb-6 font-mono">03. Temperature Distribution Outlook</h2>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-12">
                  <WeatherTrends forecast={weatherData.forecast} isCelsius={isCelsius} />
                </div>
              </div>
            </div>

            {/* Sector 04: Forecast block */}
            <div className="border-t border-zinc-800/80 pt-6">
              <h2 className="text-xs font-bold tracking-[0.25em] uppercase text-zinc-500 mb-6 font-mono">04. 5-Day Multi-Variable forecast</h2>
              <WeatherForecast forecast={weatherData.forecast} isCelsius={isCelsius} />
            </div>

            {/* Decorative Brutalist footer matching the design template */}
            <footer className="mt-16 pt-8 border-t border-zinc-900 flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-zinc-600 gap-4">
              <div className="tracking-widest uppercase text-center sm:text-left">
                Live Data Frame: <span className="text-zinc-400 italic">Synchronized</span>
              </div>
              <div className="flex gap-6 tracking-widest text-[9px]">
                <span className="text-zinc-500">[ METEO ACTIVE ]</span>
                <span className="text-zinc-500">[ GEODB COMMITTED ]</span>
                <span className="text-emerald-500 font-bold">[ PAYLOAD ONLINE ]</span>
              </div>
              <div className="tracking-widest">© 2026 SKYGAUGE TELEMETRY LABS</div>
            </footer>
          </div>
        ) : (
          <div className="bg-zinc-900/35 border border-zinc-800 p-16 text-center text-zinc-500">
            <CloudLightning className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <h3 className="font-mono text-xs uppercase tracking-widest text-zinc-300">Awaiting Payload Link</h3>
            <p className="text-[11px] text-zinc-500 mt-2 max-w-sm mx-auto font-sans">
              Provide search coordinate targets or activate system geolocators to stream active meteorological structures.
            </p>
          </div>
        )}

      </main>
    </div>
  );
}
