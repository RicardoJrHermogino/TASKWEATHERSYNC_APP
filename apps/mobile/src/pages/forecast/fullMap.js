import React from 'react';
import WeatherMap from "@/components/WeatherMap";
import { Grid, IconButton } from '@mui/material';
import Navbar from "@/components/Navbar";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useRouter } from 'next/router';

const FullMap = () => {
  const router = useRouter();

  const handleBack = () => {
    router.push("/forecast");
  };

  return (
    <Grid
      container
      direction="column"
      sx={{
        height: '100vh',
        width: '100%',
        margin: 0,
        padding: 0,
        position: 'relative',
      }}
    >
      {/* Back Icon in the top-left corner */}
      <Grid item sx={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
      }}>
        <IconButton 
          onClick={handleBack} 
          sx={{ 
            backgroundColor: 'white', 
            borderRadius: '50%',
            boxShadow: '0px 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <ArrowBackIcon sx={{ fontSize: 25, color: 'black' }} />
        </IconButton>
      </Grid>

      {/* Navbar */}
      <Navbar />

      {/* Weather Map Container */}
      <Grid item xs={12} sx={{ 
        height: 'calc(100% - 64px)', // Adjust height based on navbar height
        position: 'relative'  // Important for absolute positioning of children
      }}>
        <WeatherMap />
      </Grid>
    </Grid>
  );
};

export default FullMap;