import { useEffect, useRef } from 'react';
import api from '../services/api';
import { getVisitorKey } from '../utils/visitor';

export function useWatchTracker(resourceType, resourceId, enabled = true) {
  const lastTick = useRef(Date.now());

  useEffect(() => {
    if (!enabled || !resourceType || !resourceId) return undefined;
    lastTick.current = Date.now();
    let active = true;

    const flush = (useBeacon = false) => {
      if (!active) return;
      const seconds = Math.round((Date.now() - lastTick.current) / 1000);
      if (seconds < 5) return;
      lastTick.current = Date.now();
      const payload = { resourceType, resourceId, seconds: Math.min(seconds, 3600) };
      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon(
          `${import.meta.env.VITE_API_URL || '/api'}/public/watch`,
          new Blob([JSON.stringify(payload)], { type: 'application/json' })
        );
      } else {
        api.post('/public/watch', payload, { keepalive: true }).catch(() => {});
      }
    };

    const interval = window.setInterval(() => flush(false), 20000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush(true);
    };
    window.addEventListener('visibilitychange', onVisibility);

    return () => {
      active = true;
      flush(true);
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('visibilitychange', onVisibility);
    };
  }, [resourceType, resourceId, enabled]);
}

export async function toggleResourceLike(item) {
  const response = await api.post('/public/likes/toggle', {
    resourceType: item.resourceType,
    resourceId: item.id,
    visitorKey: getVisitorKey()
  });
  return response.data;
}
