import React, { useState, useEffect, useCallback } from 'react';
import {
  Typography,
  Grid,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress
} from '@mui/material';
import axios from 'axios';
import { Preferences } from '@capacitor/preferences';
import dayjs from 'dayjs';
import { toast } from 'react-hot-toast';

import API_BASE_URL from '@/config/apiConfig';
import TaskCard from './TaskCard';
import EditTaskDialog from './EditDialog';
import DeleteConfirmationDialog from './ConfirmDelete';
import { locationCoordinates } from '@taskweathersync/shared';
import { useTheme, alpha } from '@mui/material/styles';
import theme from '@/styles/theme';


const OPENWEATHER_URL = "https://httpbin.org/get";
const STORAGE_KEYS = {
  SCHEDULED_TASKS: 'scheduled_tasks',
  PENDING_TASKS: 'pending_tasks',
  DELETED_TASKS: 'deleted_tasks', // Storage key for deleted tasks
  PENDING_DELETIONS: 'pending_deletions', // Storage for tasks pending deletion when back online
  PENDING_UPDATES: 'pending_updates',
};

const AllScheduled = () => {
  const [userTasks, setUserTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [userId, setUserId] = useState(null);
  const [availableTasks, setAvailableTasks] = useState([]);
  const [weatherData, setWeatherData] = useState([]);
  const [taskRequirements, setTaskRequirements] = useState([]);
  const [isOffline, setIsOffline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Filter state
  const [filterType, setFilterType] = useState('all');

  // Edit Task State
  const [editTask, setEditTask] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  // Delete Task State
  const [deleteTaskId, setDeleteTaskId] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [reloading, setReloading] = useState(false); // Add this state at the top with other states
   const theme = useTheme();

  // Check online status
  const checkOnlineStatus = useCallback(async () => {
    try {
      await axios.get(OPENWEATHER_URL);
      return true;
    } catch (error) {
      return false;
    }
  }, []);

  

  // Function to get offline scheduled tasks
 // Function to get offline scheduled tasks
const getOfflineScheduledTasks = async () => {
  try {
    const { value: scheduledValue } = await Preferences.get({
      key: STORAGE_KEYS.SCHEDULED_TASKS
    });
    const { value: pendingValue } = await Preferences.get({
      key: STORAGE_KEYS.PENDING_TASKS
    });
    const { value: deletedValue } = await Preferences.get({
      key: STORAGE_KEYS.DELETED_TASKS
    });
   
    const scheduledTasks = JSON.parse(scheduledValue || '[]');
    const pendingTasks = JSON.parse(pendingValue || '[]');
    const deletedTaskIds = JSON.parse(deletedValue || '[]');
   
    // Remove any duplicate tasks and exclude deleted tasks
    const uniqueTasks = new Map();
   
    // Add scheduled tasks first
    scheduledTasks
      .filter(task => !deletedTaskIds.includes(task.sched_id))
      .forEach(task => {
        const key = `${task.task_id}-${task.date}-${task.time}-${task.location}`;
        uniqueTasks.set(key, task);
      });
   
    // Add pending tasks, potentially overwriting scheduled ones
    pendingTasks
      .filter(task => !deletedTaskIds.includes(task.sched_id))
      .forEach(task => {
        const key = `${task.task_id}-${task.date}-${task.time}-${task.location}`;
        uniqueTasks.set(key, task);
      });
   
    // Convert the Map values to an array
    const combinedTasks = Array.from(uniqueTasks.values());
    
    // Sort by created_at or updated_at (most recent first)
    return combinedTasks.sort((a, b) => {
      // Use updated_at if available, otherwise use created_at
      const aTimestamp = a.updated_at || a.created_at || '1970-01-01 00:00:00';
      const bTimestamp = b.updated_at || b.created_at || '1970-01-01 00:00:00';
      
      // Sort in descending order (newest first)
      return dayjs(bTimestamp).unix() - dayjs(aTimestamp).unix();
    });
  } catch (error) {
    console.error('Error reading offline tasks:', error);
    return [];
  }
};


  // Add new function to handle deleted tasks storage
  const storeDeletedTask = async (taskId) => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEYS.DELETED_TASKS });
      const deletedTasks = JSON.parse(value || '[]');
     
      // Add the new taskId to deleted tasks if not already present
      if (!deletedTasks.includes(taskId)) {
        deletedTasks.push(taskId);
        await Preferences.set({
          key: STORAGE_KEYS.DELETED_TASKS,
          value: JSON.stringify(deletedTasks)
        });
      }
    } catch (error) {
      console.error('Error storing deleted task:', error);
    }
  };


  const syncDeletedTasks = async () => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEYS.DELETED_TASKS });
      const deletedTasks = JSON.parse(value || '[]');
  
      if (deletedTasks.length === 0) return;
  
  
      const deletePromises = deletedTasks.map(async (taskId) => {
        // Skip null or undefined taskIds
        if (!taskId) {
          console.warn("Skipping null or undefined taskId");
          return null;
        }
        
        try {
          const response = await fetch(`${API_BASE_URL}/api/getScheduledTasks?schedId=${taskId}`, {
            method: 'DELETE',
          });
  
          // Consider 404 (not found) as a successful delete
          // since the task doesn't exist on the server anyway
          if (response.ok || response.status === 404) {
            return taskId;
          }
          
          console.warn(`Failed to sync deleted task: ${taskId}, status: ${response.status}`);
          // Don't throw here, just return null to indicate this task wasn't synced
          return null;
        } catch (error) {
          console.error(`Network error syncing deleted task: ${taskId}`, error);
          // Don't throw, just return null
          return null;
        }
      });
  
      // Use allSettled instead of all to prevent any rejection from stopping all syncs
      const results = await Promise.allSettled(deletePromises);
      
      // Process successful results
      const successfulDeletes = results
        .filter(result => result.status === 'fulfilled' && result.value !== null)
        .map(result => result.value);
  
      if (successfulDeletes.length > 0) {
        // Remove successfully synced deletes from storage
        const remainingDeletes = deletedTasks.filter(
          id => !successfulDeletes.includes(id)
        );
  
        await Preferences.set({
          key: STORAGE_KEYS.DELETED_TASKS,
          value: JSON.stringify(remainingDeletes)
        });
  
        toast.success(`Successfully synced ${successfulDeletes.length} deleted tasks`);
        
        // Log remaining tasks for debugging
        if (remainingDeletes.length > 0) {
        }
      }
    } catch (error) {
      // Catch any errors in the overall sync process
      console.error('Error syncing deleted tasks:', error);
      toast.error('Some tasks failed to sync, will try again later');
      // Don't rethrow, as we want this function to never crash the UI
    }
  };

  // Add function to sync pending tasks
  const syncPendingTasks = async () => {
    try {
      setIsSyncing(true);
      const { value: pendingValue } = await Preferences.get({
        key: STORAGE_KEYS.PENDING_TASKS
      });
      const pendingTasks = JSON.parse(pendingValue || '[]');

      if (pendingTasks.length === 0) {
        return;
      }

      const syncResults = await Promise.all(pendingTasks.map(async (task) => {
        try {
          const response = await fetch(`${API_BASE_URL}/api/createScheduleTask`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: task.device_id,
              task_name: task.task_name,
              date: task.date,
              time: task.time,
              location: task.location,
            }),
          });

          // Consider both success (200) and conflict (409) as "successful syncs"
          // since a 409 means the task already exists on the server
          if (response.ok || response.status === 409) {
            return {
              task,
              status: response.status,
              success: true
            };
          }

          return {
            task,
            status: response.status,
            success: false,
            error: `Server returned ${response.status}`
          };
        } catch (error) {
          console.error(`Error syncing task: ${task.task_name}`, error);
          return {
            task,
            success: false,
            error: error.message
          };
        }
      }));

      const successfulSyncs = syncResults.filter(result => result.success);
      const failedSyncs = syncResults.filter(result => !result.success);

      // If we have any successful syncs or 409 conflicts (which mean the task exists)
      if (successfulSyncs.length > 0) {
        if (failedSyncs.length === 0) {
          // All tasks were successfully synced or already existed on server
          // Clear the entire pending tasks storage
          await Preferences.set({
            key: STORAGE_KEYS.PENDING_TASKS,
            value: JSON.stringify([])
          });
          toast.success(`All ${successfulSyncs.length} tasks successfully synced`);
        } else {
          // Some tasks failed to sync, only remove the successful ones
          const remainingTasks = pendingTasks.filter(task =>
            failedSyncs.some(failedResult =>
              failedResult.task.task_id === task.task_id &&
              failedResult.task.date === task.date &&
              failedResult.task.time === task.time
            )
          );

          await Preferences.set({
            key: STORAGE_KEYS.PENDING_TASKS,
            value: JSON.stringify(remainingTasks)
          });

          toast.success(`Synced ${successfulSyncs.length} tasks, ${failedSyncs.length} failed`);
        }
      } else if (failedSyncs.length > 0) {
        toast.error(`Failed to sync ${failedSyncs.length} tasks`);
      }
    } catch (error) {
      console.error('Error during sync:', error);
      toast.error('Error syncing tasks');
    } finally {
      setIsSyncing(false);
    }
  };

  const syncPendingDeletions = async () => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEYS.PENDING_DELETIONS });
      const pendingDeletions = JSON.parse(value || '[]');
      
      if (pendingDeletions.length === 0) return;
      
      
      const results = await Promise.allSettled(pendingDeletions.map(async (task) => {
        try {
          // Use the appropriate endpoint for your API
          const response = await fetch(`${API_BASE_URL}/api/getScheduledTasks?schedId=${task.sched_id}`, {
            method: 'DELETE',
          });
          
          if (response.ok || response.status === 404) {
            return task;
          }
          return null;
        } catch (error) {
          console.error(`Error syncing deletion for task ${task.sched_id}:`, error);
          return null;
        }
      }));
      
      const successful = results
        .filter(r => r.status === 'fulfilled' && r.value !== null)
        .map(r => r.value);
      
      if (successful.length > 0) {
        // Remove successful deletions from pending list
        const remaining = pendingDeletions.filter(task => 
          !successful.some(s => s.sched_id === task.sched_id)
        );
        
        await Preferences.set({
          key: STORAGE_KEYS.PENDING_DELETIONS,
          value: JSON.stringify(remaining)
        });
        
        if (remaining.length === 0) {
          toast.success('All pending deletions synchronized');
        } else {
          toast.success(`Synced ${successful.length} deletions, ${remaining.length} remaining`);
        }
      }
    } catch (error) {
      console.error('Error syncing pending deletions:', error);
    }
  };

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
 
  // Handle device registration and activity update
  const handleDeviceRegistration = async (deviceId) => {
    try {
      // Check if device is online before attempting to update activity
      const isOnline = await checkOnlineStatus();
      
      if (!isOnline) {
        return;
      }
      
      const response = await fetch(`${API_BASE_URL}/api/devices/update_activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ deviceId }),
      });
 
      const data = await response.json();
     
      if (response.ok) {
        // If this is a new device, show a welcome message
        if (data.isNewDevice) {
          toast.success('Welcome to the application!');
        }
      } else {
        throw new Error(data.error || 'Failed to update device activity');
      }
    } catch (error) {
      console.error('Error handling device registration:', error);
      // Don't show error toast if offline - this is expected behavior
      if (await checkOnlineStatus()) {
        toast.error('Error connecting to the service');
      }
    }
  };
 
  // Fetch userId and handle device registration
  useEffect(() => {
    const initializeUser = async () => {
      try {
        // Get existing userId
        const { value: id } = await Preferences.get({ key: 'userId' });
       
        if (id) {
          setUserId(id);
          // Handle device registration/activity update
          await handleDeviceRegistration(id);
        } else {
          // If no userId exists, create one
          const newId = crypto.randomUUID();
          await Preferences.set({
            key: 'userId',
            value: newId,
          });
          setUserId(newId);
          // Register the new device
          await handleDeviceRegistration(newId);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
        toast.error('Error initializing application');
      }
    };
 
    initializeUser();
  }, []);

  

  // Update the checkTaskFeasibility function in AllScheduled.js
// Update the checkTaskFeasibility function in AllScheduled.js
const checkTaskFeasibility = useCallback((task, weatherData, taskRequirements) => {
  if (!task || !weatherData || !taskRequirements) {
    return { feasible: false, reason: 'Missing data for feasibility check', details: [] };
  }

  // Check if task is in the past
  const now = dayjs();
  const taskDateTime = dayjs(`${task.date}T${task.time}`);
  if (taskDateTime.isBefore(now)) {
    return { feasible: true, reason: 'Past task', details: [] };
  }

  const taskDateFormatted = dayjs(task.date).format('YYYY-MM-DD');
 
  // Find weather info for the task
  const weatherInfo = weatherData.find(w => {
    // Convert time formats to match (ensuring they're both in HH:00 format)
    const taskTimeFormatted = dayjs(task.time, 'HH:mm').format('HH:00');
    const weatherTimeFormatted = dayjs(w.time, 'HH:mm:ss').format('HH:00');
   
    return w.date === taskDateFormatted &&
           weatherTimeFormatted === taskTimeFormatted &&
           w.location === task.location;
  });

  if (!weatherInfo) {
    return { 
      feasible: false, 
      reason: 'This scheduled time is in the past, no weather data available.', 
      details: ['Please edit or delete this entry to determine task feasibility.']
    };
  }

  const requirements = taskRequirements.find(r => r.task_name === task.task_name);
  if (!requirements) {
    return { feasible: false, reason: 'Task requirements not found', details: [] };
  }

  let weatherRestrictions;
  try {
    weatherRestrictions = JSON.parse(requirements.weatherRestrictions);
  } catch (error) {
    console.error('Error parsing weather restrictions:', error);
    return { feasible: false, reason: 'Invalid weather restrictions data', details: [] };
  }

  const checks = {
    temperature: weatherInfo.temperature >= requirements.requiredTemperature_min &&
                weatherInfo.temperature <= requirements.requiredTemperature_max,
    humidity: weatherInfo.humidity >= requirements.idealHumidity_min &&
              weatherInfo.humidity <= requirements.idealHumidity_max,
    windSpeed: weatherInfo.wind_speed <= requirements.requiredWindSpeed_max,
    windGust: weatherInfo.wind_gust <= requirements.requiredWindGust_max,
    pressure: weatherInfo.pressure >= requirements.requiredPressure_min &&
              weatherInfo.pressure <= requirements.requiredPressure_max,
    weather: weatherRestrictions.includes(weatherInfo.weather_id)
  };

  // Build detailed reasons for unfeasibility
  const details = [];
  
  if (!checks.temperature) {
    details.push(`Temperature: ${weatherInfo.temperature}°C is outside the required range (${requirements.requiredTemperature_min}°C - ${requirements.requiredTemperature_max}°C)`);
  }
  
  if (!checks.humidity) {
    details.push(`Humidity: ${weatherInfo.humidity}% is outside the ideal range (${requirements.idealHumidity_min}% - ${requirements.idealHumidity_max}%)`);
  }
  
  if (!checks.windSpeed) {
    details.push(`Wind speed: ${weatherInfo.wind_speed} m/s exceeds maximum (${requirements.requiredWindSpeed_max} m/s)`);
  }
  
  if (!checks.windGust) {
    details.push(`Wind gust: ${weatherInfo.wind_gust} m/s exceeds maximum (${requirements.requiredWindGust_max} m/s)`);
  }
  
  if (!checks.pressure) {
    details.push(`Pressure: ${weatherInfo.pressure} hPa is outside the required range (${requirements.requiredPressure_min} - ${requirements.requiredPressure_max} hPa)`);
  }
  
  if (!checks.weather) {
    // Get weather condition name based on ID
    const weatherCondition = getWeatherConditionName(weatherInfo.weather_id);
    details.push(`Weather condition: ${weatherCondition} is not suitable for this task`);
  }

  if (!checks.temperature || !checks.humidity || !checks.windSpeed || !checks.windGust || !checks.pressure || !checks.weather) {
    return { feasible: false, reason: 'Unfavorable weather conditions', details: details };
  }
  
  return { feasible: true, reason: 'Safe to proceed!', details: [] };
}, []);

// Helper function to convert weather IDs to readable condition names
const getWeatherConditionName = (weatherId) => {
  // Weather ID ranges based on OpenWeather API
  if (weatherId >= 200 && weatherId < 300) return 'Thunderstorm';
  if (weatherId >= 300 && weatherId < 400) return 'Drizzle';
  if (weatherId >= 500 && weatherId < 600) return 'Rain';
  if (weatherId >= 600 && weatherId < 700) return 'Snow';
  if (weatherId >= 700 && weatherId < 800) return 'Atmosphere (Fog, Mist, etc.)';
  if (weatherId === 800) return 'Clear sky';
  if (weatherId > 800 && weatherId < 900) return 'Clouds';
  return `Unknown (${weatherId})`;
};

  // Filter tasks function
  const filterTasks = useCallback(() => {
   
    if (!userTasks.length) return [];

    const tasksWithFeasibility = userTasks.map(task => {
      const feasibility = checkTaskFeasibility(task, weatherData, taskRequirements);
      return {
        ...task,
        feasibility
      };
    });

    switch (filterType) {
      case 'feasible':
        return tasksWithFeasibility.filter(task => task.feasibility.feasible);
      case 'not-feasible':
        return tasksWithFeasibility.filter(task => !task.feasibility.feasible);
      default:
        return tasksWithFeasibility;
    }
  }, [userTasks, weatherData, taskRequirements, filterType, checkTaskFeasibility]);

   // Update tasks effect
  useEffect(() => {
    const filtered = filterTasks();
    setFilteredTasks(filtered);
  }, [filterTasks, userTasks, weatherData, taskRequirements]);
     
  // Handle Filter Change
  const handleFilterChange = (event, newFilterType) => {
    if (newFilterType !== null) {
      setFilterType(newFilterType);
    }
  };
 
  useEffect(() => {
    const fetchWeatherAndTasks = async () => {
      try {
        setLoadingWeather(true);
        const isOnline = await checkOnlineStatus();
        setIsOffline(!isOnline);

        let weatherResult, tasksResult;

        if (isOnline) {
          const [weatherResponse, tasksResponse] = await Promise.all([
            axios.get(`${API_BASE_URL}/api/getWeatherData`),
            axios.get(`${API_BASE_URL}/api/coconut_tasks`)
          ]);
         
          weatherResult = weatherResponse.data;
          tasksResult = tasksResponse.data.coconut_tasks;

          // Store fetched data for offline use
          await Preferences.set({
            key: 'forecast_data',
            value: JSON.stringify(weatherResult)
          });
          
          await Preferences.set({
            key: 'coconut_tasks',
            value: JSON.stringify(tasksResult)
          });

        } else {
          weatherResult = await getOfflineWeather();
          tasksResult = await getOfflineTasks();
        }

        setWeatherData(weatherResult);
        setTaskRequirements(tasksResult);
        setAvailableTasks(tasksResult);
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Failed to fetch weather and task data');

        // Try to get cached data as fallback
        try {
          const cachedWeather = await getOfflineWeather();
          const cachedTasks = await getOfflineTasks();
         
          if (cachedWeather && cachedTasks) {
            setWeatherData(cachedWeather);
            setTaskRequirements(cachedTasks);
            setAvailableTasks(cachedTasks);
          }
        } catch (fallbackError) {
          console.error('Error getting cached data:', fallbackError);
        }
      } finally {
        setLoadingWeather(false);
      }
    };

    fetchWeatherAndTasks();
  }, [checkOnlineStatus, getOfflineWeather, getOfflineTasks]);


  useEffect(() => {
    const fetchUserId = async () => {
      const { value: id } = await Preferences.get({ key: 'userId' });
      setUserId(id);
    };
 
    fetchUserId();
  }, []);

 // First, extract your fetch logic into a standalone function
// Add this before the useEffect where it's currently defined
const fetchTasks = async () => {
  if (!userId) return;

  try {
    setLoading(true);
    const isOnline = await checkOnlineStatus();
    setIsOffline(!isOnline);

    let tasks;
    if (isOnline) {
      // Sync in this order: pending deletions, deleted tasks, pending updates, then pending tasks
      await syncPendingDeletions();
      await syncDeletedTasks();
      await syncPendingUpdates(); // Add this line
      await syncPendingTasks();
      
      // Finally fetch all tasks from the server
      const response = await fetch(`${API_BASE_URL}/api/getScheduledTasks?deviceId=${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch tasks from server');
      }
      tasks = await response.json();
      
      // Update offline storage with latest data
      await Preferences.set({
        key: STORAGE_KEYS.SCHEDULED_TASKS,
        value: JSON.stringify(tasks)
      });
    } else {
      // Get tasks from offline storage
      tasks = await getOfflineScheduledTasks();
    }

    setUserTasks(tasks);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    toast.error('Error loading tasks');
    
    // Fallback to offline data if fetch fails
    const offlineTasks = await getOfflineScheduledTasks();
    setUserTasks(offlineTasks);
  } finally {
    setLoading(false);
  }
};

