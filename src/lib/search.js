const MAX_COUNTRIES = 20;
const MAX_GOODS = 90;

/** Finds partners by name, in the page's language or in English. Best match first. */
export function searchCountries(query, countries) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const positionIn = (name) => name.toLowerCase().indexOf(text);
  const position = (country) => {
    const positions = [positionIn(country.name), positionIn(country.englishName)];
    const found = positions.filter((at) => at >= 0);
    return found.length ? Math.min(...found) : -1;
  };
  return countries
    .filter((country) => position(country) >= 0)
    .sort((a, b) => position(a) - position(b))
    .slice(0, MAX_COUNTRIES);
}

/** Finds goods at every HS level, by name or by code. Returns HS codes, best match first. */
export function searchGoods(query, { chapters, headings, tariffLines, goods }) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  const digits = text.replace(/\D/g, '');
  const isCode = digits !== '' && /^[\d.\s]+$/.test(text);

  const matches = (code, name, description = '') =>
    isCode ? code.startsWith(digits) : `${name} ${description}`.toLowerCase().includes(text);
  // English names are searched too, so that an Arabic page still finds "wheat"
  const isMatch = (good) =>
    matches(good.code, `${good.name} ${good.englishName ?? ''}`, good.description);

  const found = [
    ...chapters.filter(isMatch),
    ...headings.filter(isMatch).sort((a, b) => b.allTimeTotal - a.allTimeTotal).slice(0, 24),
    ...[...goods.subheadingNames]
      .filter(([code, name]) => matches(code, name))
      .slice(0, isCode ? 30 : 14)
      .map(([code]) => ({ code })),
    ...tariffLines.filter(isMatch).slice(0, isCode ? 60 : 24),
  ].map((good) => good.code);

  /** Lower is better: names that start with the text, then names that contain it, then the rest. */
  function score(code) {
    if (isCode) return code.length;
    const name = goods.nameOf(code).toLowerCase();
    const nameRank = name.startsWith(text) ? 0 : name.includes(text) ? 1 : 2;
    return nameRank * 10 + code.length;
  }
  return found.sort((a, b) => score(a) - score(b)).slice(0, MAX_GOODS);
}

