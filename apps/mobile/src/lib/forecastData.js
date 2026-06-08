import { Preferences } from '@capacitor/preferences';
import dayjs from 'dayjs';
import API_BASE_URL from '@/config/apiConfig';

export const FORECAST_DATA_KEY = 'forecast_data';

const readJsonPreference = async (key, fallbackValue = []) => {
  const { value } = await Preferences.get({ key });

  if (!value) {
    return fallbackValue;
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    console.error(`Failed to parse ${key} from Preferences:`, error);
    return fallbackValue;
  }
};

const writeJsonPreference = async (key, value) => {
  await Preferences.set({
    key,
    value: JSON.stringify(value),
  });
};

export const getStoredForecastData = () => readJsonPreference(FORECAST_DATA_KEY, []);

export const cacheForecastData = (forecastData) => writeJsonPreference(FORECAST_DATA_KEY, forecastData);

export const fetchForecastData = async (searchParams = {}) => {
  const url = new URL('/api/getWeatherData', API_BASE_URL);
  const hasSearchParams = Object.values(searchParams).some((value) => (
    value !== undefined && value !== null && value !== ''
  ));

  Object.entries(searchParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Failed to fetch forecast data. HTTP status: ${response.status}`);
  }

  const forecastData = await response.json();

  if (Array.isArray(forecastData) && !hasSearchParams) {
    await cacheForecastData(forecastData);
  }

  return forecastData;
};

export const getForecastData = async (searchParams) => {
  try {
    const data = await fetchForecastData(searchParams);
    return { data, source: 'network' };
  } catch (networkError) {
    const cachedData = await getStoredForecastData();

    if (cachedData.length > 0) {
      return { data: cachedData, source: 'cache' };
    }

    throw networkError;
  }
};

export const getAvailableForecastDates = (forecastData, minDate = dayjs()) => {
  return [...new Set(
    forecastData.map((item) => dayjs(item.date).format('YYYY-MM-DD')),
  )]
    .filter((date) => !dayjs(date).isBefore(minDate, 'day'))
    .sort();
};

export const getAvailableForecastTimes = (forecastData, selectedDate) => {
  if (!selectedDate) {
    return [];
  }

  return [...new Set(
    forecastData
      .filter((item) => item.date === selectedDate)
      .map((item) => dayjs(item.time, 'HH:mm:ss').format('HH:00')),
  )].sort();
};
