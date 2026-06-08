import React, { useState, useEffect, useCallback } from 'react';
import { 
  Container, 
  Typography, 
  Card, 
  CardContent, 
  Alert,
  Tabs,
  Tab,
  createTheme,
  useTheme,
  useMediaQuery,
  Grid,
  IconButton,
  Box,
  CssBaseline
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@/styles/theme';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import { useRouter } from 'next/router';
import { Preferences } from '@capacitor/preferences';
import axios from 'axios';
import { locationCoordinates } from '@taskweathersync/shared';
import TaskModal from '@/features/dashboard/components/all-recommended/TaskDialog';
import { TaskLoadingPlaceholder } from '@/features/dashboard/components/all-recommended/TaskLoadingPlaceholder';
import { IntervalWeatherSummary } from '@/features/dashboard/components/all-recommended/IntervalWeatherSummary';
import API_BASE_URL from '@/config/apiConfig';

const OPENWEATHER_URL = "https://httpbin.org/get";



// Helper functions moved outside component
const transformDatabaseWeather = (dbWeather) => {
  return {
    weather: [
      {
        id: dbWeather.weather_id,
        main: "",
        description: "",
        icon: ""
      }
    ],
    main: {
      temp: dbWeather.temperature,
      pressure: dbWeather.pressure,
      humidity: dbWeather.humidity
    },
    wind: {
      speed: dbWeather.wind_speed,
      gust: dbWeather.wind_gust
    },
    clouds: {
      all: dbWeather.clouds
    },
    dt_txt: `${dbWeather.date} ${dbWeather.time}`
  };
};

const validateWeatherData = (data) => {
  if (!data) return null;

  if ('temperature' in data) {
    return transformDatabaseWeather(data);
  }

  const requiredProps = ['main', 'wind', 'clouds', 'weather'];
  if (!requiredProps.every(prop => data[prop])) {
    console.error('Missing required weather properties');
    return null;
  }

  if (!Array.isArray(data.weather) || data.weather.length === 0) {
    console.error('Invalid weather array');
    return null;
  }

  return data;
};

const validateLocation = (location) => {
  if (!location) {
    throw new Error('Location is required');
  }
  const parsedLocation = location.replace(/"/g, '').trim();
  const coordinates = locationCoordinates[parsedLocation];
  if (!coordinates) {
    throw new Error(`Invalid location: ${parsedLocation}`);
  }
  return { parsedLocation, coordinates };
};

const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
};

const isTimeInFuture = (dateTimeStr) => {
  const now = new Date();
  const dateTime = new Date(dateTimeStr);
  return dateTime > now;
};

const isSameDate = (date1, date2) => {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};


const AllRecommendedTasksPage = () => {
  const router = useRouter();
  const { location, selectedDate, useCurrentWeather, weatherData, selectedTime } = router.query;
  const [fetchedTasks, setFetchedTasks] = useState([]);
  const [recommendedTasksByInterval, setRecommendedTasksByInterval] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTabIndex, setSelectedTabIndex] = useState(0);
  const [isOffline, setIsOffline] = useState(false);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);


   // Check online status
   const checkOnlineStatus = useCallback(async () => {
    try {
      await axios.get(OPENWEATHER_URL);
      return true;
    } catch (error) {
      return false;
    }
  }, []);

  // Get tasks from Preferences
  const getOfflineTasks = useCallback(async () => {
    try {
      const { value } = await Preferences.get({ key: 'coconut_tasks' });
      return value ? JSON.parse(value) : [];
    } catch (error) {
      console.error('Error reading offline tasks:', error);
      return [];
    }
  }, []);




  // Get weather data from Preferences
  const getOfflineWeather = useCallback(async () => {
    try {
      const { value } = await Preferences.get({ key: 'forecast_data' });
      return value ? JSON.parse(value) : [];
    } catch (error) {
      console.error('Error reading offline weather:', error);
      return [];
    }
  }, []);

  const getRecommendedTasks = useCallback((weatherData, tasks) => {
    try {
      const validatedData = validateWeatherData(weatherData);
      if (!validatedData) return [];
  
      const { main, wind, clouds, weather } = validatedData;
      const weatherConditionCode = weather[0]?.id;
  
      // Function to calculate score for a single weather parameter
      const calculateParameterScore = (actual, min, max, paramName, weight = 1) => {
        if (actual < min || actual > max) {
          return { score: 0, explanation: `${paramName} is outside acceptable range` };
        }
        
        // Calculate score based on how close the actual value is to the ideal range
        const range = max - min;
        const idealCenter = (min + max) / 2;
        const distanceFromCenter = Math.abs(actual - idealCenter);
        const normalizedScore = 1 - (distanceFromCenter / (range / 2));
        const score = Math.max(0, Math.min(1, normalizedScore)) * weight;
        
        return { 
          score, 
          explanation: `${paramName} is close to ideal range (${(score * 100).toFixed(2)}% match)` 
        };
      };
  
      // Rank and score tasks
      const rankedTasks = tasks
        .map(task => {
          try {
            const weatherRestrictions = JSON.parse(task.weatherRestrictions || '[]');
  
  
            // Initial check for hard requirements
            const passesBasicRequirements = 
              main.temp >= task.requiredTemperature_min &&
              main.temp <= task.requiredTemperature_max &&
              main.humidity >= task.idealHumidity_min &&
              main.humidity <= task.idealHumidity_max &&
              main.pressure >= task.requiredPressure_min &&
              main.pressure <= task.requiredPressure_max &&
              wind.speed <= task.requiredWindSpeed_max &&
              (wind.gust || 0) <= task.requiredWindGust_max &&
              clouds.all <= task.requiredCloudCover_max &&
              (weatherRestrictions.length === 0 ||
                weatherRestrictions.includes(weatherConditionCode));
  
            if (!passesBasicRequirements) {
              return null;
            }
  
            // Calculate detailed weather match score
            const scores = {
              temperature: calculateParameterScore(
                main.temp, 
                task.requiredTemperature_min, 
                task.requiredTemperature_max, 
                'Temperature', 
                2  // Higher weight for temperature
              ),
              humidity: calculateParameterScore(
                main.humidity, 
                task.idealHumidity_min, 
                task.idealHumidity_max, 
                'Humidity'
              ),
              pressure: calculateParameterScore(
                main.pressure, 
                task.requiredPressure_min, 
                task.requiredPressure_max, 
                'Pressure'
              ),
              windSpeed: calculateParameterScore(
                wind.speed, 
                0, 
                task.requiredWindSpeed_max, 
                'Wind Speed'
              ),
              windGust: calculateParameterScore(
                wind.gust || 0, 
                0, 
                task.requiredWindGust_max, 
                'Wind Gust'
              ),
              cloudCover: calculateParameterScore(
                clouds.all, 
                0, 
                task.requiredCloudCover_max, 
                'Cloud Cover'
              ),
              weatherCondition: (() => {
                if (weatherRestrictions.length === 0) {
                  return { score: 1, explanation: 'No weather condition restrictions' };
                }
                
                const isMatchingCondition = weatherRestrictions.includes(weatherConditionCode);
                
                return {
                  score: isMatchingCondition ? 1 : 0,
                  explanation: isMatchingCondition 
                    ? 'Matches required weather condition' 
                    : 'Does not match required weather condition'
                };
              })()
            };
  
            // Calculate overall weather match score
            const scoreValues = Object.values(scores).map(s => s.score);
            const overallScore = scoreValues.reduce((a, b) => a + b, 0) / scoreValues.length;
  
  
            return {
              ...task,
              weatherMatchScore: overallScore,
              scoreDetails: scores
            };
          } catch (error) {
            console.error(`Error processing task ${task.task_name}:`, error);
            return null;
          }
        })
        .filter(Boolean)  // Remove null entries
        .sort((a, b) => b.weatherMatchScore - a.weatherMatchScore)  // Sort by descending score
        .map((task, index) => ({
          ...task,
          rank: index + 1  // Add ranking
        }));
  

      return rankedTasks;
    } catch (error) {
      console.error('Error in getRecommendedTasks:', error);
      return [];
    }
  }, []);

  // Fetch tasks effect
  // Fetch tasks effect with offline support
  useEffect(() => {
    const fetchTasks = async () => {
      setIsLoading(true);
      try {
        const isOnline = await checkOnlineStatus();
        setIsOffline(!isOnline);

        let tasks;
        if (isOnline) {
          const response = await fetch(`${API_BASE_URL}/api/coconut_tasks`);
          if (!response.ok) {
            throw new Error(`Failed to fetch tasks: ${response.status}`);
          }
          const data = await response.json();
          tasks = data.coconut_tasks;

          // Cache the fresh data
        } else {
          tasks = await getOfflineTasks();
        }

        if (!Array.isArray(tasks)) {
          throw new Error('Invalid tasks data format');
        }
        setFetchedTasks(tasks);
      } catch (error) {
        console.error('Error fetching tasks:', error);
        
        // Try to get cached tasks as fallback
        try {
          const cachedTasks = await getOfflineTasks();
          if (Array.isArray(cachedTasks) && cachedTasks.length > 0) {
            setFetchedTasks(cachedTasks);
          }
        } catch (fallbackError) {
          setError('Unable to load tasks. Please check your connection.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, [checkOnlineStatus, getOfflineTasks]);

  // Weather and recommendations effect
  useEffect(() => {
    const fetchWeatherAndGenerateRecommendations = async () => {
      if (!fetchedTasks.length) return;

      setIsLoading(true);
      setError(null);

      try {
        const { parsedLocation } = validateLocation(location);
        const now = new Date();

        if (useCurrentWeather === 'true' && weatherData) {
          const parsedWeatherData = JSON.parse(weatherData);
          const validatedCurrentWeather = validateWeatherData(parsedWeatherData);

          if (validatedCurrentWeather) {
            const recommendedTasks = getRecommendedTasks(validatedCurrentWeather, fetchedTasks);
            const displayTime = selectedTime 
              ? formatTime(new Date(`2000-01-01T${selectedTime}`)) 
              : formatTime(now);

            const newInterval = [{
              time: displayTime,
              tasks: recommendedTasks,
              weather: validatedCurrentWeather
            }];

            setRecommendedTasksByInterval(newInterval);
            localStorage.setItem('lastRecommendedTasks', JSON.stringify(newInterval));
          }
        } else if (selectedDate) {
          let weatherData;
          const isOnline = await checkOnlineStatus();

          if (isOnline) {
            const response = await fetch(
              `${API_BASE_URL}/api/getWeatherData?location=${encodeURIComponent(parsedLocation)}&date=${selectedDate}`
            );
            if (!response.ok) throw new Error(`Database fetch error: ${response.status}`);
            weatherData = await response.json();
            
          } else {
            weatherData = await getOfflineWeather();
          }

          const normalizedSelectedDate = new Date(selectedDate).toISOString().split('T')[0];
          const selectedDateObj = new Date(selectedDate);
          const targetHours = [3, 6, 9, 12, 15, 18];
          const hourlyForecasts = new Map();

          // Filter target hours based on current time if it's today
          const isToday = isSameDate(selectedDateObj, now);
          const filteredTargetHours = isToday 
            ? targetHours.filter(hour => {
                const forecastTime = new Date(selectedDateObj);
                forecastTime.setHours(hour, 0, 0, 0);
                return forecastTime > now;
              })
            : targetHours;

            weatherData.forEach(item => {
            const itemDate = new Date(item.date).toISOString().split('T')[0];
            if (itemDate === normalizedSelectedDate && 
                item.location.toLowerCase() === parsedLocation.toLowerCase()) {
              
              const forecastTime = new Date(`${item.date} ${item.time}`);
              
              // Skip if this forecast is in the past for today
              if (isToday && forecastTime <= now) {
                return;
              }

              const hour = forecastTime.getHours();
              const closestTargetHour = filteredTargetHours.reduce((closest, target) => {
                return Math.abs(hour - target) < Math.abs(hour - closest) ? target : closest;
              }, filteredTargetHours[0]);

              if (!closestTargetHour) return; // Skip if no valid target hour found

              const key = `${normalizedSelectedDate}-${closestTargetHour}`;
              const validatedData = validateWeatherData(item);
              
              if (validatedData && (!hourlyForecasts.has(key) || 
                  Math.abs(hour - closestTargetHour) < 
                  Math.abs(new Date(hourlyForecasts.get(key).dt_txt).getHours() - closestTargetHour))) {
                hourlyForecasts.set(key, validatedData);
              }
            }
          });

          const recommendations = Array.from(hourlyForecasts.values())
            .sort((a, b) => new Date(a.dt_txt) - new Date(b.dt_txt))
            .map(weatherData => ({
              time: formatTime(new Date(weatherData.dt_txt)),
              tasks: getRecommendedTasks(weatherData, fetchedTasks),
              weather: weatherData
            }))
            .filter(interval => interval.tasks.length > 0);

          setRecommendedTasksByInterval(recommendations);
          localStorage.setItem('lastRecommendedTasks', JSON.stringify(recommendations));
        }
      } catch (error) {
        setError(error.message);
        console.error("Error in fetchWeatherAndGenerateRecommendations:", error);
        const cachedTasks = localStorage.getItem('lastRecommendedTasks');
        if (cachedTasks) {
          setRecommendedTasksByInterval(JSON.parse(cachedTasks));
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchWeatherAndGenerateRecommendations();
  }, [fetchedTasks, location, selectedDate, useCurrentWeather, weatherData, getRecommendedTasks, selectedTime, checkOnlineStatus, getOfflineWeather]);

  const handleTabChange = (event, newValue) => {
    setSelectedTabIndex(newValue);
  };

   // Add these handlers before the return statement
   const handleTaskClick = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTask(null);
  };


  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'success';
      case 'Medium': return 'warning';
      case 'Hard': return 'error';
      default: return 'default';
    }
  };

  if (isLoading) {
    return <TaskLoadingPlaceholder />;
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
    <Container maxWidth="md" sx={{ mt: 4, minHeight: '100vh', pb: 4, position: 'relative' }}>
        <IconButton 
          onClick={() => router.back()}
          sx={{
            mb:3,
            
            color: 'text.secondary',
            bgcolor: 'rgba(0,0,0,0.05)',
            mr: 2,
            '&:hover': {
              bgcolor: 'rgba(0,0,0,0.1)'
            }
          }}
        >
          <ArrowBackIosNewIcon />
        </IconButton>

      <Typography variant="h6" gutterBottom align="left" >
             <strong>Recommended Tasks</strong>
      </Typography>
      
      <Box
        display="flex"
        justifyContent="center"
        sx={{
          mt: 3,
          bgcolor: 'lightblue', // Change this to any color you like
          borderRadius: '20px', // Adjust for a rounder look
          padding: '10px 20px', // Adds some spacing inside the box
        }}
      >
        <Typography>
          {location?.replace(/"/g, '').trim() || 'Unknown Location'}
          {selectedDate && ` on ${selectedDate}`}
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {recommendedTasksByInterval.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 2, backgroundColor: '#E5E5EA', color: '#8E8E93' }}>
          No tasks recommended for the selected date and weather conditions.
        </Alert>
      ) : (
        <>
          <Grid container spacing={1} sx={{ mb: 3 }}>
            <Grid item xs={12}>
              <Tabs
                value={selectedTabIndex}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
                sx={{ 
                  '& .MuiTabs-indicator': {
                    backgroundColor: 'primary.main',
                    height: 3
                  },
                  '& .MuiTabs-flexContainer': {
                    justifyContent: 'center',
                    display: 'flex',
                    flexWrap: 'wrap'
                  },
                  '& .MuiTab-root': {
                    width: 'calc(100% / 3)',
                    maxWidth: 'none',
                    textTransform: 'none',
                    fontWeight: 500,
                    color: '#8E8E93',
                    '&.Mui-selected': { 
                      color: '#007AFF',
                      fontWeight: 600 
                    }
                  }
                }}
              >
                {recommendedTasksByInterval.map((interval, index) => (
                  <Tab key={index} label={interval.time} />
                ))}
              </Tabs>
            </Grid>
          </Grid>

          <Card sx={{ borderRadius: 3, boxShadow: '0 10px 20px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <CardContent sx={{ p: isSmallScreen ? 2 : 3 }}>
              <IntervalWeatherSummary 
                interval={recommendedTasksByInterval[selectedTabIndex]} 
                onTaskClick={handleTaskClick}
              />
            </CardContent>
          </Card>
        </>
      )}

      <TaskModal 
        task={selectedTask}
        open={isModalOpen}
        onClose={handleCloseModal}
      />
    </Container>
  </ThemeProvider>
  );
};

export default AllRecommendedTasksPage;

