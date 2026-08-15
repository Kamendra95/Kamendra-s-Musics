import { FILTERS } from '../data/songs';

export default function CategoryFilter({ value, onChange }) {
  return (
    <div className="filters" role="group" aria-label="Filter songs">
      {FILTERS.map((f) => (
        <button
          key={f.key}
          type="button"
          className={`chip ${value === f.key ? 'chip--active' : ''}`}
          onClick={() => onChange(f.key)}
          aria-pressed={value === f.key}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
