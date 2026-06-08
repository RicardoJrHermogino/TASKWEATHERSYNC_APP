import React, { useState } from 'react';
import { 
  Grid, 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  IconButton, 
  alpha,
  Fade,
  CssBaseline,
  Collapse,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Button
} from '@mui/material';
import { 
  Edit, 
  DeleteOutline, 
  CheckCircleOutline, 
  CancelOutlined, 
  LocationOnOutlined, 
  AccessTimeOutlined,
  ExpandMore,
  ExpandLess,
  WarningAmber
} from '@mui/icons-material';
import dayjs from 'dayjs';
import { ThemeProvider } from '@mui/material/styles';
import theme from '@/styles/theme';

const TaskCard = ({task, onEdit, onDelete, feasibility}) => {
  const [expanded, setExpanded] = useState(false);
  
  const now = dayjs();
  const taskDateTime = dayjs(`${task.date}T${task.time}`);
  const isPast = taskDateTime.isBefore(now);
  
  // Status colors
  const statusColors = {
    past: theme.palette.grey[400],
    feasible: theme.palette.success.main,
    notFeasible: theme.palette.error.main
  };
  
  // Get status color
  const getStatusColor = () => {
    if (isPast) return statusColors.past;
    return feasibility.feasible ? statusColors.feasible : statusColors.notFeasible;
  };
  
  // Get status indicator
  const StatusIndicator = () => {
    if (isPast) return null;
    return feasibility.feasible ? 
      <CheckCircleOutline sx={{ fontSize: 16 }} /> : 
      <CancelOutlined sx={{ fontSize: 16 }} />;
  };
  
  // Get status text
  const getStatusText = () => {
    if (isPast) return "Past task";
    return feasibility.reason;
  };

  // Toggle expanded details
  const handleExpandClick = () => {
    setExpanded(!expanded);
  };

  // Check if we have weather details to display
  const hasDetails = feasibility?.details && feasibility.details.length > 0;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline/>
      <Grid item xs={12}>
        <Fade in={true} timeout={300}>
          <Card 
            sx={{
              borderRadius: '16px',
              border: '1px solid',
              borderColor: alpha(getStatusColor(), 0.2),
              boxShadow: `0 4px 12px ${alpha(getStatusColor(), 0.1)}`,
              backgroundColor: 'background.paper',
              position: 'relative',
              overflow: 'hidden',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 8px 20px ${alpha(getStatusColor(), 0.15)}`,
              }
            }}
            elevation={0}
          >
            {/* Status indicator bar */}
            <Box 
              sx={{ 
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '6px',
                backgroundColor: getStatusColor(),
              }}
            />
            
            <CardContent sx={{ p: 3, pl: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2.5 }}>
                <Typography 
                  variant="h6" 
                  sx={{ 
                    fontSize: '1.1rem', 
                    fontWeight: 700, 
                    color: isPast ? alpha(theme.palette.text.primary, 0.6) : theme.palette.text.primary,
                    pr: 2,
                    lineHeight: 1.3,
                  }}
                >
                  {task.task_name}
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  {!isPast && (
                    <IconButton
                      size="small"
                      onClick={() => onEdit(task)}
                      sx={{ 
                        color: theme.palette.text.secondary,
                        '&:hover': { 
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main
                        }
                      }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                  )}
                  <IconButton
                    size="small"
                    onClick={() => onDelete(task.sched_id)}
                    sx={{ 
                      color: theme.palette.text.secondary,
                      '&:hover': { 
                        backgroundColor: alpha(theme.palette.error.main, 0.1),
                        color: theme.palette.error.main
                      }
                    }}
                  >
                    <DeleteOutline fontSize="small" />
                  </IconButton>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box 
                    sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 32,
                      height: 32,
                      borderRadius: '8px',
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }}
                  >
                    <LocationOnOutlined sx={{ 
                      fontSize: '1.1rem', 
                      color: isPast ? alpha(theme.palette.primary.main, 0.5) : theme.palette.primary.main
                    }} />
                  </Box>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: isPast ? alpha(theme.palette.text.secondary, 0.7) : theme.palette.text.secondary, 
                      fontWeight: 500,
                      fontSize: '0.9rem'
                    }}
                  >
                    {task.location}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Box 
                    sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 32,
                      height: 32,
                      borderRadius: '8px',
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    }}
                  >
                    <AccessTimeOutlined sx={{ 
                      fontSize: '1.1rem', 
                      color: isPast ? alpha(theme.palette.primary.main, 0.5) : theme.palette.primary.main
                    }} />
                  </Box>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      color: isPast ? alpha(theme.palette.text.secondary, 0.7) : theme.palette.text.secondary, 
                      fontWeight: 500,
                      fontSize: '0.9rem'
                    }}
                  >
                    {dayjs(task.date).format('MMM DD, YYYY')} • {dayjs(`2024-01-01T${task.time}`).format('hh:mm A')}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ width: '100%' }}>
                {/* Status indicator */}
                <Box 
                  sx={{ 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 0.75,
                    backgroundColor: alpha(getStatusColor(), isPast ? 0.05 : 0.1),
                    borderRadius: '12px',
                    py: 1,
                    px: 1.5,
                    mt: 'auto'
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <StatusIndicator />
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: isPast ? alpha(statusColors.past, 0.9) : getStatusColor(),
                        fontWeight: 600,
                        fontSize: '0.8rem'
                      }}
                    >
                      {getStatusText()}
                    </Typography>
                  </Box>
                  
                  {/* Show expand button only if there are details and task is not feasible */}
                  {hasDetails && !feasibility.feasible && !isPast && (
                    <Button
                      size="small"
                      onClick={handleExpandClick}
                      sx={{ 
                        minWidth: 'auto', 
                        p: 0.5,
                        color: getStatusColor(),
                        '&:hover': {
                          backgroundColor: alpha(getStatusColor(), 0.1)
                        }
                      }}
                      endIcon={expanded ? <ExpandLess /> : <ExpandMore />}
                    >
                      {expanded ? 'Hide details' : 'View details'}
                    </Button>
                  )}
                </Box>
                
                {/* Weather details collapsible section */}
                {hasDetails && !isPast && (
                  <Collapse in={expanded} timeout="auto" unmountOnExit>
                    <List 
                      dense 
                      sx={{ 
                        mt: 1, 
                        pt: 1, 
                        pb: 0.5,
                        px: 1,
                        backgroundColor: alpha(getStatusColor(), 0.03),
                        borderRadius: '12px',
                        border: '1px solid',
                        borderColor: alpha(getStatusColor(), 0.1),
                      }}
                    >
                      {feasibility.details.map((detail, index) => (
                        <ListItem 
                          key={index} 
                          sx={{ 
                            py: 0.5,
                            '&:not(:last-child)': {
                              borderBottom: '1px solid',
                              borderColor: alpha(getStatusColor(), 0.08),
                            }
                          }}
                        >
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <WarningAmber fontSize="small" sx={{ color: getStatusColor() }} />
                          </ListItemIcon>
                          <ListItemText 
                            primary={
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontSize: '0.85rem',
                                  color: alpha(theme.palette.text.primary, 0.85)
                                }}
                              >
                                {detail}
                              </Typography>
                            } 
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Collapse>
                )}
              </Box>
            </CardContent>
          </Card>
        </Fade>
      </Grid>
    </ThemeProvider>
  );
};

export default TaskCard;