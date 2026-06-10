export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDir: number;
  pressure: number;
  description: string;
  main: string;
  icon: string;
  sunrise: number;
  sunset: number;
  date: string;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  description: string;
  main: string;
  icon: string;
  rainProb: number;
  windSpeed: number;
}

export interface WeatherData {
  source: string;
  current: CurrentWeather;
  forecast: DailyForecast[];
}

export interface CitySearchResult {
  name: string;
  state: string;
  country: string;
  countryCode: string;
  lat: number;
  lon: number;
  timezone: string;
}
