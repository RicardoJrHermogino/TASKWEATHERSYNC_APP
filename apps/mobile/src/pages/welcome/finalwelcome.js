import React, { useState, useEffect } from 'react';
import { Container, Typography, Button, CssBaseline, Box, Stack, useMediaQuery, useTheme } from '@mui/material';
import { WbSunny, CloudQueue, CalendarMonth, Map } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';

const WelcomeFeatures = () => {
  const [isClient, setIsClient] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handleGetStartedClick = () => {
    setIsExiting(true);
    setTimeout(() => {
      router.push('/dashboard');
    }, 250);
  };

  const features = [
    {
      icon: <WbSunny sx={{ width: 28, height: 28, color: '#FFB800' }} />,
      title: "Weather Integration",
      description: "Real-time and 5 days future weather updates to optimize your farming plan"
    },
    {
      icon: <CalendarMonth sx={{ width: 28, height: 28, color: '#2196F3' }} />,
      title: "Task Recommendations",
      description: "Task recommendations based on weather patterns"
    },
    {
      icon: <CloudQueue sx={{ width: 28, height: 28, color: '#757575' }} />,
      title: "Weather Alerts",
      description: "Get notified about weather changes affecting your tasks"
    },
    {
      icon: <Map sx={{ width: 28, height: 28, color: '#4CAF50' }} />,
      title: "Weather Map Visualization",
      description: "Interactive weather map to visualize weather forecasts"
    },
  ];

  return (
    <>
      <CssBaseline />
      <Container 
        maxWidth="sm" 
        sx={{
          height: '100vh', // Use height instead of minHeight
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 1, sm: 2 }, // Less padding on mobile
        }}
      >
        {isClient && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={isExiting ? { x: -1000, opacity: 0 } : { opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ width: '100%', height: '100%' }}
            >
              <Stack
                spacing={isMobile ? 2 : 3}
                sx={{
                  height: '100%', // Use height instead of minHeight
                  py: { xs: 2, sm: 4 },
                  px: { xs: 1, sm: 2 },
                  justifyContent: 'space-between',
                }}
              >
                {/* Header Section */}
                <Box sx={{ pt: { xs: 1, sm: 2 } }}>
                  <Typography 
                    variant="h5" 
                    align="center"
                    sx={{
                      fontSize: {
                        xs: '1.25rem',
                        sm: '1.75rem',
                        md: '2rem'
                      },
                      fontWeight: 'bold'
                    }}
                  >
                    Smart Features for Smart Farming
                  </Typography>
                </Box>

                {/* Features Section */}
                <Box 
                  sx={{ 
                    flex: 1,
                    overflow: 'auto',
                    maxHeight: { xs: 'calc(100vh - 190px)', sm: 'unset' },
                    my: { xs: 1, sm: 2 }
                  }}
                >
                  <Stack spacing={isMobile ? 2 : 3}>
                    {features.map((feature, index) => (
                      <motion.div
                        key={feature.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.15 }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: { xs: 2, sm: 3 },
                            p: { xs: 1.5, sm: 2 },
                            borderRadius: 2,
                            bgcolor: 'background.paper',
                            boxShadow: 1,
                            height: { xs: 'auto', sm: '110px' },
                            minHeight: { xs: '90px', sm: '110px' },
                          }}
                        >
                          <Box sx={{ 
                            p: { xs: 1.2, sm: 1.5 },
                            borderRadius: '50%',
                            bgcolor: 'grey.50',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}>
                            {feature.icon}
                          </Box>
                          <Box>
                            <Typography 
                              variant="h6" 
                              sx={{ 
                                mb: 0.5, 
                                fontSize: { xs: '0.95rem', sm: '1.15rem' } 
                              }}
                            >
                              {feature.title}
                            </Typography>
                            <Typography 
                              variant="body2" 
                              color="text.secondary"
                              sx={{ 
                                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                                lineHeight: 1.4 
                              }}
                            >
                              {feature.description}
                            </Typography>
                          </Box>
                        </Box>
                      </motion.div>
                    ))}
                  </Stack>
                </Box>

                {/* Footer Section - Fixed at bottom */}
                <Stack 
                  spacing={2} 
                  sx={{ 
                    mt: { xs: 1, sm: 2 },
                    pb: { xs: 2, sm: 3 },
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: 'white',
                    zIndex: 2
                  }}
                >
                  <Typography 
                    variant="body2" 
                    align="center"
                    sx={{ 
                      color: 'text.secondary',
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  >
                    TaskWeatherSync: Empowering Your Farm with Smart Technology
                  </Typography>
                  
                  <Button 
                    variant="contained" 
                    fullWidth 
                    onClick={handleGetStartedClick}
                    sx={{
                      borderRadius: '40px',
                      fontWeight: 'bold',
                      height: { xs: '50px', sm: '70px', md: '70px' },
                      backgroundColor: "black",
                      '&:hover': {
                        backgroundColor: '#333'
                      }
                    }}
                  >
                    Get Started
                  </Button>
                </Stack>
              </Stack>
            </motion.div>
          </AnimatePresence>
        )}
      </Container>
    </>
  );
};

export default WelcomeFeatures;