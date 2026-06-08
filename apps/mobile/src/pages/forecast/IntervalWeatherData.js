import React, { useState, useEffect } from 'react';
import { 
  Grid, 
  Typography, 
  Paper, 
  Container, 
  IconButton,
  Alert,
  CircularProgress
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Image from 'next/image';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { getWeatherIcon } from '@/features/weather/components/WeatherIcon';
import { mapWeatherCondition } from '@/features/weather/components/WeatherCondition';
import API_BASE_URL from '@/config/apiConfig';
import axios from 'axios';
import { Preferences } from '@capacitor/preferences';

const OPENWEATHER_URL = "https://httpbin.org/get";

export default function HourlyForecastDetails() {
  const router = useRouter();
  const { location, date } = router.query;
  const [hourlyData, setHourlyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOffline, setIsOffline] = useState(false);

  // Function to get offline data from Capacitor Preferences
  const getOfflineHourlyData = async (location, date) => {
    try {
      const { value } = await Preferences.get({ key: 'forecast_data' });
      if (value) {
        const forecastData = JSON.parse(value);
        
        // Filter data for specific location and date
        const filteredData = forecastData.filter(item => 
          item.location === location && 
          dayjs(item.date).format('YYYY-MM-DD') === date
        );
        
        // Sort by time
        const sortedData = filteredData.sort((a, b) => {
          const timeA = dayjs(`${date} ${a.time}`).valueOf();
          const timeB = dayjs(`${date} ${b.time}`).valueOf();
          return timeA - timeB;
        });
        
        return sortedData;
      }
    } catch (error) {
      console.error("Error reading offline hourly data:", error);
    }
    return [];
  };

  useEffect(() => {
    if (location && date) {
      const fetchHourlyData = async () => {
        setLoading(true);
        setError(null);
        
        try {
          // Check if online by making a lightweight request
          await axios.get(OPENWEATHER_URL);
          
          // If online, fetch from API
          const response = await fetch(`${API_BASE_URL}/api/getHourlyWeatherData?location=${location}&date=${date}`);
          
          if (!response.ok) {
            throw new Error(`API returned status ${response.status}`);
          }
          
          const data = await response.json();
          setHourlyData(data);
          setIsOffline(false);
          
        } catch (error) {
          setIsOffline(true);
          
          // Get offline data
          const offlineData = await getOfflineHourlyData(location, date);
          
          if (offlineData.length > 0) {
            setHourlyData(offlineData);
            setError("Using offline data");
          } else {
            setError("No hourly forecast data available for this location and date");
          }
        } finally {
          setLoading(false);
        }
      };

      fetchHourlyData();
    }
  }, [location, date]);

  const handleGoBack = () => {
    router.push('/forecast');
  };

  if (loading) {
    return (
      <Container maxWidth="sm" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="sm">
      <Grid container spacing={2} sx={{ mt: 2 }}>
        {/* Back Button */}
        <Grid item xs={12}>
          <IconButton onClick={handleGoBack}>
            <ArrowBackIcon />
          </IconButton>
        </Grid>

        {/* Location and Date Header */}
        <Grid item xs={12} sx={{ textAlign: 'center', mb: 2 }}>
          <Typography variant="h5">
            <strong>{location}</strong>
          </Typography>
          <Typography variant="subtitle1">
            {dayjs(date).format('dddd, MMMM DD, YYYY')}
          </Typography>
          
          {isOffline && (
            <Alert severity="info" sx={{ mt: 1, mb: 1 }}>
              Viewing offline data
            </Alert>
          )}
        </Grid>

        {/* Hourly Forecast List */}
        {hourlyData.length > 0 ? (
          hourlyData.map((hourlyForecast, index) => {
            const weatherCondition = mapWeatherCondition(hourlyForecast.weather_id, date, false);
            
            // Safely parse time from potentially different formats
            const formattedTime = hourlyForecast.time 
              ? dayjs(
                  `${date} ${hourlyForecast.time}`, 
                  ['YYYY-MM-DD HH:mm:ss', 'YYYY-MM-DD HH:mm']
                ).format('h:mm A')
              : 'N/A';

            return (
              <Grid item xs={6} key={index}>
                <Paper 
                  sx={{
                      padding: '20px',
                      textAlign: 'center',
                      borderRadius: '20px',
                      boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
                    }}
                >
                  <Grid container spacing={1} alignItems="center">
                    {/* Weather Icon */}
                    <Grid item xs={6} sx={{ display: 'flex', justifyContent: 'center' }}>
                      <Image
                        src={getWeatherIcon(
                          hourlyForecast.weather_id, 
                          dayjs(date).format('MMMM DD, YYYY'), 
                          hourlyForecast.time, 
                          false
                        )}
                        alt="Weather Icon"
                        width={50}
                        height={50}
                      />
                    </Grid>

                    {/* Temperature */}
                    <Grid item xs={6} sx={{ textAlign: 'right' }}>
                      <Typography variant="h6">
                        {hourlyForecast.temperature !== undefined 
                          ? `${parseFloat(hourlyForecast.temperature).toFixed(0)}°C` 
                          : 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>

                  {/* Weather Condition */}
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {weatherCondition}
                  </Typography>

                  {/* Time (Below Icon & Temperature) */}
                  <Typography variant="body1" sx={{ mt: 1 }}>
                    {formattedTime}
                  </Typography>
                </Paper>
              </Grid>
            );
          })
        ) : (
          <Grid item xs={12} sx={{ textAlign: 'center', mt: 4 }}>
            <Typography variant="body1">
              No hourly forecast data available for this date.
            </Typography>
          </Grid>
        )}
      </Grid>
    </Container>
  );
}