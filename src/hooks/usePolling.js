import { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';

export function usePolling({ collection, interval = 15000, enabled = true }) {
  const [hasNew, setHasNew] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const [latestTimestamp, setLatestTimestamp] = useState(null);
  const [lastCheck, setLastCheck] = useState(null);

  const checkForNewData = useCallback(async () => {
    if (!collection || !enabled) return;

    try {
      const response = await api.poll({ collection, since: latestTimestamp });

      if (response.hasNew) {
        setHasNew(true);
        setNewCount(prev => prev + response.newCount);
      }

      if (response.latestTimestamp) {
        setLatestTimestamp(response.latestTimestamp);
      }

      setLastCheck(new Date());
    } catch (error) {
      console.error('Polling error:', error);
    }
  }, [collection, latestTimestamp, enabled]);

  useEffect(() => {
    if (!enabled || !collection) return;

    checkForNewData();
    const intervalId = setInterval(checkForNewData, interval);

    return () => clearInterval(intervalId);
  }, [collection, interval, enabled, checkForNewData]);

  const dismissNotification = () => {
    setHasNew(false);
    setNewCount(0);
  };

  return { hasNew, newCount, lastCheck, dismissNotification, checkForNewData };
}

export default usePolling;