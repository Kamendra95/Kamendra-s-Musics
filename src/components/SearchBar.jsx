import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange }) {
  return (
    <label className="searchbar">
      <Search size={18} aria-hidden="true" />
      <input
        type="search"
        placeholder="Search songs or artists..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search songs or artists"
      />
    </label>
  );
}
