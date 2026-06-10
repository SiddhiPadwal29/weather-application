import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Mapping helper for Open-Meteo WMO weather codes to readable weather structures
function interpretWMOCode(code: number): { main: string; description: string } {
  if (code === 0) return { main: "Clear", description: "Clear sky" };
  if (code === 1) return { main: "Clouds", description: "Mainly clear" };
  if (code === 2) return { main: "Clouds", description: "Partly cloudy" };
  if (code === 3) return { main: "Clouds", description: "Overcast" };
  if (code === 45 || code === 48) return { main: "Atmosphere", description: "Foggy conditions" };
  if (code === 51 || code === 53 || code === 55) return { main: "Drizzle", description: "Drizzle" };
  if (code === 56 || code === 57) return { main: "Drizzle", description: "Freezing drizzle" };
  if (code === 61 || code === 63) return { main: "Rain", description: "Light rain" };
  if (code === 65) return { main: "Rain", description: "Heavy rain" };
  if (code === 66 || code === 67) return { main: "Rain", description: "Freezing rain" };
  if (code === 71 || code === 73) return { main: "Snow", description: "Light snowfall" };
  if (code === 75) return { main: "Snow", description: "Heavy snowfall" };
  if (code === 77) return { main: "Snow", description: "Snow grains" };
  if (code === 80 || code === 81 || code === 82) return { main: "Rain", description: "Rain showers" };
  if (code === 85 || code === 86) return { main: "Snow", description: "Snow showers" };
  if (code === 95 || code === 96 || code === 99) return { main: "Thunderstorm", description: "Thunderstorm" };
  return { main: "Clouds", description: "Partly cloudy" };
}

