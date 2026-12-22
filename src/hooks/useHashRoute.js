import { useEffect, useState } from 'react';

export const PAGES = {
  REGISTER: 'register',
  COMMODITIES: 'commodities',
  TREND: 'trend',
  BARELY: 'barely',
};
export const SECTIONS = {
  PARTNERS: 'partners',
  MAP: 'map',
};

/** Home sections that became pages, so that old links still arrive. */
const MOVED_SECTIONS = { timeline: PAGES.TREND, goods: PAGES.COMMODITIES };

/**
 * The part of the address after "#" names either a page or a section of the home page.
 * `visit` changes on every navigation, so that going to the same place twice still counts.
 */
function readRoute(visit = 0) {
  const hash = window.location.hash.slice(1);
  const target = MOVED_SECTIONS[hash] ?? hash;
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
