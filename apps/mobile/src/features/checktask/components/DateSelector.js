import React, { useState, useEffect, useCallback } from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  OutlinedInput,
  InputAdornment,
  CircularProgress,
  Fade,
  Box,
  Typography
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CloudOffIcon from "@mui/icons-material/CloudOff";
import dayjs from "dayjs";
import axios from 'axios';
import { Preferences } from '@capacitor/preferences';
import API_BASE_URL from '@/config/apiConfig';

const OPENWEATHER_URL = "https://httpbin.org/get";
const TIMEOUT_DURATION = 1000; // 3000 milliseconds timeout

const DateSelector = ({ selectedDate, setSelectedDate, MenuProps }) => {
  const [availableDates, setAvailableDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentDate = dayjs().format('YYYY-MM-DD');

  // Function to get offline data from Capacitor Preferences
  const getOfflineData = async () => {
    try {
      const { value } = await Preferences.get({ key: 'forecast_data' });
      if (value) {
        const forecastData = JSON.parse(value);
        const uniqueDates = [...new Set(forecastData.map(item => 
          dayjs(item.date).format('YYYY-MM-DD')
        ))]
        .filter(date => !dayjs(date).isBefore(currentDate, 'day'))
        .sort();

        return uniqueDates;
      }
    } catch (error) {
      console.error('Error reading offline data:', error);
    }
    return [];
  };

  // Function to fetch data with timeout
  const fetchWithTimeout = async (url, options = {}, timeout = TIMEOUT_DURATION) => {
    return Promise.race([
      axios.get(url, options),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), timeout)
      )
    ]);
  };

  // Fetch Weather Data
  const fetchAvailableDates = useCallback(async () => {
    setLoading(true);

    try {
      // Try to fetch with timeout
      try {
        // Check if online by fetching from OpenWeather API with timeout
        await fetchWithTimeout(OPENWEATHER_URL);
        
        // If success, fetch actual weather data with timeout
        const response = await fetchWithTimeout(`${API_BASE_URL}/api/getWeatherData`);
        const forecastData = response.data;
        
        const uniqueDates = [...new Set(forecastData.map(item => 
          dayjs(item.date).format('YYYY-MM-DD')
        ))]
        .filter(date => !dayjs(date).isBefore(currentDate, 'day'))
        .sort();
        
        setAvailableDates(uniqueDates);
        if (!uniqueDates.includes(selectedDate)) {
          setSelectedDate(uniqueDates[0] || '');
        }
        
        // Save the latest data for offline use
        await Preferences.set({
          key: "forecast_data",
          value: JSON.stringify(forecastData)
        });
        
        return; // Exit the function if online data is successfully fetched
      } catch (timeoutError) {
        console.log("Online request timed out or failed, falling back to offline data");
      }
      
      // Fall back to offline data if online request timed out or failed
      const offlineDates = await getOfflineData();
      setAvailableDates(offlineDates);
      if (!offlineDates.includes(selectedDate)) {
        setSelectedDate(offlineDates[0] || '');
      }
      
      if (offlineDates.length === 0) {
        setError('No data available - please check your connection');
      }
    } catch (error) {
      console.error("Error in fetchAvailableDates:", error);
      
      // Try offline data as last resort
      const offlineDates = await getOfflineData();
      setAvailableDates(offlineDates);
      if (!offlineDates.includes(selectedDate)) {
        setSelectedDate(offlineDates[0] || '');
      }
      
      if (offlineDates.length === 0) {
        setError('No data available - please check your connection');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedDate, setSelectedDate, currentDate]);

  useEffect(() => {
    fetchAvailableDates();
  }, [fetchAvailableDates]);

  if (loading) {
    return (
      <Grid item xs={12} sm={12}>
        <Fade in={loading} timeout={500}>
          <Box 
            sx={{ 
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center', 
              justifyContent: 'center',
              p: 2,
              backgroundColor: 'rgba(245, 247, 250, 0.7)',
              borderRadius: '10px',
              width: '100%'
            }}
          >
            <CircularProgress size={28} sx={{ mb: 1.5 }} />
            <Typography variant="body2" color="text.secondary">
              Loading available dates...
            </Typography>
          </Box>
        </Fade>
      </Grid>
    );
  }

  if (error) {
    return (
      <Grid item xs={12} sm={12}>
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            p: 2,
            backgroundColor: 'rgba(253, 237, 237, 0.8)',
            borderRadius: '10px',
            width: '100%'
          }}
        >
          <CloudOffIcon sx={{ color: '#d32f2f', mr: 1 }} />
          <Typography variant="body2" color="error">
            {error}
          </Typography>
        </Box>
      </Grid>
    );
  }

  return (
    <Grid item xs={12} sm={12} align="center">
      <FormControl fullWidth variant="outlined">
        <InputLabel id="date-select-label">Date</InputLabel>
        <Select
          labelId="date-select-label"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          label="Date"
          input={
            <OutlinedInput
              label="Date"
              startAdornment={
                <InputAdornment position="start">
                  <CalendarTodayIcon />
                </InputAdornment>
              }
            />
          }
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: '390px',
                overflowY: 'auto',
                marginTop: '0',
              },
            },
            anchorOrigin: {
              vertical: 'top',
              horizontal: 'left',
            },
            transformOrigin: {
              vertical: 'bottom',
              horizontal: 'left',
            },
            ...MenuProps,
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '10px',
            },
            '& fieldset': {
              borderRadius: '10px',
            },
            backgroundColor: '#f5f7fa',
          }}
        >
          {availableDates.map((date) => (
            <MenuItem key={date} value={date}>
              {dayjs(date).format("MMMM D, YYYY")}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>
  );
};

export default DateSelector;