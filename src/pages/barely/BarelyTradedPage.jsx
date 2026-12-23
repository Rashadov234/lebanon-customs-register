import { Fragment, useState } from 'react';
import { Flag } from '../../components/Flag';
import { Legend } from '../../components/Legend';
import { PageHeader } from '../../components/PageHeader';
import { SegmentedControl } from '../../components/SegmentedControl';
import {
  COLORS,
  FIRST_DETAILED_YEAR,
  FIRST_YEAR,
  LAST_FULL_YEAR,
  PARTIAL_YEAR,
} from '../../lib/constants';
import { formatAmount, formatList } from '../../lib/format';
import { useCustomsData } from '../../state/CustomsDataContext';
import { PlaceCard } from './PlaceCard';
import { LEFT_OUT, SIZE_BANDS } from './places';
import './BarelyTradedPage.css';
import { t } from '../../i18n';

const PLACE_COLORS = { state: COLORS.imports, territory: COLORS.amber, noEntry: COLORS.ink };

const PLACE_LEGEND = [
  { label: t('barely.legend.state'), color: PLACE_COLORS.state },
  { label: t('barely.legend.territory'), color: PLACE_COLORS.territory },
  { label: t('barely.legend.noEntry'), color: PLACE_COLORS.noEntry },
];

const SHOW_OPTIONS = [
  { value: 'all', label: t('barely.show.all') },
  { value: 'states', label: t('barely.show.states') },
  { value: 'territories', label: t('barely.show.territories') },
];

const totalOf = ({ imports, exports }) => imports + exports;

function placeColor(place) {
  if (!totalOf(place)) return PLACE_COLORS.noEntry;
  return place.isState ? PLACE_COLORS.state : PLACE_COLORS.territory;
}

/** All places of a similar size, as clickable tags, largest first. */
function SizeBand({ title, places, selected, onSelect }) {
  return (
    <section className="size-band">
      <h4>
        {title}
        <span>{places.length}</span>
      </h4>
      <div>
        {places.map((place, index) => (
          <button
            key={place.iso2}
            type="button"
            className={`place-tag ${place === selected ? 'place-tag--on' : ''}`}
            style={{ '--place-color': placeColor(place), animationDelay: `${index * 18}ms` }}
            onClick={() => onSelect(place)}
          >
            {place.flagIndex >= 0 && <Flag index={place.flagIndex} width={22} />}
            <span>{place.name}</span>
            {totalOf(place) > 0 && <b className="number">{formatAmount(totalOf(place))}</b>}
          </button>
        ))}
      </div>
    </section>
  );
}

const LeftOutNotes = () => (
  <>
    <h3 className="barely__heading">{t('barely.leftOut')}</h3>
    <div className="card barely__left-out">
      {LEFT_OUT.map(({ title, reason }) => (
        <Fragment key={title}>
          <h4>{title}</h4>
          <p className="note">{reason}</p>
        </Fragment>
      ))}
    </div>
    <p className="note barely__method">
      {t('barely.method', { partialYear: PARTIAL_YEAR, detailedYear: FIRST_DETAILED_YEAR })}
    </p>
  </>
);

/** "Barely any trade": places with less than $1M of trade over the complete years. */
export function BarelyTradedPage() {
  const { barelyTraded } = useCustomsData();
  const [show, setShow] = useState('all');
  const [selected, setSelected] = useState(null);

  const traded = barelyTraded.filter(totalOf);
  const stateCount = traded.filter((place) => place.isState).length;
  const untraded = barelyTraded.filter((place) => !totalOf(place)).map(({ name }) => name);
  const shownPlaces = barelyTraded
    .filter(({ isState }) => show === 'all' || isState === (show === 'states'))
    .sort((a, b) => totalOf(b) - totalOf(a));
  const bands = SIZE_BANDS.map((band) => ({
    ...band,
    places: shownPlaces.filter((place) => band.includes(totalOf(place))),
  })).filter(({ places }) => places.length);

  function changeShown(value) {
    setShow(value);
    setSelected(null);
  }

  return (
    <main className="container page-view">
      <PageHeader title={t('barely.title')}>
        {t('barely.lede', {
          traded: traded.length,
          from: FIRST_YEAR,
          to: LAST_FULL_YEAR,
          states: stateCount,
          territories: traded.length - stateCount,
        })}{' '}
        {untraded.length > 0 &&
          `${t(untraded.length > 1 ? 'barely.untradedMany' : 'barely.untradedOne', {
            names: formatList(untraded),
          })} `}
        {t('barely.grouped')}
      </PageHeader>
      <div className="card">
        <div className="split-row barely__controls">
          <SegmentedControl options={SHOW_OPTIONS} value={show} onChange={changeShown} />
          <Legend items={PLACE_LEGEND} />
        </div>
        {bands.map(({ title, places }) => (
          <Fragment key={title}>
            <SizeBand
              title={title}
              places={places}
              selected={selected}
              onSelect={setSelected}
            />
            {places.includes(selected) && (
              <PlaceCard
                key={selected.iso2}
                place={selected}
                onClose={() => setSelected(null)}
              />
            )}
          </Fragment>
        ))}
      </div>
      <LeftOutNotes />
    </main>
  );
}
