import { useCallback, useSyncExternalStore } from 'react';

export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
export const useReducedMotion = () => useMediaQuery(REDUCED_MOTION);

/** For code that runs outside a component's render, such as scrolling. */
export const scrollBehavior = () =>
  window.matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth';
