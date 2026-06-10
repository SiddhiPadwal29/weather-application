import React, { useState, useEffect, useRef } from "react";
import { Search, Loader2, MapPin, X } from "lucide-react";
import { CitySearchResult } from "../types";

interface CitySearchProps {
  onSelectCity: (city: CitySearchResult) => void;
  isLoadingWeather: boolean;
}

export const CitySearch: React.FC<CitySearchProps> = ({
  onSelectCity,
  isLoadingWeather
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click outside listener to close search results dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch search results when query changes
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const response = await fetch(`/api/weather/search?q=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          setResults(data);
          setShowDropdown(true);
        } else {
          setResults([]);
        }
      } catch (err) {
        console.error("Error searching cities:", err);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (city: CitySearchResult) => {
    onSelectCity(city);
    setQuery("");
    setResults([]);
    setShowDropdown(false);
  };

  const handleClear = () => {
    setQuery("");
    setResults([]);
    setShowDropdown(false);
  };

  return (
    <div ref={dropdownRef} className="relative w-full z-30">
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500 font-mono text-xs">
          {isSearching ? (
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
          ) : (
            <span>[SRC]</span>
          )}
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
          }}
          placeholder="ENTER STATION TARGET NAME (e.g. London, Tokyo, New York)..."
          className="w-full pl-16 pr-10 py-4 bg-zinc-900 focus:bg-zinc-950 border border-zinc-800 focus:border-indigo-500 outline-none text-zinc-100 placeholder-zinc-650 font-mono text-xs tracking-wider transition-all duration-300 shadow-xl shadow-black/10"
          onFocus={() => setShowDropdown(true)}
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 flex items-center pr-4 text-zinc-500 hover:text-zinc-200 transition-colors font-mono text-[10px]"
          >
            [X]
          </button>
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute w-full mt-1 bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden animate-in fade-in duration-155">
          <div className="max-h-64 overflow-y-auto divide-y divide-zinc-800/60">
            {results.map((city, index) => (
              <button
                key={`${city.lat}-${city.lon}-${index}`}
                onClick={() => handleSelect(city)}
                className="w-full px-5 py-3.5 text-left flex items-center justify-between hover:bg-zinc-800 bg-zinc-900/95 active:bg-zinc-850 transition-colors group cursor-pointer"
              >
                <div className="flex items-center space-x-3.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500 group-hover:text-indigo-400 transition-colors shrink-0" />
                  <div className="font-mono text-xs">
                    <span className="font-bold text-zinc-200 group-hover:text-white transition-colors">
                      {city.name.toUpperCase()}
                    </span>
                    {city.state && (
                      <span className="text-[10px] text-zinc-500 ml-1.5 uppercase">
                        • {city.state}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] font-mono px-2 py-0.5 bg-zinc-800 text-indigo-400 group-hover:bg-zinc-700 border border-zinc-800">
                    {city.countryCode || city.country.slice(0, 3).toUpperCase()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {showDropdown && query.trim().length >= 2 && results.length === 0 && !isSearching && (
        <div className="absolute w-full mt-1 py-4 px-5 text-center bg-zinc-950 border border-zinc-800 text-[10px] font-mono text-zinc-500 tracking-wider">
          COULD NOT RESOLVE TARGET COORDINATES. CHECK SPELLING.
        </div>
      )}
    </div>
  );
};