// Then, modify your useEffect to use this function
useEffect(() => {
  fetchTasks();
}, [userId, checkOnlineStatus]);

  
  // Edit Task Handler
  const handleEditTask = (task) => {
    setEditTask(task);
    setEditOpen(true);
  };


  // Update task function
  const updateTask = async (editTaskData) => {

    if (!editTaskData) return;

    try {
      const isOnline = await checkOnlineStatus();
      
      // Make sure we're using the string values directly
      const normalizedDate = typeof editTaskData.date === 'string' 
        ? editTaskData.date.split('T')[0] // Handle ISO format case
        : dayjs(editTaskData.date).format('YYYY-MM-DD');
      
      // Always normalize time to HH:MM:SS
      const normalizedTime = typeof editTaskData.time === 'string'
        ? (editTaskData.time.includes(':') && editTaskData.time.split(':').length === 2 
            ? `${editTaskData.time}:00` // Add seconds if missing
            : editTaskData.time)
        : dayjs(editTaskData.time).format('HH:mm:ss');
      
      // Use the location coordinates from the task
      const coordinates = editTaskData.lat && editTaskData.lon
        ? { lat: editTaskData.lat, lon: editTaskData.lon }
        : (editTaskData.location ? locationCoordinates[editTaskData.location] : { lat: null, lon: null });
      
      // Use either taskName or task_name, whichever is available
      const taskName = editTaskData.taskName || editTaskData.task_name || '';
      
      // Add updated_at timestamp
      const updated_at = dayjs().format('YYYY-MM-DD HH:mm:ss');
      
      // Create a clean task object to use for updating
      const cleanTaskData = {
        schedId: editTaskData.sched_id,
        date: normalizedDate,
        time: normalizedTime,
        location: editTaskData.location,
        taskName: taskName,
        lat: coordinates.lat,
        lon: coordinates.lon,
        updated_at: updated_at // Add this field
      };
    
    
      if (isOnline) {
        const response = await fetch(`${API_BASE_URL}/api/getScheduledTasks`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(cleanTaskData),
        });
      
        const data = await response.json();
      
        if (!response.ok) {
          if (response.status === 409) {
            toast.error('A task with these details already exists');
            return;
          } else {
            throw new Error(data.message || 'Failed to update task');
          }
        }
        
        toast.success('Task updated successfully');
      } else {
        // Handle offline update
        
        // Get both scheduled and pending tasks
        const { value: scheduledValue } = await Preferences.get({
          key: STORAGE_KEYS.SCHEDULED_TASKS
        });
        
        const { value: pendingValue } = await Preferences.get({
          key: STORAGE_KEYS.PENDING_TASKS
        });
        
        let scheduledTasks = JSON.parse(scheduledValue || '[]');
        let pendingTasks = JSON.parse(pendingValue || '[]');
        
        // Combine both lists to check for duplicates
        const allTasks = [...scheduledTasks, ...pendingTasks];
        
        // Check if there's already a task with same details (excluding the one being edited)
        const isDuplicate = allTasks.some(task => {
          // Skip comparing with the current task being edited
          if (task.sched_id === editTaskData.sched_id) return false;
          
          // Normalize task dates for comparison
          const taskDate = typeof task.date === 'string' 
            ? task.date.split('T')[0] 
            : dayjs(task.date).format('YYYY-MM-DD');
            
          // Normalize task times for comparison - ensure we're comparing HH:MM format
          const taskTime = typeof task.time === 'string'
            ? task.time.split(':').slice(0, 2).join(':') 
            : dayjs(task.time).format('HH:mm');
          
          // Get the normalized time for the edited task in HH:MM format
          const editedTaskTime = normalizedTime.split(':').slice(0, 2).join(':');
          
          // Handle both taskName and task_name fields
          const existingTaskName = task.task_name || task.taskName || '';
          
          // Check if normalized values match
          return taskDate === normalizedDate &&
                taskTime === editedTaskTime &&
                task.location === editTaskData.location &&
                existingTaskName === taskName;
        });
        
        if (isDuplicate) {
          toast.error('A task with these details already exists');
          return;
        }
        
        // If no duplicate exists, continue with the update
        let foundInScheduled = false;
        
        // Find and update the task in scheduled tasks
        const updatedScheduledTasks = scheduledTasks.map(task => {
          if (task.sched_id === editTaskData.sched_id) {
            foundInScheduled = true;
            return {
              ...task,
              date: normalizedDate,
              time: normalizedTime,
              location: editTaskData.location,
              task_name: taskName,
              lat: coordinates.lat,
              lon: coordinates.lon,
              updated_at: updated_at
            };
          }
          return task;
        });
        
        // Update scheduled tasks if found
        if (foundInScheduled) {
          await Preferences.set({
            key: STORAGE_KEYS.SCHEDULED_TASKS,
            value: JSON.stringify(updatedScheduledTasks)
          });
        }

        // Check in pending tasks for offline-created tasks
        let foundInPending = false;
        
        // Find and update the task in pending tasks
        const updatedPendingTasks = pendingTasks.map(task => {
          if (task.sched_id === editTaskData.sched_id) {
            foundInPending = true;
            return {
              ...task,
              date: normalizedDate,
              time: normalizedTime,
              location: editTaskData.location,
              task_name: taskName,
              lat: coordinates.lat,
              lon: coordinates.lon,
              updated_at: updated_at
            };
          }
          return task;
        });
        
        // Update pending tasks if found
        if (foundInPending) {
          await Preferences.set({
            key: STORAGE_KEYS.PENDING_TASKS,
            value: JSON.stringify(updatedPendingTasks)
          });
        }

        // If the task wasn't found in either storage, it might be a new task created offline
        if (!foundInScheduled && !foundInPending) {
          console.warn('Task not found in local storage, might be a new task');
        }

        // Store as pending update for future sync (only if it has a server ID)
        if (editTaskData.sched_id && !String(editTaskData.sched_id).includes('local-')) {
          await storePendingUpdate({
            sched_id: editTaskData.sched_id,
            date: normalizedDate,
            time: normalizedTime,
            location: editTaskData.location,
            task_name: taskName,
            lat: coordinates.lat,
            lon: coordinates.lon
          });
        }
        
        // Update the task in the UI state
        setUserTasks(prevTasks => 
          prevTasks.map(task => 
            task.sched_id === editTaskData.sched_id 
              ? {
                  ...task,
                  date: normalizedDate,
                  time: normalizedTime,
                  location: editTaskData.location,
                  task_name: taskName,
                  lat: coordinates.lat,
                  lon: coordinates.lon
                }
              : task
          )
        );
        
        toast.success('Task updated locally (offline mode)');
      }
      setEditOpen(false);
      fetchTasks();
    } catch (error) {
      console.error('Failed to update task:', error);
      toast.error('Error updating task');
    }
  };

  const storePendingUpdate = async (task) => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEYS.PENDING_UPDATES });
      const pendingUpdates = JSON.parse(value || '[]');
      
      // Check if this task is already in pending updates
      const existingIndex = pendingUpdates.findIndex(t => t.sched_id === task.sched_id);
      
      if (existingIndex !== -1) {
        // Replace existing pending update
        pendingUpdates[existingIndex] = task;
      } else {
        // Add new pending update
        pendingUpdates.push(task);
      }
      
      await Preferences.set({
        key: STORAGE_KEYS.PENDING_UPDATES,
        value: JSON.stringify(pendingUpdates)
      });
      
      return true;
    } catch (error) {
      console.error('Error storing pending update:', error);
      return false;
    }
  };

  const syncPendingUpdates = async () => {
    try {
      const { value } = await Preferences.get({ key: STORAGE_KEYS.PENDING_UPDATES });
      const pendingUpdates = JSON.parse(value || '[]');
      
      if (pendingUpdates.length === 0) return;
            
      const results = await Promise.allSettled(pendingUpdates.map(async (task) => {
        try {
          const response = await fetch(`${API_BASE_URL}/api/getScheduledTasks`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              schedId: task.sched_id,
              date: task.date,
              time: task.time,
              location: task.location,
              taskName: task.task_name || task.taskName,
              lat: task.lat,
              lon: task.lon,
            }),
          });
          
          if (response.ok) {
            return task;
          }
          return null;
        } catch (error) {
          console.error(`Error syncing update for task ${task.sched_id}:`, error);
          return null;
        }
      }));
      
      const successful = results
        .filter(r => r.status === 'fulfilled' && r.value !== null)
        .map(r => r.value);
      
      if (successful.length > 0) {
        // Remove successful updates from pending list
        const remaining = pendingUpdates.filter(task => 
          !successful.some(s => s.sched_id === task.sched_id)
        );
        
        await Preferences.set({
          key: STORAGE_KEYS.PENDING_UPDATES,
          value: JSON.stringify(remaining)
        });
        
        if (remaining.length === 0) {
          toast.success('All pending updates synchronized');
        } else {
          toast.success(`Synced ${successful.length} updates, ${remaining.length} remaining`);
        }
      }
    } catch (error) {
      console.error('Error syncing pending updates:', error);
    }
  };



