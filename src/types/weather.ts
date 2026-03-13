// Weather type definitions for Soundscape

export type WeatherCondition = 
  | 'clear'
  | 'clouds'
  | 'rain'
  | 'drizzle'
  | 'thunderstorm'
  | 'snow'
  | 'mist';

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  uvIndex: number;
  visibility: number;
  condition: WeatherCondition;
  description: string;
  icon: string;
}

export interface DailyForecast {
  date: number;
  tempMin: number;
  tempMax: number;
  condition: WeatherCondition;
  icon: string;
  precipProbability: number;
  sunrise: number;
  sunset: number;
}

export interface HourlyForecast {
  time: number;
  temp: number;
  condition: WeatherCondition;
  icon: string;
  precipProbability: number;
}

export interface Location {
  name: string;
  country: string;
  state?: string;
  latitude: number;
  longitude: number;
}

export interface WeatherState {
  location: Location | null;
  current: CurrentWeather | null;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: number | null;
}
