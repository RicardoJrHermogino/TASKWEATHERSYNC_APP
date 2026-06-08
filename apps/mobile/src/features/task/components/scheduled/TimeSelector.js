import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Select, MenuItem, Grid, InputLabel, FormControl, OutlinedInput, InputAdornment, CircularProgress } from '@mui/material';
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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOffline, setIsOffline] = useState(false);

  // Define all possible time intervals
  const timeIntervals = useMemo(() => [
    '03:00', '06:00', '09:00', 
    '12:00', '15:00', '18:00', 
  ], []);

  const currentDateTime = dayjs();
  const currentDate = currentDateTime.format('YYYY-MM-DD');

  // Function to check internet connection
  const checkConnection = async () => {
    try {
      await axios.get(OPENWEATHER_URL);
      return true;
    } catch {
      return false;
    }
  };

  // Fetch offline data from Capacitor Preferences
  const getOfflineData = async () => {
    try {
      const { value } = await Preferences.get({ key: 'forecast_data' });
      if (value) {
        const forecastData = JSON.parse(value);
        return forecastData
          .filter(item => dayjs(item.date).format('YYYY-MM-DD') === selectedDate)
          .map(item => dayjs(item.time, 'HH:mm:ss').format('HH:00'));
      }
    } catch (error) {
      console.error("Error reading offline time data:", error);
    }
    return [];
  };

  // Fetch available time intervals
  const fetchAvailableTimeIntervals = useCallback(async () => {
    if (!selectedDate) return;
    
    setLoading(true);
    try {
      const isOnline = await checkConnection();
      setIsOffline(!isOnline);

      if (!isOnline) {
        throw new Error('Offline mode');
      }

      const response = await axios.get(`${API_BASE_URL}/api/getWeatherData?date=${selectedDate}`);
      const forecastData = response.data;

      // Extract all available times for the selected date
      const timesForSelectedDate = forecastData
        .filter(item => dayjs(item.date).format('YYYY-MM-DD') === selectedDate)
        .map(item => {
          // Handle both HH:mm:ss and HH:mm formats
          const timeString = item.time;
          return timeString.includes(':') 
            ? dayjs(timeString, 'HH:mm:ss').format('HH:00')
            : `${timeString}:00`;
        });

      // Get unique times
      const uniqueTimes = [...new Set(timesForSelectedDate)];
      setAvailableTimes(uniqueTimes);
      setError(null);
      
      // Only auto-select if the current time is invalid or not set
      if (selectedTime && !uniqueTimes.includes(selectedTime)) {
        // Auto-select first available time if current is invalid
        setSelectedTime(uniqueTimes.length > 0 ? uniqueTimes[0] : '');
      } else if (!selectedTime && uniqueTimes.length > 0) {
        // Auto-select first time if none selected
        setSelectedTime(uniqueTimes[0]);
      }
      
    } catch (error) {

      const offlineTimes = await getOfflineData();
      if (offlineTimes.length > 0) {
        setAvailableTimes(offlineTimes);
        
        // Check if current selected time is valid in offline data
        if (selectedTime && !offlineTimes.includes(selectedTime)) {
          // Auto-select first available time if current is invalid
          setSelectedTime(offlineTimes.length > 0 ? offlineTimes[0] : '');
        } else if (!selectedTime && offlineTimes.length > 0) {
          // Auto-select first time if none selected
          setSelectedTime(offlineTimes[0]);
        }
      } else {
        setError("No time data available - please check your connection");
      }
    } finally {
      setLoading(false);
    }
  }, [selectedDate, selectedTime, setSelectedTime]);

  // Update available times when date changes
  useEffect(() => {
    if (!selectedDate) {
      setAvailableTimes([]);
      return;
    }
    fetchAvailableTimeIntervals();
  }, [selectedDate, fetchAvailableTimeIntervals]);

  // Filter time intervals based on availability and current time
  const availableTimeIntervals = useMemo(() => {
    return timeIntervals.map((time) => {
      const fullTime = dayjs(`${selectedDate} ${time}`, 'YYYY-MM-DD HH:mm');
      const isPastTime = selectedDate === currentDate && fullTime.isBefore(currentDateTime);
      const isUnavailable = !availableTimes.includes(time);

      return {
        time,
        isDisabled: isPastTime || isUnavailable,
      };
    });
  }, [timeIntervals, selectedDate, currentDate, currentDateTime, availableTimes]);

  // Handle time selection
  const handleTimeChange = useCallback(
    (e) => {
      const newTime = e.target.value;
      setSelectedTime(newTime);
      setHasInteractedWithTime?.(true);
    },
    [setSelectedTime, setHasInteractedWithTime]
  );

  // Convert time format to AM/PM
  const convertToAMPM = (time) => dayjs(time, 'HH:mm').format('hh:mm A');

  return (
    <Grid item xs={12} sm={12} align="center">
      <FormControl fullWidth variant="outlined">
        <InputLabel id="time-select-label">Time</InputLabel>
        <Select
          labelId="time-select-label"
          value={selectedTime || ""}
          onChange={handleTimeChange}
          label="Time"
          input={
            <OutlinedInput
              label="Time"
              startAdornment={
                <InputAdornment position="start">
                  {loading ? <CircularProgress size={20} /> : <AccessTimeIcon />}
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
          disabled={loading || !selectedDate || availableTimeIntervals.length === 0}
        >
          {availableTimeIntervals.map(({ time, isDisabled }) => (
            <MenuItem key={time} value={time} disabled={isDisabled}>
              {convertToAMPM(time)}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {error && <div style={{ color: isOffline ? "orange" : "red", marginTop: "8px" }}>{error}</div>}
    </Grid>
  );
};

export default TimeSelector;