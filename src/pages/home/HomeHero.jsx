import { PAGES } from '../../hooks/useHashRoute';
import { FIRST_YEAR, LAST_FULL_YEAR, PARTIAL_YEAR } from '../../lib/constants';
import { importsPerExport } from '../../lib/facts';
import { useCustomsData } from '../../state/CustomsDataContext';
import './HomeHero.css';

/** "54 places under $1M in 15 years, and 2 with nothing", counted from the data once it is there. */
function barelyTradedText({ isReady, barelyTraded }) {
  if (!isReady) return 'Places that traded less than $1M with Lebanon';
  const tradedCount = barelyTraded.filter(({ imports, exports }) => imports + exports > 0).length;
  const yearCount = LAST_FULL_YEAR - FIRST_YEAR + 1;
  const untradedCount = barelyTraded.length - tradedCount;
  return `${tradedCount} places under $1M in ${yearCount} years, and ${untradedCount} with nothing`;
}

/** The links beside the headline. */
const pageLinks = (data) => [
  {
    target: PAGES.REGISTER,
    title: 'The full register',
    text: 'Every good from HS2 to HS8, every partner, exact dollars and kilograms',
    color: '#0c9fc1',
  },
  {
    target: PAGES.COMMODITIES,
    title: 'Commodities',
    text: 'Every HS2 chapter ranked, each one open down to the HS8 line',
    color: '#f59e0b',
  },
  {
    target: PAGES.TREND,
    title: 'Trace a trend',
    text: `In against out, ${FIRST_YEAR}–${PARTIAL_YEAR}, for any partner, any good, or both`,
    color: '#df8080',
  },
  {
    target: PAGES.BARELY,
    title: 'Barely any trade',
    text: barelyTradedText(data),
    color: '#9a89cf',
  },
];

export function HomeHero() {
  const data = useCustomsData();
  const ratio = data.isReady ? Math.round(importsPerExport(data.yearRecords)) : null;
  return (
    <header className="home-hero">
      <div className="container">
        <div className="home-hero__text">
          <h1>
            {ratio
              ? `For every $1 Lebanon sells abroad, it buys $${ratio}`
              : 'What Lebanon buys and sells abroad'}
          </h1>
        </div>
        <nav className="page-links" aria-label="Pages">
          {pageLinks(data).map(({ target, title, text, color }) => (
            <a
              key={target}
              className="page-link"
              href={`#${target}`}
              style={{ '--strip-color': color }}
            >
              <b>{title}</b>
              <span>{text}</span>
              <span className="page-link__open">Open page</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
