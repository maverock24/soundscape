import { create } from 'zustand';
import type { WeatherState, Location, CurrentWeather, HourlyForecast, DailyForecast } from '@/types';

interface WeatherStore extends WeatherState {
  // Actions
  setLocation: (location: Location) => void;
  setWeatherData: (data: {
    current: CurrentWeather;
    hourly: HourlyForecast[];
    daily: DailyForecast[];
  }) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: WeatherState = {
  location: null,
  current: null,
  hourly: [],
  daily: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
};

export const useWeatherStore = create<WeatherStore>((set) => ({
  ...initialState,

  setLocation: (location) => set({ location }),

  setWeatherData: ({ current, hourly, daily }) =>
    set({
      current,
      hourly,
      daily,
      lastUpdated: Date.now(),
      error: null,
      isLoading: false,
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error, isLoading: false }),
  reset: () => set(initialState),
}));
