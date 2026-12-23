import { useState } from 'react';
import { CountryBars, GoodBars } from '../../components/BarList';
import { DetailHeader } from '../../components/DetailHeader';
import { Flag } from '../../components/Flag';
import { LoadingNote } from '../../components/LoadingNote';
import { useCountryGoods } from '../../hooks/useTradeTotals';
import { DIRECTION_TEXT } from '../../lib/constants';
import { formatAmount } from '../../lib/format';
import { firstYearOf, periodLabel } from '../../lib/records';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import './MapSidebar.css';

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
        closeLabel="Back to all partners"
        onClose={onClose}
      />
      <p className="map-sidebar__amount">{formatAmount(total, filters.metric)}</p>
      <p className="stats">
        <span>
          {DIRECTION_TEXT[filters.direction].title},{' '}
          {periodLabel(filters, firstYearOf(filters, Boolean(hsCode)))}
        </span>
        {rank >= 0 && (
          <span>
            No. <b>{rank + 1}</b> of {partners.length}
          </span>
        )}
      </p>
      {!hsCode && (
        <>
          <h4>What moves on this route</h4>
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
          Full details
        </button>
      </div>
    </>
  );
}

/** The ranked partners, with a box to find one by name. Bars keep their size against the largest. */
function PartnerList({ partners, hsCode, onSelectCountry }) {
  const { countryById } = useCustomsData();
  const { filters } = useExplorer();
  const [query, setQuery] = useState('');

  const text = query.trim().toLowerCase();
  const matches = text
    ? partners.filter(({ key }) => countryById.get(key).name.toLowerCase().includes(text))
    : partners;

  return (
    <>
      <div className="map-sidebar__search">
        <input
          className="field"
          type="search"
          placeholder="Find a country"
          aria-label="Find a country"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <h4>
        {DIRECTION_TEXT[filters.direction].partnersHeading},{' '}
        {periodLabel(filters, firstYearOf(filters, Boolean(hsCode)))}
        {text && `: ${matches.length} of ${partners.length}`}
      </h4>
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
          {text ? 'No partner matches.' : 'Nothing recorded for this choice.'}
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
