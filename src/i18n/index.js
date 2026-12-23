/**
 * The site's two languages. The first part of the address picks one: /en/ or /ar/.
 *
 * The language is fixed for the life of the page: switching to the other one loads its address, so
 * every module can read it directly instead of through React. Words live in en.json and ar.json.
 */
import ar from './ar.json';
import en from './en.json';

export const LOCALES = { EN: 'en', AR: 'ar' };
const DEFAULT_LOCALE = LOCALES.EN;
const MESSAGES = { en, ar };

const localeInPath = (pathname) => pathname.split('/')[1];
const isLocale = (value) => Object.values(LOCALES).includes(value);

/** The language of this page. */
export const locale = isLocale(localeInPath(window.location.pathname))
  ? localeInPath(window.location.pathname)
  : DEFAULT_LOCALE;

export const isArabic = locale === LOCALES.AR;

/** The same page in another language: "/ar/#register". */
export const addressIn = (otherLocale) =>
  `/${otherLocale}/${window.location.search}${window.location.hash}`;

/**
 * Puts the language in the address when it is missing ("/" becomes "/en/"), and sets the page's
 * language, direction and title. Call once, before the first render.
 */
export function startLocale() {
  if (!isLocale(localeInPath(window.location.pathname))) {
    window.history.replaceState(null, '', addressIn(locale));
  }
  document.documentElement.lang = locale;
  document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
  document.title = t('site.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('site.description'));
}

/**
 * The text for a key in this page's language, with {name} placeholders filled in:
 * t('map.headline.both', { leader: 'China', count: 215 }). Falls back to English, then to the key.
 */
export function t(key, values = {}) {
  const message = MESSAGES[locale][key] ?? en[key] ?? key;
  return message.replace(/\{(\w+)\}/g, (placeholder, name) =>
    name in values ? String(values[name]) : placeholder,
  );
}
