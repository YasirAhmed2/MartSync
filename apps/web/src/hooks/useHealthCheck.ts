import { useCallback, useEffect, useState } from 'react';
import type { HealthCheckData } from '@martsync/shared';
import { fetchApiHealth } from '../services/health.service';
import type { ConnectionState } from '../types';

export function useHealthCheck() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ConnectionState>('loading');
  const [health, setHealth] = useState<HealthCheckData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    fetchApiHealth(controller.signal)
      .then((data) => {
        if (!active) return;
        setHealth(data);
        setState('connected');
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        setHealth(null);
        setState('error');
        setErrorMessage(error instanceof Error ? error.message : 'Unable to reach MartSync API');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState('loading');
    setErrorMessage(null);
    setAttempt((current) => current + 1);
  }, []);

  return {
    state,
    health,
    errorMessage,
    retry,
  };
}
