import React from "react";
import { DailyForecast } from "../types";
import { WeatherIcon } from "./WeatherIcon";
import { Droplet, Wind } from "lucide-react";

interface WeatherForecastProps {
  forecast: DailyForecast[];
  isCelsius: boolean;
}

export const WeatherForecast: React.FC<WeatherForecastProps> = ({
  forecast,
  isCelsius
}) => {
  const formatTemp = (c: number) => {
    if (isCelsius) return `${Math.round(c)}°`;
    return `${Math.round((c * 9) / 5 + 32)}°`;
  };

  const formatDayName = (dateStr: string) => {
    try {
      const date = new Date(dateStr + "T00:00:00"); // Avoid timezone shifts
      const today = new Date().toISOString().split("T")[0];
      if (dateStr === today) return "Today";
      
      return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 mb-6 flex items-center justify-between">
        <span>[ TEMPORAL_FORECAST_ARRAY_NODE ]</span>
        <span>[ CYCLE_CYCLE: 5_DAY_INTERVAL ]</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {forecast.map((day, idx) => {
          return (
            <div
              key={day.date + "-" + idx}
              className="bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-all duration-300 p-5 flex flex-col justify-between text-center gap-4 group"
            >
              {/* Day details */}
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-zinc-200 group-hover:text-white transition-colors">
                  {formatDayName(day.date).toUpperCase()}
                </p>
                <p className="text-[9px] font-mono text-zinc-550 text-zinc-500 mt-1">
                  {day.date}
                </p>
              </div>

              {/* Icon & condition description */}
              <div className="my-2 flex flex-col items-center">
                <div className="p-3 bg-zinc-950 border border-zinc-800">
                  <WeatherIcon condition={day.main} size={36} />
                </div>
                <p className="text-[10px] uppercase font-mono tracking-wider text-zinc-400 mt-3 line-clamp-1 truncate px-1" title={day.description}>
                  {day.description.toUpperCase()}
                </p>
              </div>

              {/* Temperature block */}
              <div className="space-y-3 mt-1">
                <div className="flex items-center justify-center space-x-1.5 font-mono text-xs">
                  <span className="text-lg font-black text-rose-500">
                    {formatTemp(day.tempMax)}
                  </span>
                  <span className="text-zinc-650 text-zinc-500">/</span>
                  <span className="text-sm font-bold text-indigo-400">
                    {formatTemp(day.tempMin)}
                  </span>
                </div>

                {/* Auxiliary forecasts: Rain & Wind */}
                <div className="flex items-center justify-center gap-3.5 border-t border-zinc-800/80 pt-2.5 text-[9px] text-zinc-550 text-zinc-500 font-mono">
                  {day.rainProb > 0 ? (
                    <span className="flex items-center gap-0.5 text-indigo-400" title="Rain probability">
                      {day.rainProb}%
                    </span>
                  ) : (
                    <span className="flex items-center gap-0.5 text-zinc-600" title="No precipitation expected">
                      0%
                    </span>
                  )}
                  {day.windSpeed > 0 && (
                    <span className="flex items-center gap-0.5 text-zinc-400" title="Wind speed">
                      {Math.round(day.windSpeed)}M/S
                    </span>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
