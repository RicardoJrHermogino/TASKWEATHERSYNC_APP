import React, { useState } from 'react';
import { Grid, Typography, Paper, IconButton, Accordion, AccordionSummary, AccordionDetails, Divider } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const WeatherIconLegend = () => {
  const [isOpen, setIsOpen] = useState(false);

  // OpenWeatherMap icons grouped by weather category
  const weatherIconGroups = [
    {
      groupName: "Clear",
      icons: [
        { icon: '01d', code: 800, description: 'Clear sky (day)' },
        { icon: '01n', code: 800, description: 'Clear sky (night)' }
      ]
    },
    {
      groupName: "Clouds",
      icons: [
        { icon: '02d', code: 801, description: 'Few clouds: 11-25% (day)' },
        { icon: '02n', code: 801, description: 'Few clouds: 11-25% (night)' },
        { icon: '03d', code: 802, description: 'Scattered clouds: 25-50% (day)' },
        { icon: '03n', code: 802, description: 'Scattered clouds: 25-50% (night)' },
        { icon: '04d', code: 803, description: 'Broken clouds: 51-84% (day)' },
        { icon: '04n', code: 803, description: 'Broken clouds: 51-84% (night)' },
        { icon: '04d', code: 804, description: 'Overcast clouds: 85-100% (day)' },
        { icon: '04n', code: 804, description: 'Overcast clouds: 85-100% (night)' }
      ]
    },
    {
      groupName: "Thunderstorm",
      icons: [
        { icon: '11d', code: '200-232', description: 'Thunderstorm' }
      ]
    },
    {
      groupName: "Drizzle",
      icons: [
        { icon: '09d', code: '300-321', description: 'Drizzle' }
      ]
    },
    {
      groupName: "Rain",
      icons: [
        { icon: '10d', code: '500-504', description: 'Rain (day)' },
        { icon: '10n', code: '500-504', description: 'Rain (night)' },
        { icon: '13d', code: 511, description: 'Freezing rain' },
        { icon: '09d', code: '520-531', description: 'Shower rain' }
      ]
    },
    {
      groupName: "Snow",
      icons: [
        { icon: '13d', code: '600-622', description: 'Snow' }
      ]
    },
    {
      groupName: "Atmosphere",
      icons: [
        { icon: '50d', code: '701-781', description: 'Mist, fog, dust, etc.' }
      ]
    }
  ];

  const toggleLegend = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div style={{ position: 'absolute', bottom: '20px', right: '20px', zIndex: 10 }}>
      {!isOpen ? (
        <IconButton 
          onClick={toggleLegend} 
          sx={{ 
            backgroundColor: 'white', 
            borderRadius: '50%',
            boxShadow: '0px 2px 4px rgba(0,0,0,0.2)',
            '&:hover': {
              backgroundColor: '#f5f5f5'
            }
          }}
        >
          <InfoIcon sx={{ fontSize: 25, color: '#1976d2' }} />
        </IconButton>
      ) : (
        <Paper 
          elevation={3} 
          sx={{ 
            padding: 2, 
            maxWidth: '320px',
            maxHeight: '500px',
            overflow: 'auto'
          }}
        >
          <Grid container spacing={1}>
            <Grid item xs={10}>
              <Typography variant="h6">Weather Icons Legend</Typography>
            </Grid>
            <Grid item xs={2} sx={{ textAlign: 'right' }}>
              <IconButton onClick={toggleLegend} size="small">
                <CloseIcon />
              </IconButton>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                The icons on the map indicate current weather conditions at each location.
              </Typography>
            </Grid>
            
            {weatherIconGroups.map((group, groupIndex) => (
              <Grid item xs={12} key={groupIndex}>
                <Accordion 
                  disableGutters 
                  elevation={0} 
                  sx={{ 
                    '&:before': { display: 'none' },
                    backgroundColor: 'transparent'
                  }}
                >
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{ 
                      backgroundColor: 'rgba(0,0,0,0.03)', 
                      borderRadius: '4px',
                      '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' } 
                    }}
                  >
                    <Typography variant="subtitle2">{group.groupName}</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ p: 1 }}>
                    {group.icons.map((item, index) => (
                      <Grid container alignItems="center" key={index} sx={{ mb: 1, pl: 1 }}>
                        <Grid item xs={2}>
                          <img 
                            src={`https://openweathermap.org/img/wn/${item.icon}.png`} 
                            alt={item.description}
                            style={{ width: '35px', height: '35px' }}
                          />
                        </Grid>
                        <Grid item xs={10}>
                          <Typography variant="body2">
                            {item.description}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Code: {item.code}
                          </Typography>
                        </Grid>
                      </Grid>
                    ))}
                  </AccordionDetails>
                </Accordion>
                {groupIndex < weatherIconGroups.length - 1 && (
                  <Divider sx={{ my: 1 }} />
                )}
              </Grid>
            ))}
          </Grid>
        </Paper>
      )}
    </div>
  );
};

export default WeatherIconLegend;