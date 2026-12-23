import { useMemo, useState } from 'react';
import { Legend } from '../../components/Legend';
import { SegmentedControl } from '../../components/SegmentedControl';
import { SECTIONS } from '../../hooks/useHashRoute';
import {
  COLORS,
  FIRST_DETAILED_YEAR,
  GOOD_KINDS,
  METRICS,
} from '../../lib/constants';
import {
  buildFlow,
  GOODS_KINDS_VIEW,
  goodsLevelOf,
  largestLink,
  layoutFlow,
  leadingPartner,
  mainCounterparts,
} from '../../lib/flow';
import { formatAmount, formatList, formatPercent } from '../../lib/format';
import { periodLabel } from '../../lib/records';
import { useElementWidth } from '../../hooks/useElementWidth';
import {
  useCustomsData,
  useFullRegister,
  usePartnerHeadings,
} from '../../state/CustomsDataContext';
import { useExplorer } from '../../state/ExplorerContext';
import { FlowDiagram, flowLabelWidth } from './FlowDiagram';
import { FlowSelectionDetails } from './FlowSelectionDetails';
import './PartnersSection.css';
import { isArabic, t } from '../../i18n';

const PARTNER_VIEWS = [
  { value: 'regions', label: t('partners.view.regions') },
  { value: 'countries', label: t('partners.view.countries') },
];
const GOODS_VIEWS = [
  { value: GOODS_KINDS_VIEW, label: t('partners.view.all') },
  { value: 2, label: 'HS2' },
  { value: 4, label: 'HS4' },
  { value: 6, label: 'HS6' },
  { value: 8, label: 'HS8' },
];

/** HS6 and HS8 need the full register; the other views use partner x HS4 totals. */
const needsFullRegister = (goodsView) => goodsView !== GOODS_KINDS_VIEW && goodsView > 4;

const KIND_LEGEND = GOOD_KINDS.map(({ name, color }) => ({ label: name, color }));

function headline(flow, { direction, metric }) {
  if (!flow) return t('partners.headline.loading');
  if (!flow.total) return t('common.noRecords');
  const leader = leadingPartner(flow);
  return t(`partners.headline.${direction}`, {
    leader: leader.label,
    share: formatPercent(leader.total, flow.total),
    suffix: metric === METRICS.WEIGHT ? t('partners.headline.byWeight') : '',
  });
}

/** Names the largest single flow, for example "fuels & minerals from Europe". */
function LargestFlow({ flow, filters }) {
  const { partner, good, amount } = largestLink(flow, flow.links);
  if (!amount) return null;
  // English reads "fuels from the United States"; Arabic names need no change
  const partnerName = isArabic ? partner.label : partner.label.replace(/^(Middle|United)/, 'the $1');
  return t(`partners.largest.${filters.direction}`, {
    good: isArabic ? good.label : good.label.toLowerCase(),
    partner: partnerName,
    amount: formatAmount(amount, filters.metric),
  });
}

/** Describes the selected band. Its details open in the card under the diagram. */
function SelectionSummary({ selected, traced, metric }) {
  const main = mainCounterparts(traced)
    .slice(0, 2)
    .map(({ node, amount }) =>
      t('partners.share', { name: node.label, share: formatPercent(amount, selected.total) }),
    );
  const values = {
    label: selected.label,
    amount: formatAmount(selected.total, metric),
    main: formatList(main),
  };
  return <span>{t(main.length ? 'partners.selectionMostly' : 'partners.selection', values)}</span>;
}

/** "Partners": what flows from each partner, through Lebanon, to each kind of good. */
export function PartnersSection() {
  const { countryById, goods } = useCustomsData();
  const { filters } = useExplorer();
  const partnerHeadings = usePartnerHeadings();
  const [chartRef, chartWidth] = useElementWidth();

  const [partnerView, setPartnerView] = useState('regions');
  const [goodsView, setGoodsView] = useState(GOODS_KINDS_VIEW);
  const fullRegister = useFullRegister(needsFullRegister(goodsView));
  const records = needsFullRegister(goodsView) ? fullRegister : partnerHeadings;
  const [selectedKey, setSelectedKey] = useState(null);

  const flow = useMemo(
    () =>
      records &&
      buildFlow({
        records,
        filters,
        partnerView,
        goodsView,
        countryById,
        goods,
        countryColor: COLORS[filters.direction],
      }),
    [records, filters, partnerView, goodsView, countryById, goods],
  );
  const layout = useMemo(
    () =>
      flow && chartWidth
        ? layoutFlow(flow, chartWidth, selectedKey, flowLabelWidth(filters.metric))
        : null,
    [flow, chartWidth, selectedKey, filters.metric],
  );
  const selected = layout?.selected ?? null;

  // A change of filter can remove the selected node. Forget it then, so that it does not come back.
  if (layout && selectedKey && !selected) setSelectedKey(null);

  /** Clicking a band opens its details; clicking it again, or closing them, shows everything. */
  function select(key) {
    setSelectedKey((current) => (current === key ? null : key));
  }
  function changeView(setView) {
    return (view) => {
      setView(view);
      setSelectedKey(null);
    };
  }

  function renderFinding() {
    if (!flow) {
      return needsFullRegister(goodsView)
        ? t('partners.loadingFull', { level: goodsView })
        : t('common.loading');
    }
    if (!flow.total) return null;
    if (!selected) return <LargestFlow flow={flow} filters={filters} />;
    return (
      <SelectionSummary selected={selected} traced={layout.traced} metric={filters.metric} />
    );
  }

  return (
    <section className="section" id={SECTIONS.PARTNERS}>
      <h2>{headline(flow, filters)}</h2>
      <p className="lede">
        {flow &&
          `${t(`partners.total.${filters.direction}`, {
            amount: formatAmount(flow.total, filters.metric),
            period: periodLabel(filters, FIRST_DETAILED_YEAR),
          })} `}
        {t('partners.lede')}
      </p>
      <div className="card">
        <div className="split-row flow-views">
          <SegmentedControl
            options={PARTNER_VIEWS}
            value={partnerView}
            onChange={changeView(setPartnerView)}
          />
          <SegmentedControl
            options={GOODS_VIEWS}
            value={goodsView}
            onChange={changeView(setGoodsView)}
          />
        </div>
        <div className="finding flow-finding">{renderFinding()}</div>
        <div className="flow-chart" ref={chartRef}>
          {layout && (
            <FlowDiagram
              layout={layout}
              total={flow.total}
              metric={filters.metric}
              onSelect={select}
            />
          )}
        </div>
        {goodsView !== GOODS_KINDS_VIEW && <Legend items={KIND_LEGEND} />}
      </div>
      {selected && (
        <FlowSelectionDetails
          key={selected.key}
          node={selected}
          goodsLevel={goodsLevelOf(goodsView)}
          onClose={() => setSelectedKey(null)}
        />
      )}
    </section>
  );
}
