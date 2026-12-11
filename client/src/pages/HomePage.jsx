import { ChevronDown, ChevronUp } from 'lucide-react';
import { useRef } from 'react';
import AdminDashboard from '../components/admin/AdminDashboard';
import AuthModal from '../components/auth/AuthModal';
import Header from '../components/common/Header';
import CampusMap from '../components/map/CampusMap';
import CategoryChips from '../components/navigation/CategoryChips';
import LocationDrawer from '../components/navigation/LocationDrawer';
import PopularShortcuts from '../components/navigation/PopularShortcuts';
import RoutePlanner from '../components/navigation/RoutePlanner';
import SearchBar from '../components/navigation/SearchBar';
import { useNavigation } from '../context/NavigationContext';
import { formatDistance } from '../services/routingService';

export default function HomePage() {
  const {
    isMobileSheetOpen,
    setIsMobileSheetOpen,
    startLocation,
    destinationLocation,
    activeRoute,
    activeView,
    currentUser,
    setIsAuthModalOpen,
    navigateView
  } = useNavigation();

  const touchStartY = useRef(null);

  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartY.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
    const delta = endY - touchStartY.current;
    if (delta < -30) setIsMobileSheetOpen(true);
    else if (delta > 30) setIsMobileSheetOpen(false);
    touchStartY.current = null;
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
      <Header />

      {activeView === 'admin' ? (
        currentUser?.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-sm font-medium text-slate-700">
              Administrator sign-in is required to access the Campus Admin Dashboard.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Sign In as Admin
              </button>
              <button
                type="button"
                onClick={() => navigateView('map')}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Back to Map
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="relative flex flex-1 flex-col overflow-hidden md:flex-row">
          {/* Desktop Sidebar */}
          <aside className="hidden w-96 shrink-0 flex-col gap-3.5 overflow-y-auto border-r border-slate-200 bg-white p-4 md:flex">
            <SearchBar />
            <CategoryChips />
            <PopularShortcuts />
            <RoutePlanner />
            <LocationDrawer />
          </aside>

          {/* Map Canvas */}
          <main className="relative flex-1">
            {/* Mobile Floating Search Bar */}
            <div className="pointer-events-auto absolute left-3 right-14 top-3 z-20 md:hidden">
              <SearchBar />
            </div>

            <CampusMap />

            {/* Mobile Swipeable / Collapsible Bottom Sheet */}
            <div className="absolute bottom-0 left-0 right-0 z-20 rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl md:hidden">
              <button
                type="button"
                onClick={() => setIsMobileSheetOpen((prev) => !prev)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="flex w-full flex-col items-center px-4 pb-2 pt-1.5 text-left"
              >
                <span className="mb-1.5 h-1 w-10 rounded-full bg-slate-300" />
                <div className="flex w-full items-center justify-between">
                  <span className="truncate text-xs font-semibold text-slate-700">
                    {activeRoute && startLocation && destinationLocation
                      ? `${startLocation.shortName} -> ${destinationLocation.shortName} · ${formatDistance(
                          activeRoute.distanceMeters
                        )} (~${activeRoute.estimatedMinutes} min)`
                      : startLocation && destinationLocation
                      ? `${startLocation.shortName} -> ${destinationLocation.shortName}`
                      : 'Route Planner & Location Details'}
                  </span>
                  {isMobileSheetOpen ? (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                  ) : (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                  )}
                </div>
              </button>

              {isMobileSheetOpen && (
                <div className="max-h-[48vh] space-y-3 overflow-y-auto px-3 pb-4">
                  <CategoryChips />
                  <PopularShortcuts />
                  <RoutePlanner />
                  <LocationDrawer />
                </div>
              )}
            </div>
          </main>
        </div>
      )}

      <AuthModal />
    </div>
  );
}
