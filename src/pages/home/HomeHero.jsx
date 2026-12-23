import { PAGES } from '../../hooks/useHashRoute';
import { FIRST_YEAR, LAST_FULL_YEAR, PARTIAL_YEAR } from '../../lib/constants';
import { useCustomsData } from '../../state/CustomsDataContext';
import './HomeHero.css';
import { t } from '../../i18n';

/** "54 places under $1M in 15 years, and 2 with nothing", counted from the data once it is there. */
function barelyTradedText({ isReady, barelyTraded }) {
  if (!isReady) return t('hero.barely.loading');
  const tradedCount = barelyTraded.filter(({ imports, exports }) => imports + exports > 0).length;
  const yearCount = LAST_FULL_YEAR - FIRST_YEAR + 1;
  const untradedCount = barelyTraded.length - tradedCount;
  return t('hero.barely.text', { traded: tradedCount, years: yearCount, untraded: untradedCount });
}

/** The links beside the headline. */
const pageLinks = (data) => [
  {
    target: PAGES.REGISTER,
    title: t('hero.register.title'),
    text: t('hero.register.text'),
    color: '#0c9fc1',
  },
  {
    target: PAGES.COMMODITIES,
    title: t('hero.commodities.title'),
    text: t('hero.commodities.text'),
    color: '#f59e0b',
  },
  {
    target: PAGES.TREND,
    title: t('hero.trend.title'),
    text: t('hero.trend.text', { from: FIRST_YEAR, to: PARTIAL_YEAR }),
    color: '#df8080',
  },
  {
    target: PAGES.BARELY,
    title: t('hero.barely.title'),
    text: barelyTradedText(data),
    color: '#9a89cf',
  },
];

export function HomeHero() {
  const data = useCustomsData();
  return (
    <header className="home-hero">
      <div className="container">
        <div className="home-hero__text">
          <h1>{t('hero.title')}</h1>
        </div>
        <nav className="page-links" aria-label={t('nav.pages')}>
          {pageLinks(data).map(({ target, title, text, color }) => (
            <a
              key={target}
              className="page-link"
              href={`#${target}`}
              style={{ '--strip-color': color }}
            >
              <b>{title}</b>
              <span>{text}</span>
              <span className="page-link__open">{t('nav.openPage')}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
