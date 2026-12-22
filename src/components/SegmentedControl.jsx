import './SegmentedControl.css';

/** A row of joined buttons where one is always on. options: [{ value, label }] */
export const SegmentedControl = ({ options, value, onChange }) => (
  <div className="segmented">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        className={option.value === value ? 'segmented__option--on' : ''}
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </button>
    ))}
  </div>
);
