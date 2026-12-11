import { useNavigation } from '../../context/NavigationContext';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'library', label: 'Library' },
  { id: 'laboratory', label: 'Labs' },
  { id: 'canteen', label: 'Canteen' },
  { id: 'office', label: 'Offices' },
  { id: 'hostel', label: 'Hostels' },
  { id: 'academic', label: 'Academic' }
];

export default function CategoryChips() {
  const { selectedCategory, setSelectedCategory } = useNavigation();

  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto pb-1"
      role="group"
      aria-label="Filter locations by category"
    >
      {CATEGORIES.map((cat) => {
        const active = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              active
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
