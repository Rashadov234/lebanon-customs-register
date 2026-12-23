import { SECTIONS } from '../../hooks/useHashRoute';
import './SectionLinks.css';
import { t } from '../../i18n';

/** Every icon is drawn in a 24 x 24 box. */
const ICON = {
  width: 24,
  height: 24,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

const LINKS = [
  {
    section: SECTIONS.PARTNERS,
    label: t('sections.partners'),
    icon: (
      <svg {...ICON} viewBox="0 -1 24 24" strokeWidth="2.2">
        <path d="M2 4c6 0 5 7 10 7s4-7 10-7M2 18c6 0 5-7 10-7s4 7 10 7M2 11h20" />
      </svg>
    ),
  },
  {
    section: SECTIONS.MAP,
    label: t('sections.map'),
    icon: (
      <svg {...ICON} viewBox="-1 -1 24 24" strokeWidth="2">
        <circle cx="11" cy="11" r="8.5" />
        <path d="M2.5 11h17M11 2.5c5 5 5 12 0 17M11 2.5c-5 5-5 12 0 17" />
      </svg>
    ),
  },
];

export const SectionLinks = () => (
  <nav className="container section-links" aria-label={t('nav.sections')}>
    {LINKS.map(({ section, label, icon }) => (
      <a key={section} className="section-link" href={`#${section}`}>
        <span className="section-link__title">{label}</span>
        <span className="section-link__icon" aria-hidden="true">
          {icon}
        </span>
      </a>
    ))}
  </nav>
);
