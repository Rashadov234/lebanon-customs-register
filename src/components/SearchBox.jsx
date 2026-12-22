import { useEffect, useRef, useState } from 'react';
import { formatHsCode } from '../lib/format';
import { kindOfGood } from '../lib/goods';
import { searchCountries, searchGoods } from '../lib/search';
import { useCustomsData } from '../state/CustomsDataContext';
import { ColorDot } from './ColorDot';
import { Flag } from './Flag';
import './SearchBox.css';

/**
 * A text box with suggestions.
 * results: [{ key, icon, label, detail }] for the current text.
 * selectedLabel fills the box after a choice; emptying the box clears the choice.
 */
function SearchBox({ placeholder, selectedLabel, search, onSelect, onClear }) {
  const [draft, setDraft] = useState(null); // what is being typed, or null when not typing
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const closeWhenOutside = (event) => {
      if (!boxRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeWhenOutside);
    return () => document.removeEventListener('pointerdown', closeWhenOutside);
  }, []);

  function handleChange(event) {
    const text = event.target.value;
    setDraft(text || null);
    setIsOpen(text !== '');
    if (!text) onClear();
  }

  function select(key) {
    setDraft(null);
    setIsOpen(false);
    document.activeElement?.blur();
    onSelect(key);
  }

  const results = isOpen ? search(draft ?? '') : [];

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (results.length) select(results[0].key);
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      boxRef.current.querySelector('.search-box__results button')?.focus();
    }
    if (event.key === 'Escape') setIsOpen(false);
  }

  return (
    <div className="search-box" ref={boxRef}>
      <input
        className="field"
        type="search"
        autoComplete="off"
        placeholder={placeholder}
        aria-label={placeholder}
        value={draft ?? selectedLabel}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
      {isOpen && (
        <div className="search-box__results">
          {results.map(({ key, icon, label, detail }) => (
            <button key={key} type="button" onClick={() => select(key)}>
              {icon}
              <span>{label}</span>
              {detail && <small>{detail}</small>}
            </button>
          ))}
          {!results.length && (
            <p className="note search-box__empty">
              No match. Try a shorter word, such as “wheat”, or a code.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function CountrySearch({ countryId, onChange }) {
  const { countries, countryById } = useCustomsData();
  const search = (text) =>
    searchCountries(text, countries).map((country) => ({
      key: country.id,
      icon: <Flag index={country.flagIndex} />,
      label: country.name,
    }));
  return (
    <SearchBox
      placeholder="All partners. Type a country"
      selectedLabel={countryId == null ? '' : countryById.get(countryId).name}
      search={search}
      onSelect={onChange}
      onClear={() => onChange(null)}
    />
  );
}

export function GoodSearch({ hsCode, onChange }) {
  const data = useCustomsData();
  const search = (text) =>
    searchGoods(text, data).map((code) => ({
      key: code,
      icon: <ColorDot color={kindOfGood(code).color} />,
      label: data.goods.plainName(code),
      detail: `HS ${formatHsCode(code)}`,
    }));
  return (
    <SearchBox
      placeholder="All goods. Type a name or HS code"
      selectedLabel={hsCode ? data.goods.labelOf(hsCode) : ''}
      search={search}
      onSelect={onChange}
      onClear={() => onChange(null)}
    />
  );
}
