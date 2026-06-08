import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  Typography, 
  Box,
  IconButton,
  Paper,
  useMediaQuery,
  useTheme
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MapIcon from '@mui/icons-material/Map';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import dayjs from 'dayjs';

const TaskDetailsDialog = ({ open, task, location, selectedDate, selectedTime, onClose }) => {
  const theme = useTheme();
  const isXsScreen = useMediaQuery(theme.breakpoints.down('sm'));
  
  if (!task) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: isXsScreen ? 2 : 4,
          background: 'transparent',
          boxShadow: 'none',
          margin: isXsScreen ? '16px' : '32px',
          width: isXsScreen ? 'calc(100% - 32px)' : undefined
        }
      }}
    >
      <Paper 
        elevation={6} 
        sx={{
          borderRadius: isXsScreen ? 2 : 4,
          overflow: 'hidden',
          background: 'linear-gradient(145deg, #E6F3E6 0%, #C5E1C5 100%)',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            p: isXsScreen ? 1.5 : 2,
            background: 'linear-gradient(90deg, #2E8B57 0%, #3CB371 100%)',
            color: 'white'
          }}
        >
          <Typography 
            variant={isXsScreen ? "subtitle1" : "h6"} 
            fontWeight={600}
            sx={{ 
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: 'calc(100% - 40px)' // Make room for close button
            }}
          >
            {task.task_name}
          </Typography>
          <IconButton 
            onClick={onClose} 
            size={isXsScreen ? "small" : "medium"}
            sx={{ color: 'white' }}
          >
            <CloseIcon fontSize={isXsScreen ? "small" : "medium"} />
          </IconButton>
        </Box>
        
        <DialogContent 
          sx={{ 
            px: isXsScreen ? 2 : 3, 
            py: isXsScreen ? 1.5 : 2,
            overflowY: 'auto',
            flexGrow: 1
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: isXsScreen ? 1.5 : 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: isXsScreen ? 1 : 2 }}>
              <MapIcon sx={{ color: '#2E8B57', mt: 0.25, flexShrink: 0 }} />
              <Typography 
                variant={isXsScreen ? "body2" : "body1"} 
                color="text.secondary"
                sx={{ 
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                }}
              >
                {task.storedLocation || location}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: isXsScreen ? 1 : 2 }}>
              <EventIcon sx={{ color: '#2E8B57', flexShrink: 0 }} />
              <Typography 
                variant={isXsScreen ? "body2" : "body1"} 
                color="text.secondary"
              >
                {task.storedDate || selectedDate}
              </Typography>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: isXsScreen ? 1 : 2 }}>
              <AccessTimeIcon sx={{ color: '#2E8B57', flexShrink: 0 }} />
              <Typography 
                variant={isXsScreen ? "body2" : "body1"} 
                color="text.secondary"
              >
                {dayjs(task.storedTime || selectedTime, 'HH:mm').format('h:mm A')}
              </Typography>
            </Box>
          </Box>

          <Box mt={isXsScreen ? 2 : 3}>
            <Typography 
              variant={isXsScreen ? "body2" : "body1"} 
              sx={{ 
                color: 'text.primary',
                background: 'rgba(255,255,255,0.7)',
                borderRadius: isXsScreen ? 1.5 : 2,
                p: isXsScreen ? 1.5 : 2,
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                wordBreak: 'break-word',
                overflowWrap: 'break-word'
              }}
            >
              {task.details}
            </Typography>
          </Box>
        </DialogContent>
      </Paper>
    </Dialog>
  );
};

export default TaskDetailsDialog;