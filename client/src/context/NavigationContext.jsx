import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  adminCreateLocationRequest,
  adminDeleteLocationRequest,
  adminUpdateLocationRequest,
  adminUpsertEdgeRequest,
  fetchAdminGraphRequest,
  fetchProfileRequest,
  loadStoredAuth,
  loginRequest,
  registerRequest,
  saveStoredAuth,
  toggleFavoriteRequest
} from '../services/authService';
import {
  fetchLocations,
  fetchPopularLocations,
  getAllLocations,
  getCampusGraphData,
  getCampusInfo,
  getIndoorMaps,
  getLocationById,
  isApiConfigured,
  recordLocationVisit,
  searchLocations
} from '../services/locationService';
import { getWalkingRoute } from '../services/routingService';
import { findNearestLocation } from '../utils/pathfinder';

const NavigationContext = createContext(null);

export function NavigationProvider({ children }) {
  const campus = useMemo(() => getCampusInfo(), []);
  const indoorMaps = useMemo(() => getIndoorMaps(), []);
  const [graphData, setGraphData] = useState(() => getCampusGraphData());
  const [locations, setLocations] = useState(() => getAllLocations());
  const [popularLocations, setPopularLocations] = useState(() =>
    [...getAllLocations()]
      .sort((a, b) => (b.visitCount || 0) - (a.visitCount || 0))
      .slice(0, 5)
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [startLocation, setStartLocation] = useState(null);
  const [destinationLocation, setDestinationLocation] = useState(null);
  const [accessibleOnly, setAccessibleOnly] = useState(false);

  const [activeRoute, setActiveRoute] = useState(null);
  const [routeError, setRouteError] = useState(null);
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(true);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [dataSourceStatus, setDataSourceStatus] = useState(() =>
    isApiConfigured() ? 'waking' : 'local'
  );

  // GPS state (Level 3)
  const [userGps, setUserGps] = useState(null);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [gpsError, setGpsError] = useState(null);

  // Auth & Admin view state (Level 2)
  const initialAuth = useMemo(() => loadStoredAuth(), []);
  const [authToken, setAuthToken] = useState(initialAuth.token || '');
  const [currentUser, setCurrentUser] = useState(initialAuth.user || null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [activeView, setActiveView] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname === '/admin' ? 'admin' : 'map'
  );

  const mapVisibleLocations = useMemo(
    () => searchLocations('', locations, selectedCategory),
    [locations, selectedCategory]
  );

  const filteredLocations = useMemo(
    () => searchLocations(searchQuery, locations, selectedCategory),
    [searchQuery, locations, selectedCategory]
  );

  useEffect(() => {
    const onPopState = () => {
      setActiveView(window.location.pathname === '/admin' ? 'admin' : 'map');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateView = (view) => {
    setActiveView(view);
    const targetPath = view === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchLocations().then(({ locations: loaded, source }) => {
      if (cancelled) return;
      if (Array.isArray(loaded) && loaded.length > 0) {
        setLocations(loaded);
      }
      setDataSourceStatus(source);
    });

    fetchPopularLocations(5, locations).then((top) => {
      if (!cancelled && Array.isArray(top) && top.length > 0) {
        setPopularLocations(top);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Validate stored JWT session against live backend & refresh user profile/favorites
  useEffect(() => {
    if (!isApiConfigured() || !authToken || authToken === 'local-demo-token') return;
    let cancelled = false;
    fetchProfileRequest(authToken)
      .then((res) => {
        if (cancelled || !res?.user) return;
        setCurrentUser(res.user);
        saveStoredAuth({ token: authToken, user: res.user });
      })
      .catch((err) => {
        if (cancelled) return;
        // Clear stale sessions (e.g., after an in-memory server restart) while ignoring transient network timeouts
        const msg = String(err?.message || '').toLowerCase();
        if (msg.includes('not found') || msg.includes('invalid') || msg.includes('token') || msg.includes('expired')) {
          setAuthToken('');
          setCurrentUser(null);
          saveStoredAuth(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [authToken]);

  // Sync live walkway graph (nodes + edges) from backend when signed in as Admin
  useEffect(() => {
    if (!isApiConfigured() || !authToken || currentUser?.role !== 'admin') return;
    let cancelled = false;
    fetchAdminGraphRequest(authToken)
      .then((res) => {
        if (cancelled || !res) return;
        if (Array.isArray(res.nodes) && Array.isArray(res.edges)) {
          setGraphData({ nodes: res.nodes, edges: res.edges });
        }
      })
      .catch(() => {
        // Keep bundled graph fallback if admin graph fetch fails transiently
      });
    return () => {
      cancelled = true;
    };
  }, [authToken, currentUser?.role]);

  // Support QR-code & shareable URL deep links: ?start=<slug>&to=<slug>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const startSlug = params.get('start');
    const destSlug = params.get('to') || params.get('dest');

    if (startSlug) {
      const foundStart = getLocationById(startSlug, locations);
      if (foundStart) setStartLocation(foundStart);
    }
    if (destSlug) {
      const foundDest = getLocationById(destSlug, locations);
      if (foundDest) {
        setDestinationLocation(foundDest);
        setSelectedLocation(foundDest);
      }
    }
    // Run once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function computeRoute() {
      if (!startLocation || !destinationLocation) {
        setActiveRoute(null);
        setRouteError(null);
        return;
      }

      setIsCalculatingRoute(true);
      setRouteError(null);

      try {
        const result = await getWalkingRoute(startLocation.id, destinationLocation.id, {
          accessibleOnly,
          locations,
          graphData
        });
        if (cancelled) return;

        if (!result || !result.ok) {
          setActiveRoute(null);
          setRouteError(result?.message || 'Unable to calculate walking route.');
        } else {
          setActiveRoute(result);
          if (result.source) setDataSourceStatus(result.source);
        }
      } catch {
        if (!cancelled) {
          setActiveRoute(null);
          setRouteError('Failed to calculate walking route.');
        }
      } finally {
        if (!cancelled) {
          setIsCalculatingRoute(false);
        }
      }
    }

    computeRoute();
    return () => {
      cancelled = true;
    };
  }, [startLocation, destinationLocation, accessibleOnly, locations, graphData]);

  const selectLocation = (loc) => {
    setSelectedLocation(loc);
    setIsMobileSheetOpen(true);
    if (!loc) return;

    setLocations((prev) => {
      const updated = prev.map((item) =>
        item.id === loc.id ? { ...item, visitCount: (item.visitCount || 0) + 1 } : item
      );
      setPopularLocations(
        [...updated]
          .sort((a, b) => (b.visitCount || 0) - (a.visitCount || 0) || a.name.localeCompare(b.name))
          .slice(0, 5)
      );
      return updated;
    });
    recordLocationVisit(loc.id);
  };

  const setAsStart = (loc) => {
    setStartLocation(loc);
    setIsMobileSheetOpen(true);
  };

  const setAsDestination = (loc) => {
    setDestinationLocation(loc);
    setIsMobileSheetOpen(true);
  };

  const swapStartAndDestination = () => {
    setStartLocation(destinationLocation);
    setDestinationLocation(startLocation);
  };

  const clearRoute = () => {
    setStartLocation(null);
    setDestinationLocation(null);
    setActiveRoute(null);
    setRouteError(null);
  };

  const resetAll = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedLocation(null);
    setStartLocation(null);
    setDestinationLocation(null);
    setAccessibleOnly(false);
    setActiveRoute(null);
    setRouteError(null);
    setGpsError(null);
    setFitTrigger((prev) => prev + 1);
  };

  const fitCampus = () => {
    setFitTrigger((prev) => prev + 1);
  };

  const locateUserViaGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocatingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, accuracy } = pos.coords;
        const nearest = findNearestLocation(lat, lng, locations);
        setUserGps({
          lat,
          lng,
          accuracy: Math.round(accuracy || 0),
          nearestLocation: nearest?.location || null,
          distanceMeters: nearest?.distanceMeters ?? null
        });
        if (nearest?.location) {
          setStartLocation(nearest.location);
        }
        setIsLocatingGps(false);
      },
      (err) => {
        setGpsError(
          err.code === 1
            ? 'Location permission denied. Please pick your starting point manually.'
            : 'Unable to determine GPS position.'
        );
        setIsLocatingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  };

  const login = async (credentials) => {
    const res = await loginRequest(credentials);
    setAuthToken(res.token);
    setCurrentUser(res.user);
    saveStoredAuth(res);
    setIsAuthModalOpen(false);
    return res.user;
  };

  const register = async (details) => {
    const res = await registerRequest(details);
    setAuthToken(res.token);
    setCurrentUser(res.user);
    saveStoredAuth(res);
    setIsAuthModalOpen(false);
    return res.user;
  };

  const logout = () => {
    setAuthToken('');
    setCurrentUser(null);
    saveStoredAuth(null);
    if (activeView === 'admin') {
      navigateView('map');
    }
  };

  const toggleFavorite = async (locationId) => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const res = await toggleFavoriteRequest({
      token: authToken,
      locationId,
      currentFavorites: currentUser.favorites || []
    });
    const nextUser = { ...currentUser, favorites: res.favorites };
    setCurrentUser(nextUser);
    saveStoredAuth({ token: authToken, user: nextUser });
  };

  const adminAddLocation = async (locInput) => {
    const res = await adminCreateLocationRequest({ token: authToken, location: locInput });
    setLocations((prev) => [...prev, res.location]);
    return res.location;
  };

  const adminUpdateLocation = async (id, updates) => {
    const res = await adminUpdateLocationRequest({ token: authToken, id, updates });
    setLocations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...res.location } : item))
    );
    if (selectedLocation?.id === id) {
      setSelectedLocation((prev) => (prev ? { ...prev, ...res.location } : prev));
    }
    if (startLocation?.id === id) {
      setStartLocation((prev) => (prev ? { ...prev, ...res.location } : prev));
    }
    if (destinationLocation?.id === id) {
      setDestinationLocation((prev) => (prev ? { ...prev, ...res.location } : prev));
    }
    return res.location;
  };

  const adminDeleteLocation = async (id) => {
    await adminDeleteLocationRequest({ token: authToken, id });
    setLocations((prev) => prev.filter((item) => item.id !== id));
    if (selectedLocation?.id === id) setSelectedLocation(null);
    if (startLocation?.id === id) setStartLocation(null);
    if (destinationLocation?.id === id) setDestinationLocation(null);
  };

  const adminAddEdge = async (edgeInput) => {
    const res = await adminUpsertEdgeRequest({ token: authToken, edge: edgeInput });
    setGraphData((prev) => {
      const exists = prev.edges.some((e) => e.edgeId === res.edge.edgeId);
      return {
        ...prev,
        edges: exists
          ? prev.edges.map((e) => (e.edgeId === res.edge.edgeId ? res.edge : e))
          : [...prev.edges, res.edge]
      };
    });
    return res.edge;
  };

  const value = {
    campus,
    indoorMaps,
    graphData,
    locations,
    mapVisibleLocations,
    popularLocations,
    filteredLocations,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedLocation,
    setSelectedLocation,
    selectLocation,
    startLocation,
    destinationLocation,
    setAsStart,
    setAsDestination,
    swapStartAndDestination,
    clearRoute,
    resetAll,
    fitCampus,
    fitTrigger,
    accessibleOnly,
    setAccessibleOnly,
    activeRoute,
    routeError,
    isCalculatingRoute,
    isMobileSheetOpen,
    setIsMobileSheetOpen,
    dataSourceStatus,
    userGps,
    isLocatingGps,
    gpsError,
    locateUserViaGps,
    currentUser,
    authToken,
    isAuthModalOpen,
    setIsAuthModalOpen,
    login,
    register,
    logout,
    toggleFavorite,
    activeView,
    navigateView,
    adminAddLocation,
    adminUpdateLocation,
    adminDeleteLocation,
    adminAddEdge
  };

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used inside a NavigationProvider');
  }
  return ctx;
}
