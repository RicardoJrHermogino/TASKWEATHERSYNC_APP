import React, { useState, useEffect, useCallback } from "react";
import { FormControl, InputLabel, Select, MenuItem, Grid, OutlinedInput, InputAdornment, CircularProgress } from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import dayjs from "dayjs";
import { getAvailableForecastDates, getForecastData } from "@/lib/forecastData";

const DatePicker = ({ selectedDate, setSelectedDate, MenuProps }) => {
  const [availableDates, setAvailableDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAvailableDates = useCallback(async () => {
    setLoading(true);

    try {
      const { data: forecastData } = await getForecastData();
      const uniqueDates = getAvailableForecastDates(forecastData, dayjs());

      setAvailableDates(uniqueDates);
      if (!uniqueDates.includes(selectedDate)) {
        setSelectedDate(uniqueDates[0] || "");
      }
      setError(null);
    } catch (error) {
      console.error("Error loading available forecast dates:", error);
      setAvailableDates([]);
      setError("No data available - please check your connection");
    } finally {
      setLoading(false);
    }
  }, [selectedDate, setSelectedDate]);

  useEffect(() => {
    fetchAvailableDates();
  }, [fetchAvailableDates]);

  if (loading) return <Grid item xs={12} sm={12} align="center">
      <CircularProgress size={24} />
    </Grid>
  ;

  if (error) return <div style={{ color: "red" }}>{error}</div>;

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
              style: { maxHeight: "390px", overflowY: "auto", marginTop: "0" },
            },
            anchorOrigin: { vertical: "top", horizontal: "left" },
            transformOrigin: { vertical: "bottom", horizontal: "left" },
            ...MenuProps,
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

export default DatePicker;
