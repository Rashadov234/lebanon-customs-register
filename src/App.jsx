import { Activity, useEffect, useRef } from 'react';
import { DetailDrawer } from './components/DetailDrawer';
import { SiteFooter } from './components/SiteFooter';
import { SiteStrip } from './components/SiteStrip';
import { PAGES, useHashRoute } from './hooks/useHashRoute';
import { scrollBehavior } from './hooks/useMediaQuery';
import { BarelyTradedPage } from './pages/barely/BarelyTradedPage';
import { CommoditiesPage } from './pages/commodities/CommoditiesPage';
import { HomePage } from './pages/home/HomePage';
import { RegisterPage } from './pages/register/RegisterPage';
import { TrendPage } from './pages/trend/TrendPage';
import { useCustomsData } from './state/CustomsDataContext';
import { useExplorer } from './state/ExplorerContext';

const PAGE_COMPONENTS = {
  [PAGES.REGISTER]: RegisterPage,
  [PAGES.COMMODITIES]: CommoditiesPage,
  [PAGES.TREND]: TrendPage,
  [PAGES.BARELY]: BarelyTradedPage,
};

/** Scrolls to the top of a page, or to a section of the home page, after each navigation. */
function useScrollOnNavigation({ page, section, visit }, isReady) {
  const previousPage = useRef(page);
  useEffect(() => {
    if (!isReady) return;
    const cameFromPage = previousPage.current !== null;
    previousPage.current = page;
    if (section) {
      const isMovingWithinHome = visit > 0 && !cameFromPage;
      document
        .getElementById(section)
        ?.scrollIntoView({ behavior: isMovingWithinHome ? scrollBehavior() : 'auto' });
    } else if (page || cameFromPage) {
      window.scrollTo(0, 0);
    }
  }, [page, section, visit, isReady]);
}

export function App() {
  const route = useHashRoute();
  const { isReady, error } = useCustomsData();
  const { closeDetail } = useExplorer();
  useScrollOnNavigation(route, isReady);
  useEffect(closeDetail, [route, closeDetail]);

  return (
    <>
      <SiteStrip />
      {error && (
        <p className="container finding">
          The customs data did not load. Reload the page to try again.
        </p>
      )}
      {/* Activity hides a page without losing its state, so going back finds it as it was. */}
      <Activity mode={route.page ? 'hidden' : 'visible'}>
        <HomePage />
      </Activity>
      {isReady &&
        Object.entries(PAGE_COMPONENTS).map(([name, Page]) => (
          <Activity key={name} mode={route.page === name ? 'visible' : 'hidden'}>
            <Page />
          </Activity>
        ))}
      {isReady && <DetailDrawer />}
      <SiteFooter />
    </>
  );
}
