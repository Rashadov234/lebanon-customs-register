import { SECTIONS } from '../../hooks/useHashRoute';
import { usePartnerTotals } from '../../hooks/useTradeTotals';
import { formatRoundAmount, truncate } from '../../lib/format';
import { MAP_SHADES, NO_TRADE_COLOR, shadeSteps } from '../../lib/map';
import { useCustomsData } from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { MapSidebar } from './MapSidebar';
import { WorldMap } from './WorldMap';
import './MapSection.css';
import { isArabic, t } from '../../i18n';

/** What each shade on the map stands for. */
function MapKey({ steps, shades, metric }) {
  const amounts = steps.map((step) => formatRoundAmount(step, metric));
  const labels = [
    t('map.key.under', { amount: amounts[0] }),
    t('map.key.range', { from: amounts[0], to: amounts[1] }),
    t('map.key.range', { from: amounts[1], to: amounts[2] }),
    t('map.key.range', { from: amounts[2], to: amounts[3] }),
    t('map.key.orMore', { amount: amounts[3] }),
  ];
  return (
    <div className="map-key">
      <span>
        <i style={{ background: NO_TRADE_COLOR }} />
        {t('map.key.none')}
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
  const { countryId, hsCode } = mapSelection;
  const loadedPartners = usePartnerTotals(hsCode);
  const partners = loadedPartners ?? NO_PARTNERS;

  const shades = MAP_SHADES[filters.direction];
  const steps = shadeSteps(partners[0]?.total);

  function headline() {
    if (!loadedPartners) return t('common.loading');
    if (!partners.length) return t('common.noRecords');
    const leader = countryById.get(partners[0].key).name;
    const count = partners.length;
    if (hsCode) {
      const good = goods.shortNameOf(hsCode);
      return t('map.headline.good', { leader, count, good: isArabic ? good : good.toLowerCase() });
    }
    return t(`map.headline.${filters.direction}`, { leader, count });
  }

  const selectCountry = (id) =>
    setMapSelection({ hsCode, countryId: id === countryId ? null : id });

  return (
    <section className="section" id={SECTIONS.MAP}>
      <h2>{headline()}</h2>
      <p className="lede">
        {t('map.lede')}
      </p>
      <div className="card map-section__grid">
        <div>
          {hsCode && (
            <div className="split-row map-section__controls">
              <button
                type="button"
                className="pill pill--accent"
                onClick={() => setMapSelection({ countryId: null, hsCode: null })}
              >
                {truncate(goods.shortNameOf(hsCode), 46)} &nbsp;✕
              </button>
            </div>
          )}
          <WorldMap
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
