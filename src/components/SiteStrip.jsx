import { addressIn, t } from '../i18n';
import './SiteStrip.css';

const OTHER_LOCALE = t('lang.otherCode');

/** Opens the same page in the other language, at the page shown now (the hash can change later). */
function switchLanguage(event) {
  event.preventDefault();
  window.location.assign(addressIn(OTHER_LOCALE));
}

/** The navy band along the top of every page, with the link to the other language. */
export const SiteStrip = () => (
  <div className="site-strip">
    <div className="container site-strip__inner">
      <a
        className="site-strip__language"
        href={addressIn(OTHER_LOCALE)}
        lang={OTHER_LOCALE}
        aria-label={t('lang.switchLabel')}
        onClick={switchLanguage}
      >
        {t('lang.other')}
      </a>
    </div>
  </div>
);