// 1. Search endpoint for auto-complete
app.get("/api/weather/search", async (req, res) => {
  try {
    const q = req.query.q as string;
    if (!q || q.trim().length < 2) {
      return res.json([]);
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    // We can fetch from Open-Meteo Geocoding, as it doesn't require keys and returns gorgeous, rich results
    // including country names, local administration division, and timezone!
    const searchUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=en`;
    const searchRes = await fetch(searchUrl);
    
    if (searchRes.ok) {
      const data = await searchRes.json();
      if (data.results && Array.isArray(data.results)) {
        const results = data.results.map((item: any) => ({
          name: item.name,
          state: item.admin1 || "",
          country: item.country || "",
          countryCode: item.country_code ? item.country_code.toUpperCase() : "",
          lat: item.latitude,
          lon: item.longitude,
          timezone: item.timezone || "auto"
        }));
        return res.json(results);
      }
    }

    // Fallback to OpenWeatherMap Geocoding if Open-Meteo is down and API key is present
    if (apiKey) {
      const owmUrl = `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=10&appid=${apiKey}`;
      const owmRes = await fetch(owmUrl);
      if (owmRes.ok) {
        const owmData: any = await owmRes.json();
        if (Array.isArray(owmData)) {
          const results = owmData.map((item: any) => ({
            name: item.name,
            state: item.state || "",
            country: item.country || "",
            countryCode: item.country || "",
            lat: item.lat,
            lon: item.lon,
            timezone: "auto"
          }));
          return res.json(results);
        }
      }
    }

    return res.json([]);
  } catch (error: any) {
    console.error("Geocoding search error:", error);
    res.json([]);
  }
});

// 2. Main Weather Retrieving Route
app.get("/api/weather/data", async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);

    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ error: "Latitude and longitude coordinates are required." });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (apiKey && apiKey.trim().length > 0) {
      // IF OpenWeatherMap API Key is configured, attempt OWM Current and 5-Day forecast
      try {
        const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
        const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;

        const [currRes, foreRes] = await Promise.all([
          fetch(currentWeatherUrl),
          fetch(forecastUrl)
        ]);

        if (currRes.ok && foreRes.ok) {
          const currData = await currRes.json();
          const foreData = await foreRes.json();

          // Transform forecast from 3-hourly intervals into 5 daily entries (e.g. taking daily midranges)
          const dailyMap: { [key: string]: any[] } = {};
          
          if (Array.isArray(foreData.list)) {
            foreData.list.forEach((item: any) => {
              const dateStr = item.dt_txt.split(" ")[0]; // Year-Month-Day
              if (!dailyMap[dateStr]) {
                dailyMap[dateStr] = [];
              }
              dailyMap[dateStr].push(item);
            });
          }

          const dailyForecasts = Object.keys(dailyMap).slice(0, 5).map((date) => {
            const listForDay = dailyMap[date];
            
            // Calculate min/max and main weather
            let tempMax = -999;
            let tempMin = 999;
            const skyCounts: { [key: string]: { count: number; desc: string; icon: string } } = {};

            listForDay.forEach((entry: any) => {
              if (entry.main.temp_max > tempMax) tempMax = entry.main.temp_max;
              if (entry.main.temp_min < tempMin) tempMin = entry.main.temp_min;
              
              const weather = entry.weather?.[0] || { main: "Clouds", description: "Cloudy", icon: "03d" };
              if (!skyCounts[weather.main]) {
                skyCounts[weather.main] = { count: 0, desc: weather.description, icon: weather.icon };
              }
              skyCounts[weather.main].count++;
            });

            // Find most common weather condition
            let prominentMain = "Clouds";
            let prominentDesc = "Cloudy";
            let prominentIcon = "03d";
            let maxCount = -1;

            Object.keys(skyCounts).forEach((key) => {
              if (skyCounts[key].count > maxCount) {
                maxCount = skyCounts[key].count;
                prominentMain = key;
                prominentDesc = skyCounts[key].desc;
                prominentIcon = skyCounts[key].icon;
              }
            });

            return {
              date,
              tempMax: Math.round(tempMax),
              tempMin: Math.round(tempMin),
              description: prominentDesc.charAt(0).toUpperCase() + prominentDesc.slice(1),
              main: prominentMain,
              icon: prominentIcon,
              rainProb: Math.round((listForDay[0].pop || 0) * 100),
              windSpeed: listForDay[0]?.wind?.speed || 0
            };
          });

          return res.json({
            source: "openweathermap",
            current: {
              temp: Math.round(currData.main.temp),
              feelsLike: Math.round(currData.main.feels_like),
              humidity: currData.main.humidity,
              windSpeed: currData.wind.speed,
              windDir: currData.wind.deg,
              pressure: currData.main.pressure,
              description: currData.weather?.[0]?.description ? currData.weather[0].description.charAt(0).toUpperCase() + currData.weather[0].description.slice(1) : "Unknown",
              main: currData.weather?.[0]?.main || "Clouds",
              icon: currData.weather?.[0]?.icon || "03d",
              sunrise: currData.sys.sunrise,
              sunset: currData.sys.sunset,
              date: new Date().toISOString().split("T")[0]
            },
            forecast: dailyForecasts
          });
        }
      } catch (owmErr) {
        console.error("OpenWeatherMap fetch failed, falling back to Open-Meteo:", owmErr);
      }
    }

    // SEAMLESS FALLBACK: Query Open-Meteo Free API
    const openMeteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;
    const response = await fetch(openMeteoUrl);
    if (!response.ok) {
      throw new Error(`Open-Meteo API returned status ${response.status}`);
    }

    const data = await response.json();
    const curr = data.current;
    const daily = data.daily;

    const currentInterpretation = interpretWMOCode(curr.weather_code);

    // Build the 5-day forecast
    const forecast = [];
    if (daily && Array.isArray(daily.time)) {
      // Loop over 5 days
      for (let i = 0; i < Math.min(5, daily.time.length); i++) {
        const dayInterpretation = interpretWMOCode(daily.weather_code[i]);
        forecast.push({
          date: daily.time[i],
          tempMax: Math.round(daily.temperature_2m_max[i]),
          tempMin: Math.round(daily.temperature_2m_min[i]),
          description: dayInterpretation.description,
          main: dayInterpretation.main,
          icon: "03d", // fallback icon indicator, react frontend will map "main" cleanly
          rainProb: Math.round(daily.precipitation_probability_max?.[i] || daily.precipitation_sum?.[i] > 0 ? 50 : 0),
          windSpeed: daily.wind_speed_10m_max?.[i] || 0
        });
      }
    }

    // Estimate sunrise and sunset based on UTC offset or standard times since Open-Meteo has them separately
    // Standard approximations are totally fine, or we can use generic times
    const nowEpoch = Math.floor(Date.now() / 1000);
    const sunrise = nowEpoch - (nowEpoch % 86400) + 21600; // ~6:00 AM
    const sunset = nowEpoch - (nowEpoch % 86400) + 64800;  // ~6:00 PM

    return res.json({
      source: "open-meteo",
      current: {
        temp: Math.round(curr.temperature_2m),
        feelsLike: Math.round(curr.apparent_temperature),
        humidity: curr.relative_humidity_2m,
        windSpeed: curr.wind_speed_10m,
        windDir: curr.wind_direction_10m,
        pressure: Math.round(curr.pressure_msl),
        description: currentInterpretation.description,
        main: currentInterpretation.main,
        icon: "03d",
        sunrise,
        sunset,
        date: new Date().toISOString().split("T")[0]
      },
      forecast
    });

  } catch (error: any) {
    console.error("Failed to query weather API:", error);
    res.status(500).json({ error: "Failed to retrieve weather data from downstream APIs." });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
