import { useEffect, useState } from 'react';

export const PAGES = { REGISTER: 'register', TREND: 'trend', BARELY: 'barely' };
export const SECTIONS = {
  PARTNERS: 'partners',
  MAP: 'map',
  GOODS: 'goods',
};

/**
 * The part of the address after "#" names either a page or a section of the home page.
 * `visit` changes on every navigation, so that going to the same place twice still counts.
 */
function readRoute(visit = 0) {
  const hash = window.location.hash.slice(1);
  const target = hash === 'timeline' ? PAGES.TREND : hash; // the timeline section moved there
  return {
    page: Object.values(PAGES).includes(target) ? target : null,
    section: Object.values(SECTIONS).includes(target) ? target : null,
    visit,
  };
}

export function navigateTo(target) {
  if (window.location.hash === `#${target}`) window.dispatchEvent(new Event('hashchange'));
  else window.location.hash = target;
}

export function useHashRoute() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHashChange = () => setRoute(({ visit }) => readRoute(visit + 1));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
