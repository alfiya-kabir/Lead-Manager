// hooks/usePolling.ts
import { useCallback, useEffect, useRef } from 'react';

interface PollingOptions<T> {
  pollingCondition: boolean;
  pollingFunction: () => Promise<T>;
  successCondition: (data: T) => boolean;
  onSuccess: (data: T) => void;
  onError: (error: any) => void;
  interval?: number;
}

export const usePolling = <T>({
  pollingCondition,
  pollingFunction,
  successCondition,
  onSuccess,
  onError,
  interval = 10000
}: PollingOptions<T>) => {
  const pollingInterval = useRef<NodeJS.Timeout | null>(null);

  const stopPolling = useCallback(() => {
    if (pollingInterval.current) {
      clearInterval(pollingInterval.current);
      pollingInterval.current = null;
    }
  }, []);

  const checkStatus = useCallback(async () => {
    try {
      const data = await pollingFunction();
      
      if (successCondition(data)) {
        stopPolling();
        onSuccess(data);
      }
    } catch (error) {
      stopPolling();
      onError(error);
    }
  }, [pollingFunction, successCondition, onSuccess, onError, stopPolling]);

  useEffect(() => {
    if (pollingCondition) {
      // Check immediately
      checkStatus();
      
      // Then set up interval
      pollingInterval.current = setInterval(checkStatus, interval);
    } else {
      stopPolling();
    }

    return stopPolling;
  }, [pollingCondition, interval, checkStatus, stopPolling]);
};
