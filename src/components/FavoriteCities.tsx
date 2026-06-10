import React from "react";
import { Heart, Trash2, MapPin } from "lucide-react";
import { CitySearchResult } from "../types";

interface FavoriteCitiesProps {
  favorites: CitySearchResult[];
  activeCity: CitySearchResult | null;
  onSelectCity: (city: CitySearchResult) => void;
  onRemoveFavorite: (city: CitySearchResult, event: React.MouseEvent) => void;
}

export const FavoriteCities: React.FC<FavoriteCitiesProps> = ({
  favorites,
  activeCity,
  onSelectCity,
  onRemoveFavorite
}) => {
  if (favorites.length === 0) {
    return (
      <div className="bg-zinc-900/10 border border-dashed border-zinc-800 p-6 text-center">
        <Heart className="w-5 h-5 text-zinc-700 mx-auto mb-2" />
        <p className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider">
          NO SAVED STATIONS. ENGAGE THE HEART TELEMETRY KEY ON ANY COORD.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {favorites.map((city, idx) => {
          const isActive = activeCity && activeCity.lat === city.lat && activeCity.lon === city.lon;
          
          return (
            <div
              key={`${city.lat}-${city.lon}-${idx}`}
              onClick={() => onSelectCity(city)}
              className={`flex items-center space-x-3.5 px-4 py-2.5 border text-xs font-mono font-bold cursor-pointer transition-all duration-200 select-none ${
                isActive
                  ? "bg-indigo-650/15 bg-zinc-900 border-indigo-500 text-white shadow-md shadow-indigo-950/20"
                  : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-450 hover:text-zinc-200"
              }`}
            >
              <div className="flex items-center space-x-1.5">
                <span className={`text-[9px] ${isActive ? "text-indigo-400" : "text-zinc-600"}`}>
                  {isActive ? "[█]" : "[ ]"}
                </span>
                <span className="uppercase tracking-widest">{city.name}</span>
              </div>
              <span className="text-[10px] text-zinc-500">
                ({city.countryCode || city.country.slice(0, 3).toUpperCase()})
              </span>
              
              <button
                onClick={(e) => onRemoveFavorite(city, e)}
                className="p-1 text-zinc-650 hover:text-red-500 transition-colors cursor-pointer ml-1"
                title="De-authorize station"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
