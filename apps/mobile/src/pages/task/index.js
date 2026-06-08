import React from 'react';
import { useState } from 'react';
import { Grid, Typography, CssBaseline, Button, FormHelperText } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import AddIcon from '@mui/icons-material/Add';
import Navbar from "@/components/Navbar";
import { useRouter } from 'next/router';
import AllScheduled from '@/features/task/components/scheduled';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@/styles/theme';

const gradientStyle = {
  padding: "20px",
  borderRadius: "5px"
};

const Tasks = () => {
  const router = useRouter();

  const handleAddNewTask = () => {
    router.push('/task/add');
  };

  return (
    <>
      <Navbar />
      <CssBaseline />
      <Grid container spacing={5} style={gradientStyle} mb={15} justifyContent={'center'}>
        <Grid item xs={12}>
          <Typography variant="h5" sx={{ textAlign: 'left' }}><strong>Schedule</strong></Typography>
        </Grid>

        <Grid item xs={12} md={12} align="center">
          <Button 
            onClick={handleAddNewTask} 
            variant="contained" 
            sx={{ 
              borderRadius: '20px', 
              bgcolor: '#48ccb4', 
              minWidth: '100%', 
              minHeight: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AddIcon sx={{ fontSize: '2rem' }}  />
          </Button>
          <FormHelperText sx={{ textAlign: 'center' }}>
            Click here to schedule your planned task
          </FormHelperText>
        </Grid>


        <Grid item xs={12}>
          <AllScheduled  />
        </Grid>
      </Grid>
    </>
  );
};

export default Tasks;