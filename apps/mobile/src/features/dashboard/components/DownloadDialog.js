import React from 'react';
import { 
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  IconButton,
  CircularProgress
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';

const DownloadDialog = ({ 
  open, 
  onClose, 
  onDownload, 
  isDownloading 
}) => {
  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: '16px',
          padding: '8px',
          maxWidth: '90%',
          width: '400px'
        }
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight="bold">Download Offline Data</Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Download weather data for offline use. This will allow you to access weather information and recommendations even when you have no internet connection.
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          • The download may take a few moments depending on your connection speed.
        </Typography>
        <Typography variant="body2" color="text.secondary">
          • Make sure you have enough storage space on your device.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ padding: '16px', display: 'flex', justifyContent: 'center' }}>
        <Button 
          onClick={onClose}
          sx={{ 
            borderRadius: '24px',
            width: '120px',
            textTransform: 'none',
            color: '#48ccb4',
            border: '1px solid #48ccb4',
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={onDownload}
          disabled={isDownloading}
          sx={{ 
            backgroundColor: '#48ccb4',
            borderRadius: '24px',
            width: '120px',
            textTransform: 'none',
            fontWeight: 'bold',
            '&:hover': {
              backgroundColor: '#40b8a5',
            }
          }}
          startIcon={isDownloading ? <CircularProgress size={20} color="inherit" /> : null}
        >
          {isDownloading ? 'Downloading...' : 'Download'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DownloadDialog;