// Open Delete Confirmation
const handleDeleteTask = (schedId) => {
  // Ensure schedId is a string for consistency
  const taskId = String(schedId);
  
  // Set it directly in state
  setDeleteTaskId(taskId);
  
  // For debugging, also store it in localStorage 
  localStorage.setItem('temp_delete_id', taskId);
  
  setDeleteOpen(true);
};


const confirmDelete = async () => {
  try {
    // Get the task ID from both state and localStorage (as backup)
    let taskIdToDelete = deleteTaskId;
    
    // If state doesn't have the ID, try localStorage
    if (!taskIdToDelete) {
      taskIdToDelete = localStorage.getItem('temp_delete_id');
    }
    
    
    // Still no valid ID? Show error and return
    if (!taskIdToDelete) {
      console.error('No valid task ID to delete');
      toast.error('Error: No task selected for deletion');
      setDeleteOpen(false);
      return;
    }
    
    const isOnline = await checkOnlineStatus();
    
    // Store the deleted task ID for later sync
    await storeDeletedTask(taskIdToDelete);
    
    // Update UI state immediately - convert both to strings for comparison
    setUserTasks(prevTasks => prevTasks.filter(task => String(task.sched_id) !== String(taskIdToDelete)));
    setFilteredTasks(prevTasks => prevTasks.filter(task => String(task.sched_id) !== String(taskIdToDelete)));
    
    // Online deletion attempt
    if (isOnline) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/getScheduledTasks?schedId=${taskIdToDelete}`, {
          method: 'DELETE',
        });
      } catch (error) {
        console.warn(`Server deletion failed for task ${taskIdToDelete}:`, error);
        // Continue with local deletion
      }
    }
    
    // Update local storage regardless of online/offline status
    try {
      // 1. Handle scheduled tasks
      const { value: scheduledValue } = await Preferences.get({
        key: STORAGE_KEYS.SCHEDULED_TASKS
      });
      
      let scheduledTasks = [];
      try {
        scheduledTasks = JSON.parse(scheduledValue || '[]');
      } catch (parseError) {
        console.error('Error parsing scheduled tasks:', parseError);
        scheduledTasks = [];
      }
      
      // Filter out the task to delete
      const filteredTasks = scheduledTasks.filter(task => 
        String(task.sched_id) !== String(taskIdToDelete)
      );
      
      await Preferences.set({
        key: STORAGE_KEYS.SCHEDULED_TASKS,
        value: JSON.stringify(filteredTasks)
      });
      
      // 2. Also check and remove from pending tasks
      const { value: pendingValue } = await Preferences.get({
        key: STORAGE_KEYS.PENDING_TASKS
      });
      
      if (pendingValue) {
        let pendingTasks = [];
        try {
          pendingTasks = JSON.parse(pendingValue || '[]');
        } catch (parseError) {
          console.error('Error parsing pending tasks:', parseError);
          pendingTasks = [];
        }
        
        const filteredPendingTasks = pendingTasks.filter(task => 
          String(task.sched_id) !== String(taskIdToDelete)
        );
        
        await Preferences.set({
          key: STORAGE_KEYS.PENDING_TASKS,
          value: JSON.stringify(filteredPendingTasks)
        });
      }
    } catch (storageError) {
      console.error('Error updating local storage after deletion:', storageError);
    }
    
    // Clean up
    localStorage.removeItem('temp_delete_id');
    setDeleteTaskId(null);
    setDeleteOpen(false);
    toast.success('Task deleted successfully');
    
  } catch (error) {
    console.error('Failed to delete task:', error);
    toast.error('Error deleting task');
  }
};
  

  
  if (loading || loadingWeather) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh'
        }}
      >
        <CircularProgress />
      </Box>
    );
  }


  
  return (
    <Box sx={{ mt: 4 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h6" gutterBottom align="left">
          <strong>Scheduled Tasks</strong>
        </Typography>
         
        <ToggleButtonGroup
          value={filterType}
          exclusive
          onChange={handleFilterChange}
          aria-label="task filter"
          size="small"
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="feasible">Feasible</ToggleButton>
          <ToggleButton value="not-feasible">Not Feasible</ToggleButton>
        </ToggleButtonGroup>
      </Box>
 
      <Box 
        sx={{ 
          maxHeight: '530px',  // Set a limit (adjust as needed)
          overflowY: 'auto',   // Enable vertical scrolling
          width: '100%',       // Ensure full width
          pr: 1,               // Optional: Prevent scrollbar from covering content
          '&::-webkit-scrollbar': { width: '6px' }, // Thin scrollbar for Webkit browsers
          '&::-webkit-scrollbar-thumb': { backgroundColor: alpha(theme.palette.primary.main, 0.5), borderRadius: '4px' }
        }}
      >
      <Grid container spacing={2} mt={2}>
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.sched_id}
              task={task}
              onEdit={handleEditTask}
              onDelete={handleDeleteTask}
              feasibility={task.feasibility}
            />
          ))
        ) : (
          <Box
            sx={{
              mt: 10,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              width: '100%',
              height: '100%'
            }}
          >
            <Typography>No tasks found for the selected filter.</Typography>
          </Box>
        )}
      </Grid>
    </Box>


      <EditTaskDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        task={editTask}
        setTask={setEditTask}
        onUpdate={updateTask}
        availableTasks={availableTasks}
      />

      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          // Don't clear the ID until after confirmation
        }}
        onConfirm={confirmDelete}
      />

    </Box>
  );
};
 
export default AllScheduled;