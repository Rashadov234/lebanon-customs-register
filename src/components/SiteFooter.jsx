import { DATA_SOURCE, FIRST_DETAILED_YEAR, FIRST_YEAR, PARTIAL_YEAR } from '../lib/constants';
import { earlyImportsGap } from '../lib/facts';
import { formatAmount } from '../lib/format';
import { useCustomsData } from '../state/CustomsDataContext';
import './SiteFooter.css';

export function SiteFooter() {
  const data = useCustomsData();
  const gap = data.isReady ? earlyImportsGap(data) : 0;
  const lastEarlyYear = FIRST_DETAILED_YEAR - 1;
  return (
    <footer className="site-footer">
      <div className="container note">
        <p>
          All figures come from the <a href={DATA_SOURCE.url}>{DATA_SOURCE.name}</a>.{' '}
          {PARTIAL_YEAR} is a partial year. Through {lastEarlyYear} the source is Gherbal&apos;s
          database at HS4 level. From {FIRST_DETAILED_YEAR} it is the detailed customs tables, which
          leave re-exports out, so exports before and after {FIRST_DETAILED_YEAR} are not strictly
          comparable. Weights, HS6 and HS8 lines, and goods by country start in{' '}
          {FIRST_DETAILED_YEAR}.
        </p>
        <p>
          {gap > 0 &&
            `For ${FIRST_YEAR}–${lastEarlyYear} the goods tables add up to ${formatAmount(gap)} less in imports than the yearly totals; both are shown as published. `}
          The register also counts a few lines that are not countries, such as ship stores and free
          zones. Flags: flag-icons (MIT).
        </p>
      </div>
    </footer>
  );
}
