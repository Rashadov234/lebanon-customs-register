import { SECTIONS } from '../../hooks/useHashRoute';
import './SectionLinks.css';

const LINKS = [
  {
    section: SECTIONS.PARTNERS,
    label: 'Partners',
    icon: (
      <svg
        width="24"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M2 4c6 0 5 7 10 7s4-7 10-7M2 18c6 0 5-7 10-7s4 7 10 7M2 11h20" />
      </svg>
    ),
  },
  {
    section: SECTIONS.MAP,
    label: 'Map',
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8.5" />
        <path d="M2.5 11h17M11 2.5c5 5 5 12 0 17M11 2.5c-5 5-5 12 0 17" />
      </svg>
    ),
  },
];

export const SectionLinks = () => (
  <nav className="container section-links" aria-label="Sections">
    {LINKS.map(({ section, label, icon }) => (
      <a key={section} href={`#${section}`}>
        {label}
        <span>{icon}</span>
      </a>
    ))}
  </nav>
);
