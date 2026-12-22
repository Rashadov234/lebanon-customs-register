import { useState } from 'react';
import { formatNumber } from '../../lib/format';
import { rowsToText } from './registerRows';

const LABEL = 'Copy all rows';
const MESSAGE_MS = 2200;

/** Copies every row of the current view, not only the page on show. */
export function CopyRowsButton({ rows, view, nameOfRow }) {
  const [label, setLabel] = useState(LABEL);

  async function copy() {
    if (!rows.length) return;
    try {
      await navigator.clipboard.writeText(rowsToText(rows, view, nameOfRow));
      setLabel(`Copied ${formatNumber(rows.length)} rows`);
    } catch {
      setLabel('Copying was blocked');
    }
    setTimeout(() => setLabel(LABEL), MESSAGE_MS);
  }

  return (
    <button type="button" className="pill" onClick={copy}>
      {label}
    </button>
  );
}
