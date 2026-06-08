import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  Box, 
  Typography, 
  Slide, 
  IconButton, 
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  useMediaQuery,
  useTheme
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import CancelIcon from '@mui/icons-material/Cancel';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import CloudIcon from '@mui/icons-material/Cloud';
import AirIcon from '@mui/icons-material/Air';
import CompressIcon from '@mui/icons-material/Compress';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import dayjs from 'dayjs';

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const TaskFeasibilityResultDialog = ({ 
  open, 
  onClose, 
  isFeasible, 
  selectedTask, 
  selectedLocation, 
  selectedDate, 
  selectedTime, 
  resultMessage,
  failedCriteria = []
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Updated time formatting to handle 'Now' case
  const formattedTime = selectedTime === 'Now' 
    ? 'Now' 
    : dayjs(`${dayjs().format('YYYY-MM-DD')} ${selectedTime}`).format('hh:mm A');
    
  // Icon mapping for different weather conditions
  const getIconForFailedCriterion = (message) => {
    if (message.toLowerCase().includes('temperature')) return <ThermostatIcon color="error" />;
    if (message.toLowerCase().includes('humidity')) return <WaterDropIcon color="error" />;
    if (message.toLowerCase().includes('cloud')) return <CloudIcon color="error" />;
    if (message.toLowerCase().includes('wind')) return <AirIcon color="error" />;
    if (message.toLowerCase().includes('pressure')) return <CompressIcon color="error" />;
    if (message.toLowerCase().includes('weather')) return <ThunderstormIcon color="error" />;
    return <CancelIcon color="error" />;
  };

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      fullScreen={isMobile} // Use fullScreen on mobile devices
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 7,
          boxShadow: '0 12px 24px rgba(0,0,0,0.08)',
          position: 'relative',
          height: isMobile ? '100%' : 'auto',
          display: 'flex',
          flexDirection: 'column'
        }
      }}
    >
      {/* Sticky top bar with title and close button */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 2,
          borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
          position: 'sticky',
          top: 0,
          bgcolor: 'background.paper',
          zIndex: 10,
          borderTopLeftRadius: isMobile ? 0 : 7,
          borderTopRightRadius: isMobile ? 0 : 7,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Task Suitability Result
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: (theme) => theme.palette.grey[500]
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <DialogContent
        sx={{
          p: 2,
          overflowY: 'auto',
          flex: 1,
          pb: isMobile ? 80 : 2, // Add bottom padding for sticky button on mobile
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            textAlign: 'center',
            gap: 3,
            width: '100%',
          }}
        >
          {isFeasible ? (
            <CheckCircleOutlineIcon 
              sx={{ 
                fontSize: isMobile ? 60 : 80, 
                color: 'success.main',
                mb: 1 
              }} 
            />
          ) : (
            <ErrorOutlineIcon 
              sx={{ 
                fontSize: isMobile ? 60 : 80, 
                color: 'warning.main', 
                mb: 1 
              }} 
            />
          )}

          <Typography 
            variant={isMobile ? "h6" : "h5"} 
            sx={{ 
              fontWeight: 600, 
              color: 'text.primary',
              mb: 2
            }}
          >
            {isFeasible ? 'Task is recommended' : 'Task is not recommended'}
          </Typography>

          <Box 
            sx={{ 
              width: '100%', 
              display: 'grid', 
              gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
              gap: 2,
              mb: 2,
              p: 2,
              bgcolor: 'grey.50',
              borderRadius: 2
            }}
          >
            {[{ label: 'Task', value: selectedTask },
              { label: 'Location', value: selectedLocation },
              { label: 'Date', value: dayjs(selectedDate).format('MM/DD/YYYY') },
              { label: 'Time', value: formattedTime }
            ].map(({ label, value }) => (
              <Box key={label} sx={{ mb: isMobile ? 1 : 0 }}>
                <Typography 
                  variant="caption" 
                  sx={{ 
                    display: 'block', 
                    color: 'text.secondary', 
                    mb: 0.5,
                    textTransform: 'uppercase'
                  }}
                >
                  {label}
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    fontWeight: 500, 
                    color: 'text.primary' 
                  }}
                >
                  {value}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box 
            sx={{ 
              width: '100%', 
              p: 2,
              bgcolor: isFeasible 
                ? 'rgba(76, 175, 80, 0.12)' 
                : 'rgba(255, 152, 0, 0.12)',
              color: isFeasible 
                ? 'success.dark' 
                : 'warning.dark',
              borderRadius: 2,
              textAlign: 'center'
            }}
          >
            <Typography 
              variant="body1" 
              sx={{ fontWeight: 500 }}
            >
              {resultMessage}
            </Typography>
          </Box>

          {/* Display failed criteria if task is not recommended */}
          {!isFeasible && failedCriteria.length > 0 && (
            <Box 
              sx={{ 
                width: '100%', 
                p: 2,
                bgcolor: 'rgba(239, 83, 80, 0.05)',
                borderRadius: 2,
                textAlign: 'left',
                borderLeft: '4px solid #ef5350'
              }}
            >
              <Typography 
                variant="subtitle1" 
                sx={{ 
                  fontWeight: 600, 
                  mb: 2,
                  color: 'error.dark',
                  textAlign: 'center'
                }}
              >
                Unmet Weather Requirements
              </Typography>
              
              <Divider sx={{ mb: 2 }} />
              
              <List disablePadding>
                {failedCriteria.map((criterion, index) => (
                  <ListItem 
                    key={index} 
                    alignItems="flex-start"
                    sx={{ 
                      mb: 1.5,
                      pb: 1.5,
                      borderBottom: index < failedCriteria.length - 1 ? '1px dashed rgba(0,0,0,0.1)' : 'none',
                      flexDirection: isMobile ? 'column' : 'row',
                      alignItems: isMobile ? 'flex-start' : 'center',
                    }}
                  >
                    <ListItemIcon 
                      sx={{ 
                        minWidth: isMobile ? 'auto' : 40,
                        mb: isMobile ? 1 : 0
                      }}
                    >
                      {getIconForFailedCriterion(criterion.message)}
                    </ListItemIcon>
                    <ListItemText 
                      primary={criterion.message} 
                      primaryTypographyProps={{ 
                        variant: 'body2',
                        color: 'text.primary',
                        fontWeight: 500
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </Box>
      </DialogContent>

      {/* Sticky footer with close button */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          p: 2,
          bgcolor: 'background.paper',
          borderTop: '1px solid rgba(0, 0, 0, 0.12)',
          zIndex: 10,
          display: isMobile ? 'block' : 'none', // Only show on mobile
        }}
      >
        <Button
          fullWidth
          variant="contained"
          onClick={onClose}
          sx={{
            backgroundColor: '#48ccb4',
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
          Close
        </Button>
      </Box>

      {/* Non-sticky close button for desktop */}
      {!isMobile && (
        <Box sx={{ p: 2, mt: 'auto' }}>
          <Button
            fullWidth
            variant="contained"
            onClick={onClose}
            sx={{
              backgroundColor: '#48ccb4',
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
            Close
          </Button>
        </Box>
      )}
    </Dialog>
  );
};

export default TaskFeasibilityResultDialog;