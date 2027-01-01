'use client';

import { useEffect } from 'react';

export function ServiceWorker() {
  useEffect(() => {
    // A browser that refuses the worker still runs the store as an ordinary website.
    navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
