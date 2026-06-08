import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Select, MenuItem, Grid, InputLabel, FormControl, OutlinedInput, InputAdornment, CircularProgress,Fade,
  Box,
  Typography } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import dayjs from 'dayjs';
import axios from 'axios';
import { Preferences } from '@capacitor/preferences';
import API_BASE_URL from '@/config/apiConfig';

const OPENWEATHER_URL = "https://httpbin.org/get";

const TimeSelector = ({
  selectedTime,
  setSelectedTime,
  selectedDate,
  MenuProps,
  setHasInteractedWithTime,
}) => {
  const [availableTimes, setAvailableTimes] = useState([]);
  const [lastAvailableDate, setLastAvailableDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const timeIntervals = useMemo(() => [
    '03:00', '06:00', '09:00', 
    '12:00', '15:00', '18:00', 
  ], []);

  const currentDateTime = dayjs();
  const currentDate = currentDateTime.format('YYYY-MM-DD');

  // Function to get offline data from Capacitor Preferences
  const getOfflineData = async () => {
    try {
      const { value } = await Preferences.get({ key: 'forecast_data' });
      if (value) {
        const forecastData = JSON.parse(value);
        const lastDate = forecastData[forecastData.length - 1]?.date;
        setLastAvailableDate(lastDate);

        const timesForDate = forecastData
          .filter((item) => item.date === selectedDate)
          .map((item) => dayjs(item.time, 'HH:mm:ss').format('HH:00'));

        return timesForDate;
      }
    } catch (error) {
      console.error("Error reading offline time data:", error);
    }
    return [];
  };

  // Fetch weather data and determine available times
  const fetchAvailableTimeIntervals = useCallback(async () => {
    setLoading(true);
    try {
      // Set the timeout for 3 seconds
      const timeout = new Promise((_, reject) => setTimeout(() => reject('timeout'), 3000));
  
      // Fetch weather data and race it against the timeout
      const response = await Promise.race([
        axios.get(OPENWEATHER_URL), // Check if online by fetching from OpenWeather API
        timeout // Timeout after 3 seconds
      ]);
  
      // If we get a response from the API, proceed with fetching the forecast data
      if (response !== 'timeout') {
        const forecastResponse = await axios.get(`${API_BASE_URL}/api/getWeatherData`);
        const forecastData = forecastResponse.data;
  
        const lastDate = forecastData[forecastData.length - 1]?.date;
        setLastAvailableDate(lastDate);
  
        const timesForDate = forecastData
          .filter((item) => item.date === selectedDate)
          .map((item) => dayjs(item.time, 'HH:mm:ss').format('HH:00'));
  
        setAvailableTimes(timesForDate);
        setError(null);
      } else {
        throw new Error('timeout');
      }
    } catch (error) {
      // If timeout or error occurs, use offline data
      const offlineTimes = await getOfflineData();
      setAvailableTimes(offlineTimes);
  
      if (offlineTimes.length === 0) {
        setError("No time data available - please check your connection");
      } else {
        setError("Operating in offline mode");
      }
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);
  

  // Load available times when selectedDate changes
  useEffect(() => {
    fetchAvailableTimeIntervals();
  }, [fetchAvailableTimeIntervals]);

  // Memoize available time intervals
  const availableTimeIntervals = useMemo(() => {
    return timeIntervals.map((time) => {
      const fullTime = dayjs(`${selectedDate} ${time}`, 'YYYY-MM-DD HH:mm');
      const isPastTime = selectedDate === currentDate && fullTime.isBefore(currentDateTime);
      const isUnavailableForLastDate =
        selectedDate === lastAvailableDate && !availableTimes.includes(time);

      return {
        time,
        isDisabled: isPastTime || isUnavailableForLastDate,
      };
    });
  }, [timeIntervals, selectedDate, currentDate, currentDateTime, lastAvailableDate, availableTimes]);

  // Reset the selected time if it becomes invalid
  useEffect(() => {
    const selectedTimeData = availableTimeIntervals.find((item) => item.time === selectedTime);
    if (selectedTimeData && selectedTimeData.isDisabled) {
      setSelectedTime('');
      setHasInteractedWithTime(false);
    }
  }, [selectedDate, availableTimeIntervals, selectedTime, setSelectedTime, setHasInteractedWithTime]);

  // Handle change of selected time
  const handleTimeChange = useCallback(
    (e) => {
      const newTime = e.target.value;
      const selectedTimeData = availableTimeIntervals.find((item) => item.time === newTime);

      if (selectedTimeData && !selectedTimeData.isDisabled) {
        setSelectedTime(newTime);
        setHasInteractedWithTime(true);
      }
    },
    [availableTimeIntervals, setSelectedTime, setHasInteractedWithTime],
  );

  const convertToAMPM = (time) => dayjs(time, 'HH:mm').format('hh:mm A');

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
              Loading available times...
            </Typography>
          </Box>
        </Fade>
      </Grid>
    );
  }

  if (error && !availableTimes.length) 
    return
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
    <Typography variant="body2" color="error">
      {error}
    </Typography>
  </Box>
</Grid>

 
  
  return (
    <Grid item xs={12} sm={12} align="center">
      <FormControl fullWidth variant="outlined">
        <InputLabel id="time-select-label">Time</InputLabel>
        <Select
          labelId="time-select-label"
          value={selectedTime}
          onChange={handleTimeChange}
          label="Time"
          input={
            <OutlinedInput
              label="Time"
              startAdornment={
                <InputAdornment position="start">
                  <AccessTimeIcon />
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
          {availableTimeIntervals.map(({ time, isDisabled }) => (
            <MenuItem key={time} value={time} disabled={isDisabled}>
              {convertToAMPM(time)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>
  );
};

export default TimeSelector;