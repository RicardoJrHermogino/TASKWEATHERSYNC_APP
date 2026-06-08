import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import API_BASE_URL from '@/config/apiConfig';
import { useOnlineStatus } from './useOnlineStatus';

const PollingContext = createContext();
const FETCH_LIMIT = 5;
const FETCH_WINDOW_MS = 60000;
const POLLING_INTERVAL_MS = 300000;

export const usePolling = () => {
  return useContext(PollingContext);
};

export const PollingProvider = ({ children }) => {
  const [fetchData, setFetchData] = useState({
    count: 0,
    firstFetchTime: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);
  const isOnline = useOnlineStatus();

  const clearWeatherError = useCallback(() => {
    setWeatherError(null);
  }, []);

  const showFetchLimitToast = useCallback(() => {
    toast.error('This is the most up-to-date data. Please try again later.', {
      duration: 4000,
      style: {
        borderRadius: "30px",
        fontSize: "16px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
      },
    });
  }, []);
  
  // Load persisted data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFetchData = localStorage.getItem('weatherFetchData');
      
      if (savedFetchData) {
        try {
          const parsedData = JSON.parse(savedFetchData);
          const now = Date.now();
          if (parsedData.firstFetchTime && now - parsedData.firstFetchTime <= FETCH_WINDOW_MS) {
            setFetchData(parsedData);
          } else {
            setFetchData({ count: 0, firstFetchTime: null });
            localStorage.removeItem('weatherFetchData');
          }
        } catch (error) {
          console.error('Error parsing fetch data:', error);
        }
      }
    } 
  }, []);

  // Memoized fetch weather data function
  const fetchWeatherData = useCallback(async () => {
    if (!isOnline) {
      return;
    }

    const now = Date.now();

    const nextFetchData = !fetchData.firstFetchTime || now - fetchData.firstFetchTime > FETCH_WINDOW_MS
      ? { count: 0, firstFetchTime: now }
      : fetchData;

    if (nextFetchData.count >= FETCH_LIMIT) {
      showFetchLimitToast();
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/fetchWeatherData`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        credentials: 'omit',
        mode: 'cors',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      await response.json();

      const updatedFetchData = {
        count: nextFetchData.count + 1,
        firstFetchTime: nextFetchData.firstFetchTime,
      };

      setFetchData(updatedFetchData);

      if (typeof window !== 'undefined') {
        localStorage.setItem('weatherFetchData', JSON.stringify(updatedFetchData));
      }
    } catch (error) {
      if (error.message !== 'Failed to fetch' && error.name !== 'AbortError') {
        setWeatherError(error);
      }
    } finally {
      setIsLoading(false);
    }
  }, [fetchData, isOnline, showFetchLimitToast]);

  // Set up polling
  useEffect(() => {
    // Only set up polling if online
    if (isOnline) {
      // Initial fetch
      fetchWeatherData();

      const intervalId = setInterval(fetchWeatherData, POLLING_INTERVAL_MS);
      
      // Cleanup interval on unmount or when offline
      return () => clearInterval(intervalId);
    }
  }, [fetchWeatherData, isOnline]);

  return (
    <PollingContext.Provider value={{ 
      fetchWeatherData, 
      isLoading, 
      isOffline: !isOnline,
      weatherError,
      clearWeatherError
    }}>
      {children}
    </PollingContext.Provider>
  );
};

export default PollingProvider;
