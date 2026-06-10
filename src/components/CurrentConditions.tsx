import React from "react";
import {
  Thermometer,
  Droplets,
  Wind,
  Gauge,
  Sunrise,
  Sunset,
  Heart,
  Compass,
  CalendarDays
} from "lucide-react";
import { CurrentWeather, CitySearchResult } from "../types";
import { WeatherIcon } from "./WeatherIcon";

interface CurrentConditionsProps {
  weather: CurrentWeather;
  city: CitySearchResult;
  isCelsius: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  source: string;
}

export const CurrentConditions: React.FC<CurrentConditionsProps> = ({
  weather,
  city,
  isCelsius,
  isFavorite,
  onToggleFavorite,
  source
}) => {
  const formatTemp = (c: number) => {
    if (isCelsius) return `${Math.round(c)}°C`;
    return `${Math.round((c * 9) / 5 + 32)}°F`;
  };

  const formatTime = (epoch: number) => {
    try {
      const date = new Date(epoch * 1000);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "--:--";
    }
  };

  const windCardinal = (degrees: number) => {
    const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    const index = Math.round(((degrees % 360) / 22.5)) % 16;
    return directions[index] || "N";
  };

  return (
    <div className="w-full bg-zinc-900/40 border border-zinc-800 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-xl animate-in fade-in zoom-in-95 duration-300">
      
      {/* City Identification, Temperature, & Icon Box */}
      <div className="flex-1 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="font-display text-3xl md:text-4xl font-black text-white tracking-tighter uppercase">
                {city.name}
              </h2>
              <button
                onClick={onToggleFavorite}
                className="p-1.5 rounded-none hover:bg-zinc-800 transition-all text-pink-500 active:scale-95 cursor-pointer border border-transparent hover:border-zinc-700"
                title={isFavorite ? "Remove from Favorites" : "Save to Favorites"}
              >
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-pink-500" : ""}`} />
              </button>
            </div>
            <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest mt-1.5">
              → {city.state ? `${city.state}, ` : ""}{city.country}
            </p>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] px-3 py-1 bg-zinc-800 border border-zinc-700 text-zinc-300">
            {source === "openweathermap" ? "OWM_ENGINE" : "METEO_ENGINE"}
          </span>
        </div>

        <div className="flex items-center gap-6 pt-2">
          <div className="bg-zinc-950 p-4 border border-zinc-800">
            <WeatherIcon condition={weather.main} size={64} />
          </div>
          <div>
            <div className="font-display text-5xl md:text-6.5xl font-black text-white tracking-tighter uppercase leading-none">
              {formatTemp(weather.temp)}
            </div>
            <div className="flex flex-col mt-2">
              <span className="text-xs uppercase font-mono tracking-wider font-bold text-zinc-400">
                // STATUS: {weather.description.toUpperCase()}
              </span>
              <span className="text-[10px] text-zinc-500 mt-1 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                <CalendarDays className="w-3.5 h-3.5" />
                SYSTEM_TIME: {weather.date}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Telemetry Details Grid */}
      <div className="flex-grow grid grid-cols-2 gap-4 max-w-xl">
        {/* Feels Like */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 flex items-center space-x-3.5">
          <div className="p-2.5 bg-zinc-900 border border-zinc-800 text-amber-500">
            <Thermometer className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">FEELS_LIKE</p>
            <p className="text-sm font-bold font-mono text-zinc-200">{formatTemp(weather.feelsLike)}</p>
          </div>
        </div>

        {/* Humidity */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 flex items-center space-x-3.5">
          <div className="p-2.5 bg-zinc-900 border border-zinc-800 text-blue-450 text-indigo-400">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">HUMIDITY</p>
            <p className="text-sm font-bold font-mono text-zinc-200">{weather.humidity}%</p>
          </div>
        </div>

        {/* Wind Speed and Direction */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 flex items-center space-x-3.5">
          <div className="p-2.5 bg-zinc-900 border border-zinc-800 text-emerald-450 text-emerald-400">
            <Wind className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">WIND_SPEED</p>
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-bold font-mono text-zinc-200">{weather.windSpeed} m/s</p>
              <Compass
                style={{ transform: `rotate(${weather.windDir}deg)` }}
                className="w-3.5 h-3.5 text-zinc-500 transition-transform duration-500"
                title={`Heading ${weather.windDir}° (${windCardinal(weather.windDir)})`}
              />
            </div>
          </div>
        </div>

        {/* Pressure */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 flex items-center space-x-3.5">
          <div className="p-2.5 bg-zinc-900 border border-zinc-800 text-purple-400">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">PRESSURE</p>
            <p className="text-sm font-bold font-mono text-zinc-200">{weather.pressure} hPa</p>
          </div>
        </div>

        {/* Sunrise */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 flex items-center space-x-3.5">
          <div className="p-2.5 bg-zinc-900 border border-zinc-800 text-yellow-500">
            <Sunrise className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">SUNRISE</p>
            <p className="text-xs font-bold font-mono text-zinc-350">{formatTime(weather.sunrise)}</p>
          </div>
        </div>

        {/* Sunset */}
        <div className="bg-zinc-950/50 p-4 border border-zinc-800 flex items-center space-x-3.5">
          <div className="p-2.5 bg-zinc-900 border border-zinc-800 text-orange-500">
            <Sunset className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">SUNSET</p>
            <p className="text-xs font-bold font-mono text-zinc-350">{formatTime(weather.sunset)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
