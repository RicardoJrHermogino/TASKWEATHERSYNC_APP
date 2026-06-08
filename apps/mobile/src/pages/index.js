import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import CircularProgress from '@mui/material/CircularProgress';
import axios from 'axios';
import WelcomeDashboard from '@/pages/welcome';
import { getOrCreateUUID } from '@taskweathersync/shared';
import { Preferences } from '@capacitor/preferences';
import API_BASE_URL from '@/config/apiConfig';
import { useOnlineStatus } from '@/lib/useOnlineStatus';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default function Welcome() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [shouldShowWelcome, setShouldShowWelcome] = useState(false);
  const isOnline = useOnlineStatus();

  const updateActivity = useCallback(async (deviceId) => {
    try {
      await api.post('/api/devices/update_activity', { deviceId });
    } catch (error) {
      console.warn('Failed to update activity. Assuming offline mode.');
    }
  }, []);

  const checkDeviceExists = useCallback(async (deviceId) => {
    try {
      const { data } = await api.post('/api/devices/check_device', { deviceId });
      return data.exists;
    } catch (error) {
      console.warn('Failed to check device. Assuming offline mode.');
      return true;
    }
  }, []);

  const registerDevice = useCallback(async (deviceId) => {
    try {
      await api.post('/api/devices/register_device', { deviceId });
    } catch (error) {
      console.warn('Failed to register device. Assuming offline mode.');
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const checkUserStatus = async () => {
      try {
        const { value: userId } = await Preferences.get({ key: 'userId' });
        
        if (isOnline) {
          if (userId) {
            await updateActivity(userId);
            const deviceExists = await checkDeviceExists(userId);
            
            if (deviceExists) {
              router.push('/dashboard');
            } else {
              await registerDevice(userId);
              if (isMounted) {
                setShouldShowWelcome(true);
              }
            }
          } else {
            const newUserId = getOrCreateUUID();
            await Preferences.set({ key: 'userId', value: newUserId });
            
            await registerDevice(newUserId);
            await updateActivity(newUserId);
            if (isMounted) {
              setShouldShowWelcome(true);
            }
          }
        } else {
          if (userId) {
            router.push('/dashboard');
          } else {
            const newUserId = getOrCreateUUID();
            await Preferences.set({ key: 'userId', value: newUserId });
            if (isMounted) {
              setShouldShowWelcome(true);
            }
          }
        }
      } catch (error) {
        console.warn('Error in checkUserStatus. Assuming offline mode.', error);
        if (isMounted) {
          setShouldShowWelcome(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
  
    checkUserStatus();
    return () => {
      isMounted = false;
    };
  }, [checkDeviceExists, isOnline, registerDevice, router, updateActivity]);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </div>
    );
  }

  return shouldShowWelcome ? <WelcomeDashboard /> : null;
}
