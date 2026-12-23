import './PageHeader.css';
import { t } from '../i18n';

/** Back button, breadcrumb, title and introduction at the top of every page except home. */
export const PageHeader = ({ title, children }) => (
  <>
    <nav className="page-nav" aria-label={t('nav.breadcrumb')}>
      <a className="page-nav__back" href="#">
        <span aria-hidden="true">{t('nav.backArrow')}</span> {t('nav.back')}
      </a>
      <ol>
        <li>
          <a href="#">{t('nav.home')}</a>
        </li>
        <li aria-current="page">{title}</li>
      </ol>
    </nav>
    <div className="page-title">
      <h2>{title}</h2>
      <p className="lede">{children}</p>
    </div>
  </>
);
