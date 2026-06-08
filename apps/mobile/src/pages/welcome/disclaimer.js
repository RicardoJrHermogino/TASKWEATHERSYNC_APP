import React, { useState, useEffect } from 'react';
import { Container, Typography, Button, CssBaseline, Box, Stack, Divider } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';

const DisclaimerPage = () => {
  const [isClient, setIsClient] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleContinueClick = () => {
    setIsExiting(true);
    setTimeout(() => {
      router.push('/welcome/finalwelcome');
    }, 250);
  };

  return (
    <>
      <CssBaseline />
      <Container 
        maxWidth="sm" 
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 3 }  // Add responsive padding
        }}
      >
        {isClient && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={isExiting ? { x: -1000, opacity: 0 } : { opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1 }}
              style={{ width: '100%' }}
            >
              <Stack
                spacing={3}  // Reduced spacing for mobile
                sx={{
                  minHeight: '100vh',
                  py: { xs: 3, sm: 4 },  // Responsive padding
                  px: { xs: 1, sm: 2 },  // Responsive padding
                  justifyContent: 'space-between'
                }}
              >
                {/* Header Section */}
                <Box sx={{ pt: { xs: 2, sm: 3 } }}>  {/* Added top padding for mobile */}
                  <Typography 
                    variant="h5" 
                    align="center"
                    sx={{
                      fontSize: {
                        xs: '1.3rem',
                        sm: '1.7rem',
                        md: '2.25rem'
                      },
                      fontWeight: 'bold'
                    }}
                  >
                    Disclaimer
                  </Typography>
                </Box>

                {/* Main Content Section */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    flex: 1,
                    padding: { xs: 2, sm: 3 },  // Responsive padding
                    backgroundColor: 'rgba(255,255,255,0.8)',
                    borderRadius: 5,
                    boxShadow: '0px 6px 12px rgba(0,0,0,0.2)',
                    my: { xs: 2, sm: 3 },  // Add vertical margin
                    maxHeight: { xs: '70vh', sm: 'none' },  // Limit height on mobile
                    overflowY: { xs: 'auto', sm: 'visible' }  // Enable scrolling if needed
                  }}
                >
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    align="center"
                    sx={{ 
                      fontWeight: 'bold', 
                      mb: 2,
                      fontSize: {
                        xs: '1.1rem',
                        sm: '1.25rem'
                      }
                    }}
                  >
                    Non-Governmental Application Notice
                  </Typography>
                  
                  <Divider sx={{ width: '100%', mb: 2 }} />
                  
                  <Typography 
                    paragraph 
                    align="left" 
                    sx={{ 
                      mb: 2,
                      fontSize: { xs: '0.9rem', sm: '1rem' }  // Smaller font on mobile
                    }}
                  >
                    <strong>TaskWeatherSync</strong> is a private application designed to assist coconut farmers with task management and weather synchronization. This application is:
                  </Typography>
                  
                  <Box sx={{ width: '100%', mb: 2 }}>
                    <Typography 
                      paragraph 
                      sx={{ 
                        mb: 1,
                        fontSize: { xs: '0.9rem', sm: '1rem' }  // Smaller font on mobile
                      }}
                    >
                      • <strong>NOT</strong> affiliated with any government agency, department, or office
                    </Typography>
                    <Typography 
                      paragraph 
                      sx={{ 
                        mb: 1,
                        fontSize: { xs: '0.9rem', sm: '1rem' }  // Smaller font on mobile
                      }}
                    >
                      • <strong>NOT</strong> an official agricultural or meteorological service
                    </Typography>
                    <Typography 
                      paragraph 
                      sx={{ 
                        mb: 1,
                        fontSize: { xs: '0.9rem', sm: '1rem' }  // Smaller font on mobile
                      }}
                    >
                      • <strong>NOT</strong> a replacement for official agricultural or weather advisories
                    </Typography>
                  </Box>
                  
                  <Typography 
                    paragraph 
                    align="left"
                    sx={{ 
                        fontSize: { xs: '0.9rem', sm: '1rem' }  // Smaller font on mobile
                    }}
                    >
                    Weather data is sourced from OpenWeatherMap&apos;s free API and should be verified with official meteorological services before making critical farming decisions. This is a proposed capstone project and not a commercial or official weather service.
                    {' '}
                    This application is specifically designed for use in <strong>Sorsogon Province, Philippines</strong>, covering all its municipalities. It is not applicable outside this region.
                    </Typography>

                </Box>

                {/* Footer Section */}
                <Stack spacing={2} sx={{ mb: { xs: 3, sm: 4 } }}>  {/* Added bottom margin */}
                  <Typography 
                    variant="body2" 
                    align="center"
                    sx={{ 
                      color: 'text.secondary',
                      fontSize: { xs: '0.8rem', sm: '0.875rem' }  // Smaller font on mobile
                    }}
                  >
                    By continuing, you acknowledge that you have read and understood this disclaimer.
                  </Typography>
                  
                  <Button 
                    variant="contained" 
                    fullWidth 
                    onClick={handleContinueClick}
                    sx={{
                      borderRadius: '40px',
                      fontWeight: 'bold',
                      height: { xs: '56px', sm: '70px' },  // Smaller height on mobile
                      backgroundColor: "black",
                      '&:hover': {
                        backgroundColor: '#333'
                      },
                      fontSize: { xs: '0.9rem', sm: '1rem' }  // Smaller font on mobile
                    }}
                  >
                    I Understand - Continue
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

export default DisclaimerPage;
