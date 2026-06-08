import React, { useState, useEffect, useCallback } from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  OutlinedInput,
  InputAdornment,
  CircularProgress,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import dayjs from "dayjs";
import axios from "axios";
import { Preferences } from "@capacitor/preferences";
import API_BASE_URL from "@/config/apiConfig";

const OPENWEATHER_URL = "https://httpbin.org/get";

const DateSelector = ({ selectedDate, setSelectedDate, MenuProps }) => {
  const [availableDates, setAvailableDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentDate = dayjs().format("YYYY-MM-DD");

  // Function to get offline data from Capacitor Preferences
  const getOfflineData = async () => {
    try {
      const { value } = await Preferences.get({ key: "forecast_data" });
      if (value) {
        const forecastData = JSON.parse(value);
        const uniqueDates = [...new Set(forecastData.map((item) => {
          // Handle both ISO date-time strings and plain date strings
          return item.date.includes('T') 
            ? dayjs(item.date).format("YYYY-MM-DD")
            : item.date;
        }))]
          .filter((date) => !dayjs(date).isBefore(currentDate, "day"))
          .sort();

        return uniqueDates;
      }
    } catch (error) {
      console.error("Error reading offline data:", error);
    }
    return [];
  };

  // Fetch Available Dates
  const fetchAvailableDates = useCallback(async () => {
    setLoading(true);
    try {
      // Check online status
      await axios.get(OPENWEATHER_URL);

      // If online, fetch weather data
      const response = await axios.get(`${API_BASE_URL}/api/getWeatherData`);
      const forecastData = response.data;

      const uniqueDates = [...new Set(forecastData.map((item) => {
        // Handle both ISO date-time strings and plain date strings
        return item.date.includes('T') 
          ? dayjs(item.date).format("YYYY-MM-DD")
          : item.date;
      }))]
        .filter((date) => !dayjs(date).isBefore(currentDate, "day"))
        .sort();

      setAvailableDates(uniqueDates);
      
      // Don't auto-select a date if one is already selected, unless it's invalid
      if (selectedDate && !uniqueDates.includes(selectedDate)) {
        setSelectedDate(uniqueDates[0] || "");
      } else if (!selectedDate && uniqueDates.length > 0) {
        setSelectedDate(uniqueDates[0]);
      }
      
      
    } catch (error) {

      // Use offline data if API fails
      const offlineDates = await getOfflineData();
      if (offlineDates.length > 0) {
        setAvailableDates(offlineDates);
        
        // Don't auto-select a date if one is already selected, unless it's invalid
        if (selectedDate && !offlineDates.includes(selectedDate)) {
          setSelectedDate(offlineDates[0] || "");
        } else if (!selectedDate && offlineDates.length > 0) {
          setSelectedDate(offlineDates[0]);
        }
      } else {
        setError("No data available - please check your connection");
      }
    } finally {
      setLoading(false);
    }
  }, [selectedDate, setSelectedDate]);

  useEffect(() => {
    fetchAvailableDates();
  }, [fetchAvailableDates]);

  return (
    <Grid item xs={12} sm={12} align="center">
      <FormControl fullWidth variant="outlined">
        <InputLabel id="date-select-label">Date</InputLabel>
        <Select
          labelId="date-select-label"
          value={selectedDate || ""}
          onChange={(e) => {
            setSelectedDate(e.target.value);
          }}
          label="Date"
          input={
            <OutlinedInput
              label="Date"
              startAdornment={
                <InputAdornment position="start">
                  {loading ? <CircularProgress size={20} /> : <CalendarTodayIcon />}
                </InputAdornment>
              }
            />
          }
          MenuProps={{
            PaperProps: {
              style: { maxHeight: "390px", overflowY: "auto", marginTop: "0" },
            },
            anchorOrigin: { vertical: "top", horizontal: "left" },
            transformOrigin: { vertical: "bottom", horizontal: "left" },
            ...MenuProps,
          }}
          sx={{
            "& .MuiOutlinedInput-root": { borderRadius: "10px" },
            "& fieldset": { borderRadius: "10px" },
            backgroundColor: "#f5f7fa",
          }}
          disabled={loading || availableDates.length === 0}
        >
          {availableDates.map((date) => (
            <MenuItem key={date} value={date}>
              {dayjs(date).format("MMMM D, YYYY")}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {error && <div style={{ color: "red", marginTop: "8px" }}>{error}</div>}
    </Grid>
  );
};

export default DateSelector;