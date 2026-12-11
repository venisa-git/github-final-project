import { Compass, LogIn, LogOut, RotateCcw, Shield } from 'lucide-react';
import { useNavigation } from '../../context/NavigationContext';

export default function Header() {
  const {
    campus,
    locations,
    resetAll,
    selectedLocation,
    startLocation,
    destinationLocation,
    selectedCategory,
    currentUser,
    setIsAuthModalOpen,
    logout,
    activeView,
    navigateView
  } = useNavigation();

  const hasActiveState = Boolean(
    selectedLocation || startLocation || destinationLocation || selectedCategory !== 'all'
  );

  return (
    <header className="z-20 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2.5 shadow-sm sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
          <Compass className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
            Smart Campus Navigation — AIET, Mijar
          </h1>
          <p className="truncate text-xs text-slate-500">
            {campus.campusName} · {locations.length} Campus Locations
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {hasActiveState && activeView === 'map' && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:px-2.5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}

        {currentUser?.role === 'admin' && (
          <button
            type="button"
            onClick={() => navigateView(activeView === 'admin' ? 'map' : 'admin')}
            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold transition sm:px-2.5 ${
              activeView === 'admin'
                ? 'bg-indigo-600 text-white'
                : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>{activeView === 'admin' ? 'Map' : 'Admin'}</span>
          </button>
        )}

        {currentUser ? (
          <button
            type="button"
            onClick={logout}
            title={`Signed in as ${currentUser.name} (${currentUser.role})`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:px-2.5"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 sm:px-2.5"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}
