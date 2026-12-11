import { Flame } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export default function PopularShortcuts() {
  const { popularLocations, selectLocation, selectedLocation } = useNavigation();

  if (!popularLocations || popularLocations.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        <Flame className="h-3.5 w-3.5 text-amber-500" />
        <span>Popular Places</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {popularLocations.map((loc) => {
          const isSelected = selectedLocation?.id === loc.id;
          return (
            <button
              key={loc.id}
              type="button"
              onClick={() => selectLocation(loc)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                isSelected
                  ? 'bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {loc.shortName}
            </button>
          );
        })}
      </div>
    </div>
  );
}
