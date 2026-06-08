import { useEffect, useState } from 'react';
import { getBrowserOnlineStatus } from './networkStatus';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(getBrowserOnlineStatus);

  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(getBrowserOnlineStatus());
    };

    updateOnlineStatus();
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  return isOnline;
}
