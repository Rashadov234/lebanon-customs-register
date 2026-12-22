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

const PLACE_COLORS = { state: COLORS.imports, territory: COLORS.amber, noEntry: COLORS.ink };

const PLACE_LEGEND = [
  { label: 'State', color: PLACE_COLORS.state },
  { label: 'Territory', color: PLACE_COLORS.territory },
  { label: 'No entry', color: PLACE_COLORS.noEntry },
];

const SHOW_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'states', label: 'States' },
  { value: 'territories', label: 'Territories' },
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
    <h3 className="barely__heading">Left out after checking</h3>
    <div className="card barely__left-out">
      {LEFT_OUT.map(({ title, reason }) => (
        <Fragment key={title}>
          <h4>{title}</h4>
          <p className="note">{reason}</p>
        </Fragment>
      ))}
    </div>
    <p className="note barely__method">
      Totals are added up from the portal’s full register, year by year, and leave out{' '}
      {PARTIAL_YEAR}, which is partial. The portal’s own page uses an older summary, so some of its
      figures differ; where they do, the card for that place gives both. Exports from{' '}
      {FIRST_DETAILED_YEAR} leave out re-exports.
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
      <PageHeader title="Barely any trade">
        {traded.length} places traded less than $1M with Lebanon between {FIRST_YEAR} and{' '}
        {LAST_FULL_YEAR}: {stateCount} states and {traded.length - stateCount} territories.{' '}
        {untraded.length > 0 &&
          `${formatList(untraded)} ${untraded.length > 1 ? 'have' : 'has'} no entry at all. `}
        They are grouped by size below. Click one to open it.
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
