import { useState } from 'react';
import { SegmentedControl } from '../../components/SegmentedControl';
import { SECTIONS } from '../../hooks/useHashRoute';
import { usePartnerTotals } from '../../hooks/useTradeTotals';
import { DIRECTION_TEXT } from '../../lib/constants';
import { formatRoundAmount, truncate } from '../../lib/format';
import { MAP_SHADES, MAP_VIEWS, NO_TRADE_COLOR, shadeSteps } from '../../lib/map';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { MapSidebar } from './MapSidebar';
import { WorldMap } from './WorldMap';
import './MapSection.css';

const VIEW_OPTIONS = Object.entries(MAP_VIEWS).map(([value, { label }]) => ({ value, label }));

/** What each shade on the map stands for. */
function MapKey({ steps, shades, metric }) {
  const amounts = steps.map((step) => formatRoundAmount(step, metric));
  const labels = [
    `Under ${amounts[0]}`,
    `${amounts[0]}–${amounts[1]}`,
    `${amounts[1]}–${amounts[2]}`,
    `${amounts[2]}–${amounts[3]}`,
    `${amounts[3]} or more`,
  ];
  return (
    <div className="map-key">
      <span>
        <i style={{ background: NO_TRADE_COLOR }} />
        None
      </span>
      {shades.map((shade, index) => (
        <span key={shade}>
          <i style={{ background: shade }} />
          {labels[index]}
        </span>
      ))}
    </div>
  );
}

const NO_PARTNERS = [];

/** "Map": every partner shaded by its trade, overall or for one good. */
export function MapSection() {
  const { countryById, goods } = useCustomsData();
  const { filters, mapSelection, setMapSelection } = useExplorer();
  const [view, setView] = useState('world');
  const { countryId, hsCode } = mapSelection;
  const loadedPartners = usePartnerTotals(hsCode);
  const partners = loadedPartners ?? NO_PARTNERS;

  const shades = MAP_SHADES[filters.direction];
  const steps = shadeSteps(partners[0]?.total);

  function headline() {
    if (!loadedPartners) return 'Fetching the register…';
    if (!partners.length) return 'No records for this choice';
    const leader = countryById.get(partners[0].key).name;
    if (hsCode) {
      const good = goods.shortNameOf(hsCode).toLowerCase();
      return `${leader} leads ${partners.length} partners in ${good}`;
    }
    return `${leader} leads ${partners.length} ${DIRECTION_TEXT[filters.direction].partnersNoun}`;
  }

  const selectCountry = (id) =>
    setMapSelection({ hsCode, countryId: id === countryId ? null : id });

  return (
    <section className="section" id={SECTIONS.MAP}>
      <h2>{headline()}</h2>
      <p className="lede">
        The darker a country, the more it trades with Lebanon. Click one to see its route and what
        moves along it.
      </p>
      <div className="card map-section__grid">
        <div>
          <div className="split-row map-section__controls">
            <SegmentedControl options={VIEW_OPTIONS} value={view} onChange={setView} />
            {hsCode && (
              <button
                type="button"
                className="pill pill--accent"
                onClick={() => setMapSelection({ countryId: null, hsCode: null })}
              >
                {truncate(goods.shortNameOf(hsCode), 46)} &nbsp;✕
              </button>
            )}
          </div>
          <WorldMap
            view={view}
            partners={partners}
            steps={steps}
            shades={shades}
            selectedCountryId={countryId}
            onSelectCountry={selectCountry}
          />
          <MapKey steps={steps} shades={shades} metric={filters.metric} />
        </div>
        <MapSidebar
          partners={loadedPartners}
          countryId={countryId}
          hsCode={hsCode}
          onSelectCountry={selectCountry}
        />
      </div>
    </section>
  );
}
