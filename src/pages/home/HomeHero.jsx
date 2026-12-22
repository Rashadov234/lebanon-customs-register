import { PAGES } from '../../hooks/useHashRoute';
import './HomeHero.css';

const PAGE_LINKS = [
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
    text: 'In against out, 2011–2026, for any partner, any good, or both',
    color: '#df8080',
  },
  {
    target: PAGES.BARELY,
    title: 'Barely any trade',
    text: '54 places under $1M in fifteen years, and 2 with nothing',
    color: '#9a89cf',
  },
];

export const HomeHero = () => (
  <header className="home-hero">
    <div className="container">
      <h1>For every $1 Lebanon sells abroad, it buys $5</h1>
      <nav className="page-links" aria-label="Pages">
        {PAGE_LINKS.map(({ target, title, text, color }) => (
          <a key={target} href={`#${target}`} style={{ '--strip-color': color }}>
            <span>
              <b>{title}</b>
              <small>{text}</small>
            </span>
            <span className="page-links__open">Open page</span>
          </a>
        ))}
      </nav>
    </div>
  </header>
);
