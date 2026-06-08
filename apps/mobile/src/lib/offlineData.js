import { Preferences } from '@capacitor/preferences';
import API_BASE_URL from '@/config/apiConfig';

const STORAGE_KEYS = {
  COCONUT_TASKS: 'coconut_tasks',
  FORECAST_DATA: 'forecast_data',
  SCHEDULED_TASKS: 'scheduled_tasks',
  USER_ID: 'userId',
};

const fetchJson = async (path) => {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`);
  } catch {
    throw new Error(`Unable to reach API while syncing ${path}`);
  }

  if (!response.ok) {
    throw new Error(`Request failed for ${path}. HTTP status: ${response.status}`);
  }

  return response.json();
};

const setJsonPreference = (key, value) => {
  return Preferences.set({
    key,
    value: JSON.stringify(value),
  });
};

export const initStorage = async () => {
  try {
    const { value: userId } = await Preferences.get({ key: STORAGE_KEYS.USER_ID });

    if (!userId) {
      throw new Error('No user ID found');
    }

    const [coconutTasksData, forecastData, scheduledTasks] = await Promise.all([
      fetchJson('/api/coconut_tasks'),
      fetchJson('/api/getWeatherData'),
      fetchJson(`/api/getScheduledTasks?deviceId=${encodeURIComponent(userId)}`),
    ]);

    const coconutTasks = Array.isArray(coconutTasksData.coconut_tasks)
      ? coconutTasksData.coconut_tasks
      : [];

    await Promise.all([
      setJsonPreference(STORAGE_KEYS.COCONUT_TASKS, coconutTasks),
      setJsonPreference(STORAGE_KEYS.FORECAST_DATA, Array.isArray(forecastData) ? forecastData : []),
      setJsonPreference(STORAGE_KEYS.SCHEDULED_TASKS, Array.isArray(scheduledTasks) ? scheduledTasks : []),
    ]);

    return true;
  } catch (error) {
    console.warn('Offline storage sync skipped:', error.message);
    return false;
  }
};
