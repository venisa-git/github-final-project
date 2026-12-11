import { MapPin, Search, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigation } from '../../context/NavigationContext';

const CATEGORY_BADGES = {
  gate: 'bg-emerald-100 text-emerald-800',
  office: 'bg-amber-100 text-amber-800',
  laboratory: 'bg-indigo-100 text-indigo-800',
  academic: 'bg-blue-100 text-blue-800',
  library: 'bg-purple-100 text-purple-800',
  auditorium: 'bg-pink-100 text-pink-800',
  canteen: 'bg-orange-100 text-orange-800',
  hostel: 'bg-teal-100 text-teal-800',
  sports: 'bg-lime-100 text-lime-800',
  medical: 'bg-rose-100 text-rose-800',
  other: 'bg-slate-100 text-slate-700'
};

export default function SearchBar() {
  const { searchQuery, setSearchQuery, filteredLocations, selectLocation } = useNavigation();
  const [isFocused, setIsFocused] = useState(false);

  const showDropdown = isFocused && searchQuery.trim().length > 0;

  const handleSelect = (loc) => {
    selectLocation(loc);
    setSearchQuery(loc.name);
    setIsFocused(false);
  };

  const handleClear = () => {
    setSearchQuery('');
  };

  return (
    <div className="relative">
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 150)}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setIsFocused(true);
          }}
          placeholder="Search buildings, CS Lab, library, offices..."
          aria-label="Search campus buildings and facilities"
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2.5 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
          {filteredLocations.length === 0 ? (
            <div className="px-4 py-3 text-center text-sm text-slate-500">
              <p>No campus locations matched &ldquo;{searchQuery}&rdquo;.</p>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
                className="mt-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                Reset search
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredLocations.map((loc) => (
                <li key={loc.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(loc)}
                    className="flex w-full items-start justify-between gap-2 px-3.5 py-2.5 text-left transition hover:bg-indigo-50/70"
                  >
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                      <div>
                        <p className="text-sm font-medium text-slate-900">{loc.name}</p>
                        <p className="text-xs text-slate-500">
                          {loc.shortName} · {loc.building}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                        CATEGORY_BADGES[loc.category] || CATEGORY_BADGES.other
                      }`}
                    >
                      {loc.category}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
