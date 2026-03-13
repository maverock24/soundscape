/**
 * Weather Service - OpenWeatherMap API client
 */

import type { CurrentWeather, HourlyForecast, DailyForecast, WeatherCondition, Location } from '@/types';

const API_BASE = 'https://api.openweathermap.org/data/3.0/onecall';
const GEO_BASE = 'https://api.openweathermap.org/geo/1.0';

/**
 * Get API key from environment
 */
function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
  if (!key) {
    throw new Error('OpenWeatherMap API key not configured. Set EXPO_PUBLIC_OPENWEATHER_API_KEY in .env');
  }
  return key;
}

/**
 * Map OpenWeatherMap condition to internal type
 */
function mapCondition(code: number): WeatherCondition {
  if (code >= 200 && code < 300) return 'thunderstorm';
  if (code >= 300 && code < 400) return 'drizzle';
  if (code >= 500 && code < 600) return 'rain';
  if (code >= 600 && code < 700) return 'snow';
  if (code >= 700 && code < 800) return 'mist';
  if (code === 800) return 'clear';
  if (code >= 801 && code <= 804) return 'clouds';
  return 'clear';
}

interface OWMCurrent {
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  wind_deg: number;
  uvi: number;
  visibility: number;
  weather: Array<{ id: number; description: string; icon: string }>;
}

interface OWMHourly {
  dt: number;
  temp: number;
  pop: number;
  weather: Array<{ id: number; description: string; icon: string }>;
}

interface OWMDaily {
  dt: number;
  temp: { min: number; max: number };
  pop: number;
  sunrise: number;
  sunset: number;
  weather: Array<{ id: number; description: string; icon: string }>;
}

interface OWMResponse {
  current: OWMCurrent;
  hourly: OWMHourly[];
  daily: OWMDaily[];
}

/**
 * Fetch weather data for coordinates
 */
export async function fetchWeather(lat: number, lon: number): Promise<{
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}> {
  const apiKey = getApiKey();
  const url = `${API_BASE}?lat=${lat}&lon=${lon}&exclude=minutely,alerts&units=metric&appid=${apiKey}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Weather API error: ${response.status}`);
  }

  const data: OWMResponse = await response.json();

  const current: CurrentWeather = {
    temp: Math.round(data.current.temp),
    feelsLike: Math.round(data.current.feels_like),
    humidity: data.current.humidity,
    windSpeed: Math.round(data.current.wind_speed * 3.6), // m/s to km/h
    windDirection: data.current.wind_deg,
    uvIndex: Math.round(data.current.uvi),
    visibility: Math.round(data.current.visibility / 1000), // m to km
    condition: mapCondition(data.current.weather[0]?.id ?? 800),
    description: data.current.weather[0]?.description ?? 'Unknown',
    icon: data.current.weather[0]?.icon ?? '01d',
  };

  const hourly: HourlyForecast[] = data.hourly.slice(0, 24).map((h) => ({
    time: h.dt * 1000,
    temp: Math.round(h.temp),
    condition: mapCondition(h.weather[0]?.id ?? 800),
    icon: h.weather[0]?.icon ?? '01d',
    precipProbability: Math.round(h.pop * 100),
  }));

  const daily: DailyForecast[] = data.daily.slice(0, 7).map((d) => ({
    date: d.dt * 1000,
    tempMin: Math.round(d.temp.min),
    tempMax: Math.round(d.temp.max),
    condition: mapCondition(d.weather[0]?.id ?? 800),
    icon: d.weather[0]?.icon ?? '01d',
    precipProbability: Math.round(d.pop * 100),
    sunrise: d.sunrise * 1000,
    sunset: d.sunset * 1000,
  }));

  return { current, hourly, daily };
}

/**
 * Geocode location name to coordinates
 */
export async function geocodeLocation(query: string): Promise<Location[]> {
  const apiKey = getApiKey();
  const encoded = encodeURIComponent(query);
  const url = `${GEO_BASE}/direct?q=${encoded}&limit=5&appid=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Geocoding API error: ${response.status}`);
  }

  interface GeoResult {
    name: string;
    country: string;
    state?: string;
    lat: number;
    lon: number;
  }

  const data: GeoResult[] = await response.json();

  return data.map((item) => ({
    name: item.name,
    country: item.country,
    state: item.state,
    latitude: item.lat,
    longitude: item.lon,
  }));
}

/**
 * Reverse geocode coordinates to location name
 */
export async function reverseGeocode(lat: number, lon: number): Promise<Location | null> {
  const apiKey = getApiKey();
  const url = `${GEO_BASE}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Reverse geocoding API error: ${response.status}`);
  }

  interface GeoResult {
    name: string;
    country: string;
    state?: string;
    lat: number;
    lon: number;
  }

  const data: GeoResult[] = await response.json();
  const first = data[0];
  
  if (!first) return null;

  return {
    name: first.name,
    country: first.country,
    state: first.state,
    latitude: first.lat,
    longitude: first.lon,
  };
}
