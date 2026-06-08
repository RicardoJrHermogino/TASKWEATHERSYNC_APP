import React, { useState, useEffect } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, 
  DialogActions, Button, Grid, 
  FormControl, IconButton, TextField, 
  Autocomplete, Box
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { locationCoordinates } from '@taskweathersync/shared';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import TimeSelector from './TimeSelector';
import DateSelector from './DateSelector';
import dayjs from 'dayjs';
import API_BASE_URL from '@/config/apiConfig';

const EditTaskDialog = ({ 
  open, 
  onClose, 
  task, 
  setTask, 
  onUpdate, 
  availableTasks 
}) => {
  // We'll use these state variables to track changes
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [hasInteractedWithTime, setHasInteractedWithTime] = useState(false);
  const [internalTask, setInternalTask] = useState(null);
  
  // Initialize values when dialog opens
  useEffect(() => {
    if (open && task) {
      // Create a copy of the task to work with
      setInternalTask({...task});
      
      // Format date and time properly
      let formattedDate = '';
      if (task.date) {
        formattedDate = typeof task.date === 'string' 
          ? task.date.split('T')[0] 
          : dayjs(task.date).format('YYYY-MM-DD');
      }
      
      let formattedTime = '';
      if (task.time) {
        formattedTime = typeof task.time === 'string' 
          ? task.time.includes(':') && task.time.split(':').length === 3
            ? task.time.substring(0, 5) // Extract HH:MM from HH:MM:SS
            : task.time
          : dayjs(task.time).format('HH:mm');
      }
      
      setSelectedDate(formattedDate);
      setSelectedTime(formattedTime);
      setHasInteractedWithTime(false);
    }
  }, [open, task]);

  // Update internal task when date changes
  useEffect(() => {
    if (selectedDate && internalTask) {
      setInternalTask(prev => ({
        ...prev,
        date: selectedDate
      }));
    }
  }, [selectedDate]);

  // Update internal task when time changes
  useEffect(() => {
    if (selectedTime && internalTask) {
      setInternalTask(prev => ({
        ...prev,
        time: selectedTime
      }));
    }
  }, [selectedTime]);

  // Handle update with proper validation
  const handleUpdate = () => {
    if (!selectedDate || !selectedTime || !internalTask.location || !internalTask.task_name) {
      alert("Please fill in all required fields");
      return;
    }

    // Ensure date is in "YYYY-MM-DD" format
    const formattedDate = dayjs(selectedDate).format("YYYY-MM-DD");

    // Ensure time is in "HH:mm:ss" format
    const formattedTime = selectedTime.includes(':') && selectedTime.split(':').length === 2
      ? `${selectedTime}:00`
      : selectedTime;

    // Create a new task object with the updated values
    const updatedTask = {
      ...internalTask,
      date: formattedDate,
      time: formattedTime
    };

    
    // IMPORTANT: Don't use setTask here as it's causing the date conversion issue
    // Instead pass the formatted task directly to onUpdate
    onUpdate(updatedTask);
  };

  // This handles task_name changes internally without updating parent state prematurely
  const handleTaskNameChange = (newValue) => {
    setInternalTask(prev => ({
      ...prev,
      task_name: newValue
    }));
  };

  // This handles location changes internally without updating parent state prematurely
  const handleLocationChange = (newValue) => {
    if (newValue) {
      setInternalTask(prev => ({
        ...prev,
        location: newValue,
        lat: locationCoordinates[newValue].lat,
        lon: locationCoordinates[newValue].lon
      }));
    } else {
      setInternalTask(prev => ({
        ...prev,
        location: '',
        lat: null,
        lon: null
      }));
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Dialog 
        open={open} 
        onClose={onClose} 
        fullWidth 
        maxWidth="md"
        sx={{
          '& .MuiBackdrop-root': {
            backgroundColor: 'rgba(255, 255, 255, 0.3)',
            backdropFilter: 'blur(5px)',
          },
          '& .MuiDialog-paper': {
            padding: '4px',
            p: '10px',
            height: '80%',
            maxHeight: 'none',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderRadius: '30px',
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.15)',
          },
        }}
      >
        <DialogTitle sx={{ 
          pb: 3,
          fontSize: '24px',
          fontWeight: 'bold',
          borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
          color: '#333',
          mb: '20px',
        }}>
          Edit Task
          <IconButton 
            onClick={onClose} 
            sx={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              cursor: 'pointer',
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            p: 3,
            flex: 1,
            overflow: 'auto',
          }}
        >
          <Box 
            component="form" 
            sx={{ 
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              height: '100%',
            }}
          >
            <Grid container spacing={4}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <Autocomplete
                    options={availableTasks.map((t) => t.task_name)}
                    renderInput={(params) => 
                      <TextField {...params} label="Select Task" size="medium" />
                    }
                    value={internalTask?.task_name || ''}
                    onChange={(_, newValue) => handleTaskNameChange(newValue)}
                  />
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={6}>
                <DateSelector 
                  selectedDate={selectedDate} 
                  setSelectedDate={setSelectedDate} 
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TimeSelector
                  selectedTime={selectedTime}
                  setSelectedTime={setSelectedTime}
                  selectedDate={selectedDate}
                  setHasInteractedWithTime={setHasInteractedWithTime}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <Autocomplete
                    options={Object.keys(locationCoordinates)}
                    renderInput={(params) => 
                      <TextField {...params} label="Select Location" size="medium" />
                    }
                    value={internalTask?.location || ''}
                    onChange={(_, newValue) => handleLocationChange(newValue)}
                  />
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>

        <DialogActions>
          <Box sx={{ width: '100%', px: 3, pb: 3 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleUpdate}
              sx={{
                backgroundColor: '#48ccb4',
                color: 'white',
                borderRadius: '9999px',
                py: 1.9,
                mb: 1,
                textTransform: 'none',
                fontSize: '15px',
              }}
            >
              Edit
            </Button>
            <Button
              fullWidth
              variant="contained"
              onClick={onClose}
              sx={{
                bgcolor: 'rgb(243, 244, 246)',
                color: 'black',
                borderRadius: '9999px',
                py: 1.9,
                textTransform: 'none',
                fontSize: '15px',
                '&:hover': {
                  bgcolor: 'rgb(229, 231, 235)',
                },
                boxShadow: 'none',
              }}
            >
              Cancel
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
};

export default EditTaskDialog;