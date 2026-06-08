import React from 'react';
import { 
  Grid, 
  Box, 
  Typography, 
  Alert,
  Paper,
  Chip,
  Divider
} from '@mui/material';
import { 
  WbSunny as SunIcon,
  StarRate as RankIcon,
  Air as WindIcon,
  WaterDrop as HumidityIcon,
  Thermostat as TemperatureIcon,
  AccessTime as ClockIcon
} from '@mui/icons-material';
import { WeatherIcon } from './WeatherIcon';

export const IntervalWeatherSummary = ({ interval, onTaskClick }) => {
  return (
    <Box sx={{ 
      backgroundColor: 'white', 
      borderRadius: '16px', 
      p: 0, 
      boxShadow: 'rgba(149, 157, 165, 0.1) 0px 8px 24px',
      overflow: 'hidden',
      mb: 3 
    }}>
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          p: 3,
          background: 'linear-gradient(135deg, rgba(72, 204, 180, 0.08) 0%, rgba(72, 204, 180, 0.14) 100%)',
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          borderRadius: '12px',
          py: 1,
          px: 2,
          boxShadow: 'rgba(72, 204, 180, 0.12) 0px 2px 8px'
        }}>
          <ClockIcon sx={{ color: '#48CCB4', mr: 1, fontSize: 20 }} />
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 700,
              color: '#333',
              letterSpacing: '-0.5px'
            }}
          >
            {interval.time}
          </Typography>
        </Box>
        <Box sx={{ 
          backgroundColor: 'white', 
          p: 1.5, 
          borderRadius: '12px',
          boxShadow: 'rgba(72, 204, 180, 0.15) 0px 4px 12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <WeatherIcon weatherId={interval.weather.weather[0].id} />
        </Box>
      </Box>

      <Box sx={{ p: 3 }}>
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={4}>
            <Box 
              sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                backgroundColor: 'white',
                borderRadius: '12px',
                p: 2,
                boxShadow: 'rgba(72, 204, 180, 0.08) 0px 4px 12px',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 'rgba(72, 204, 180, 0.15) 0px 8px 16px',
                }
              }}
            >
              <TemperatureIcon sx={{ color: '#48CCB4', fontSize: 24 }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  mt: 1, 
                  fontWeight: 700,
                  color: '#333' 
                }}
              >
                {`${interval.weather.main.temp}°C`}
              </Typography>
              <Typography 
                variant="caption" 
                sx={{
                  color: 'rgba(0,0,0,0.6)',
                  fontWeight: 500,
                  letterSpacing: '0.5px',
                  fontSize: '0.675rem'
                }}
              >
                TEMP
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={4}>
            <Box 
              sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                backgroundColor: 'white',
                borderRadius: '12px',
                p: 2,
                boxShadow: 'rgba(72, 204, 180, 0.08) 0px 4px 12px',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 'rgba(72, 204, 180, 0.15) 0px 8px 16px',
                }
              }}
            >
              <HumidityIcon sx={{ color: '#48CCB4', fontSize: 24 }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  mt: 1, 
                  fontWeight: 700,
                  color: '#333' 
                }}
              >
                {`${interval.weather.main.humidity}%`}
              </Typography>
              <Typography 
                variant="caption" 
                sx={{
                  color: 'rgba(0,0,0,0.6)',
                  fontWeight: 500,
                  letterSpacing: '0.5px',
                  fontSize: '0.675rem'
                }}
              >
                HUMIDITY
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={4}>
            <Box 
              sx={{ 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                backgroundColor: 'white',
                borderRadius: '12px',
                p: 2,
                boxShadow: 'rgba(72, 204, 180, 0.08) 0px 4px 12px',
                transition: 'all 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 'rgba(72, 204, 180, 0.15) 0px 8px 16px',
                }
              }}
            >
              <WindIcon sx={{ color: '#48CCB4', fontSize: 24 }} />
              <Typography 
                variant="h6" 
                sx={{ 
                  mt: 1, 
                  fontWeight: 700,
                  color: '#333' 
                }}
              >
                {`${interval.weather.wind.speed}`}
              </Typography>
              <Typography 
                variant="caption" 
                sx={{
                  color: 'rgba(0,0,0,0.6)',
                  fontWeight: 500,
                  letterSpacing: '0.5px',
                  fontSize: '0.675rem'
                }}
              >
                WIND
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {interval.tasks.length === 0 ? (
          <Alert 
            severity="info" 
            icon={false}
            sx={{ 
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(72, 204, 180, 0.05) 0%, rgba(72, 204, 180, 0.1) 100%)',
              color: '#48CCB4',
              fontWeight: 500,
              border: 'none',
              py: 2,
              px: 3,
              boxShadow: 'rgba(72, 204, 180, 0.08) 0px 4px 12px',
            }}
          >
            No tasks recommended for this time interval.
          </Alert>
        ) : (
          <Box>
            <Typography 
              variant="subtitle2" 
              sx={{ 
                mb: 2.5, 
                color: '#48CCB4', 
                fontWeight: 600,
                letterSpacing: '0.5px',
                fontSize: '0.75rem',
                pl: 1
              }}
            >
              RECOMMENDED TASKS
            </Typography>
            {interval.tasks.map((task) => (
              <Paper 
                key={task.task_id} 
                elevation={0} 
                onClick={() => onTaskClick(task)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onTaskClick(task);
                  }
                }}
                sx={{ 
                  p: 0, 
                  mb: 2, 
                  display: 'flex', 
                  flexDirection: 'column',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid rgba(72, 204, 180, 0.15)',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
                  boxShadow: 'rgba(149, 157, 165, 0.08) 0px 4px 12px',
                  overflow: 'hidden',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: 'rgba(72, 204, 180, 0.15) 0px 8px 20px',
                    borderColor: 'rgba(72, 204, 180, 0.3)'
                  },
                  '&:focus': {
                    outline: 'none',
                    boxShadow: '0 0 0 2px #48ccb4',
                  }
                }}
              >
                <Box sx={{ 
                  p: 2.5,
                  borderLeft: task.rank <= 3 ? '4px solid #48CCB4' : 'none'
                }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography 
                      variant="subtitle1" 
                      sx={{ 
                        fontWeight: 700, 
                        color: '#333',
                        fontSize: '1rem',
                        letterSpacing: '-0.3px'
                      }}
                    >
                      {task.task_name}
                    </Typography>
                    <Box 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center',
                        backgroundColor: task.rank <= 3 ? 'rgba(72, 204, 180, 0.08)' : 'rgba(0,0,0,0.03)',
                        borderRadius: '20px',
                        py: 0.5,
                        px: 1.2
                      }}
                    >
                      <RankIcon 
                        sx={{ 
                          color: task.rank === 1 ? '#48CCB4' : 
                                task.rank === 2 ? '#66D4C3' : 
                                task.rank === 3 ? '#7FDCD0' : 
                                'rgba(0,0,0,0.3)',
                          mr: 0.5,
                          fontSize: 16
                        }} 
                      />
                      <Typography 
                        variant="caption" 
                        sx={{ 
                          fontWeight: 600, 
                          color: task.rank <= 3 ? '#48ccb4' : 'rgba(0,0,0,0.5)',
                          fontSize: '0.7rem'
                        }}
                      >
                        Top {task.rank}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography 
                    variant="body2" 
                    sx={{
                      color: 'rgba(0,0,0,0.6)',
                      mb: 2,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.5
                    }}
                  >
                    {task.description}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Chip 
                      label={`Match: ${Math.round(task.weatherMatchScore * 100)}%`} 
                      size="small"
                      sx={{ 
                        borderRadius: '8px', 
                        fontWeight: 600,
                        color: task.weatherMatchScore > 0.7 ? '#48ccb4' : 'rgba(0,0,0,0.6)',
                        backgroundColor: task.weatherMatchScore > 0.7 ? 'rgba(72, 204, 180, 0.08)' : 'rgba(0,0,0,0.04)',
                        border: 'none',
                        '.MuiChip-label': {
                          px: 1.5
                        }
                      }}
                    />
                  </Box>
                </Box>
              </Paper>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default IntervalWeatherSummary;