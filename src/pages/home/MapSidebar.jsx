import { useState } from 'react';
import { CountryBars, GoodBars } from '../../components/BarList';
import { DetailHeader } from '../../components/DetailHeader';
import { Flag } from '../../components/Flag';
import { LoadingNote } from '../../components/LoadingNote';
import { useCountryGoods } from '../../hooks/useTradeTotals';
import { formatAmount } from '../../lib/format';
import { firstYearOf, periodLabel } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import './MapSidebar.css';
import { t } from '../../i18n';

function CountrySummary({ countryId, hsCode, partners, onClose }) {
  const { countryById } = useCustomsData();
  const { filters, openDetail } = useExplorer();
  const goodsTotals = useCountryGoods(countryId, 4);
  const country = countryById.get(countryId);
  const rank = partners.findIndex(({ key }) => key === countryId);
  const total = partners[rank]?.total ?? 0;

  return (
    <>
      <DetailHeader
        icon={<Flag index={country.flagIndex} width={36} />}
        title={country.name}
        closeLabel={t('map.backToAll')}
        onClose={onClose}
      />
      <p className="map-sidebar__amount">{formatAmount(total, filters.metric)}</p>
      <p className="stats">
        <span>
          {t(`direction.${filters.direction}.title`)},{' '}
          {periodLabel(filters, firstYearOf(filters, Boolean(hsCode)))}
        </span>
        {rank >= 0 && (
          <span>{t('common.rank', { rank: rank + 1, count: partners.length })}</span>
        )}
      </p>
      {!hsCode && (
        <>
          <h4>{t('map.route')}</h4>
          {goodsTotals ? (
            <GoodBars
              key={countryId}
              totals={goodsTotals}
              initialCount={6}
              canExpand={false}
              onSelect={(code) => openDetail({ countryId, hsCode: code })}
            />
          ) : (
            <LoadingNote />
          )}
        </>
      )}
      <div className="actions">
        <button
          type="button"
          className="pill pill--accent"
          onClick={() => openDetail({ countryId, hsCode })}
        >
          {t('common.fullDetails')}
        </button>
      </div>
    </>
  );
}

/** The ranked partners, with a box to find one by name. Bars keep their size against the largest. */
function PartnerList({ partners, hsCode, onSelectCountry }) {
  const { countryById } = useCustomsData();
  const [query, setQuery] = useState('');

  const text = query.trim().toLowerCase();
  const matches = text
    ? partners.filter(({ key }) => {
        const { name, englishName } = countryById.get(key);
        return `${name} ${englishName}`.toLowerCase().includes(text);
      })
    : partners;

  return (
    <>
      <div className="map-sidebar__search">
        <input
          className="field"
          type="search"
          placeholder={t('map.find')}
          aria-label={t('map.find')}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {text && matches.length > 0 && (
        <p className="note map-sidebar__count">
          {t('map.matchCount', { count: matches.length, total: partners.length })}
        </p>
      )}
      {matches.length ? (
        <CountryBars
          key={`${hsCode}|${text}`}
          totals={matches}
          maxTotal={partners[0].total}
          initialCount={12}
          onSelect={onSelectCountry}
        />
      ) : (
        <p className="note map-sidebar__empty">
          {text ? t('map.noMatch') : t('common.nothingRecorded')}
        </p>
      )}
    </>
  );
}

/** Beside the map: the ranked partners, or a summary of the selected one. */
export function MapSidebar({ partners, countryId, hsCode, onSelectCountry }) {
  if (!partners) return <LoadingNote />;

  return (
    <div className="map-sidebar">
      {countryId != null ? (
        <CountrySummary
          countryId={countryId}
          hsCode={hsCode}
          partners={partners}
          onClose={() => onSelectCountry(countryId)}
        />
      ) : (
        <PartnerList partners={partners} hsCode={hsCode} onSelectCountry={onSelectCountry} />
      )}
    </div>
  );
}
