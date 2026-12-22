import { useMemo, useState } from 'react';
import { Legend } from '../../components/Legend';
import { SegmentedControl } from '../../components/SegmentedControl';
import { navigateTo, PAGES, SECTIONS } from '../../hooks/useHashRoute';
import {
  COLORS,
  DIRECTION_TEXT,
  FIRST_DETAILED_YEAR,
  GOOD_KINDS,
  METRICS,
} from '../../lib/constants';
import {
  buildFlow,
  GOODS_KINDS_VIEW,
  largestLink,
  layoutFlow,
  leadingPartner,
  mainCounterparts,
  NODE_TYPES,
} from '../../lib/flow';
import { formatAmount, formatPercent } from '../../lib/format';
import { periodLabel } from '../../lib/records';
import { useElementWidth } from '../../hooks/useElementWidth';
import {
  useCustomsData,
  useFullRegister,
  usePartnerHeadings,
} from '../../state/CustomsDataContext';
import { REGISTER_VIEWS, useExplorer } from '../../state/ExplorerContext';
import { FlowDiagram } from './FlowDiagram';
import { GroupBreakdown } from './GroupBreakdown';
import './PartnersSection.css';

const PARTNER_VIEWS = [
  { value: 'regions', label: 'Regions' },
  { value: 'countries', label: 'Countries' },
];
const GOODS_VIEWS = [
  { value: GOODS_KINDS_VIEW, label: 'Kinds' },
  { value: 2, label: 'HS2' },
  { value: 4, label: 'HS4' },
  { value: 6, label: 'HS6' },
  { value: 8, label: 'HS8' },
];

/** HS6 and HS8 need the full register; the other views use partner x HS4 totals. */
const needsFullRegister = (goodsView) => goodsView !== GOODS_KINDS_VIEW && goodsView > 4;

const LEADER_SENTENCE = {
  imports: { verb: 'supplies', whole: 'what Lebanon buys' },
  exports: { verb: 'takes', whole: 'what Lebanon sells' },
  both: { verb: 'accounts for', whole: 'all trade' },
};

const KIND_LEGEND = GOOD_KINDS.map(({ name, color }) => ({ label: name, color }));

function headline(flow, { direction, metric }) {
  if (!flow) return 'What flows through Lebanon';
  if (!flow.total) return 'No records for this choice';
  const leader = leadingPartner(flow);
  const { verb, whole } = LEADER_SENTENCE[direction];
  const share = formatPercent(leader.total, flow.total);
  const suffix = metric === METRICS.WEIGHT ? ', by weight' : '';
  return `${leader.label} ${verb} ${share} of ${whole}${suffix}`;
}

/** Names the largest single flow, for example "fuels & minerals from Europe". */
function LargestFlow({ flow, filters }) {
  const { partner, good, amount } = largestLink(flow, flow.links);
  if (!amount) return null;
  const { preposition } = DIRECTION_TEXT[filters.direction];
  const partnerName = partner.label.replace(/^(Middle|United)/, 'the $1');
  return `The largest flow of all is ${good.label.toLowerCase()} ${preposition} ${partnerName}, at ${formatAmount(amount, filters.metric)}.`;
}

const OPEN_LABELS = {
  [NODE_TYPES.COUNTRY]: 'Full details',
  [NODE_TYPES.CHAPTER]: 'Full details',
  [NODE_TYPES.OTHER_COUNTRIES]: 'Open in the register',
  [NODE_TYPES.OTHER_CHAPTERS]: 'Open in the register',
  [NODE_TYPES.REGION]: 'See what is in it',
  [NODE_TYPES.KIND]: 'See what is in it',
};

/** Describes the selected band and offers ways to go further. */
function SelectionSummary({ selected, traced, metric, onOpen, onClear }) {
  const main = mainCounterparts(traced)
    .slice(0, 2)
    .map(({ node, amount }) => `${node.label} (${formatPercent(amount, selected.total)})`);
  return (
    <>
      <span>
        {selected.label}: {formatAmount(selected.total, metric)}
        {main.length > 0 && `, mostly ${main.join(' and ')}`}.
      </span>
      <span className="flow-actions">
        <button type="button" className="text-button" onClick={onOpen}>
          {OPEN_LABELS[selected.type]}
        </button>
        <button type="button" className="text-button" onClick={onClear}>
          Show everything
        </button>
      </span>
    </>
  );
}

/** "Partners": what flows from each partner, through Lebanon, to each kind of good. */
export function PartnersSection() {
  const { countryById, goods } = useCustomsData();
  const { filters, openDetail, updateRegister } = useExplorer();
  const partnerHeadings = usePartnerHeadings();
  const [chartRef, chartWidth] = useElementWidth();

  const [partnerView, setPartnerView] = useState('regions');
  const [goodsView, setGoodsView] = useState(GOODS_KINDS_VIEW);
  const fullRegister = useFullRegister(needsFullRegister(goodsView));
  const records = needsFullRegister(goodsView) ? fullRegister : partnerHeadings;
  const [selectedKey, setSelectedKey] = useState(null);
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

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
    () => (flow && chartWidth ? layoutFlow(flow, chartWidth, selectedKey) : null),
    [flow, chartWidth, selectedKey],
  );
  const selected = layout?.selected ?? null;

  // A change of filter can remove the selected node. Forget it then, so that it does not come back.
  if (layout && selectedKey && !selected) setSelectedKey(null);

  function select(key) {
    setSelectedKey((current) => (current === key ? null : key));
    setIsBreakdownOpen(false);
  }
  function changeView(setView) {
    return (view) => {
      setView(view);
      setSelectedKey(null);
      setIsBreakdownOpen(false);
    };
  }

  function openSelected() {
    const { type, id } = selected;
    if (type === NODE_TYPES.COUNTRY) openDetail({ countryId: id });
    else if (type === NODE_TYPES.CHAPTER) openDetail({ hsCode: id });
    else if (type === NODE_TYPES.REGION || type === NODE_TYPES.KIND) setIsBreakdownOpen(true);
    else {
      const view = type === NODE_TYPES.OTHER_COUNTRIES ? REGISTER_VIEWS.PARTNERS : goodsView;
      updateRegister({ countryId: null, hsCode: null, view });
      navigateTo(PAGES.REGISTER);
    }
  }

  function renderFinding() {
    if (!flow) {
      return needsFullRegister(goodsView)
        ? `Fetching the full register for HS${goodsView}, about 5 MB…`
        : 'Fetching the register…';
    }
    if (!flow.total) return null;
    if (!selected) return <LargestFlow flow={flow} filters={filters} />;
    return (
      <SelectionSummary
        selected={selected}
        traced={layout.traced}
        metric={filters.metric}
        onOpen={openSelected}
        onClear={() => select(selected.key)}
      />
    );
  }

  return (
    <section className="section" id={SECTIONS.PARTNERS}>
      <h2>{headline(flow, filters)}</h2>
      <p className="lede">
        {flow && (
          <>
            {formatAmount(flow.total, filters.metric)}{' '}
            {DIRECTION_TEXT[filters.direction].flowVerb}, {periodLabel(filters, FIRST_DETAILED_YEAR)}
            .{' '}
          </>
        )}
        Bands are as thick as the trade they carry: partners on the left, goods on the right, by kind
        or at any HS level from chapter (HS2) to tariff line (HS8). Click any band to trace it
        through to the other side.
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
      {selected && isBreakdownOpen && (
        <GroupBreakdown node={selected} onClose={() => setIsBreakdownOpen(false)} />
      )}
    </section>
  );
}
