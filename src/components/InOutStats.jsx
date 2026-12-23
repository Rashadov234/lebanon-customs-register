import { DIRECTIONS } from '../lib/constants';
import { formatAmount } from '../lib/format';
import { sumRecords } from '../lib/records';
import { useExplorer } from '../state/ExplorerContext';
import { t } from '../i18n';

/** "In $20.3B  Out $228.0M", to sit inside a .stats row. */
export function InOutStats({ records, isDetailed = false }) {
  const { filters } = useExplorer();
  const total = (direction) =>
    formatAmount(sumRecords(records, { ...filters, direction }, isDetailed), filters.metric);
  return (
    <>
      <span>
        {t('common.in')} <b>{total(DIRECTIONS.IMPORTS)}</b>
      </span>
      <span>
        {t('common.out')} <b>{total(DIRECTIONS.EXPORTS)}</b>
      </span>
    </>
  );
}
