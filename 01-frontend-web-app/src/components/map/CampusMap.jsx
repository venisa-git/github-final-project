import L from 'leaflet';
import { Maximize2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  ZoomControl
} from 'react-leaflet';
import { useNavigation } from '../../context/NavigationContext';
import RoutePolyline from './RoutePolyline';

function createPinIcon({ color, ringColor, label, scale = 1 }) {
  const size = Math.round(28 * scale);
  return L.divIcon({
    className: 'custom-campus-pin',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      border:3px solid #ffffff;
      box-shadow:0 2px 8px rgba(15,23,42,0.35), 0 0 0 3px ${ringColor};
      display:flex;
      align-items:center;
      justify-content:center;
      color:#ffffff;
      font-weight:700;
      font-size:11px;
      font-family:system-ui,sans-serif;
    ">${label}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

function MapViewController({ campus, selectedLocation, activeRoute, fitTrigger, userGps }) {
  const map = useMap();

  useEffect(() => {
    if (selectedLocation && !activeRoute) {
      map.flyTo([selectedLocation.coordinates.lat, selectedLocation.coordinates.lng], 18, {
        duration: 0.65
      });
    }
  }, [map, selectedLocation, activeRoute]);

  useEffect(() => {
    if (fitTrigger > 0) {
      map.flyTo([campus.center.lat, campus.center.lng], campus.defaultZoom, {
        duration: 0.65
      });
    }
  }, [map, campus, fitTrigger]);

  useEffect(() => {
    if (userGps && !activeRoute) {
      map.flyTo([userGps.lat, userGps.lng], 18, { duration: 0.65 });
    }
  }, [map, userGps, activeRoute]);

  return null;
}

export default function CampusMap() {
  const {
    campus,
    mapVisibleLocations,
    selectedLocation,
    startLocation,
    destinationLocation,
    activeRoute,
    selectLocation,
    fitCampus,
    fitTrigger,
    userGps
  } = useNavigation();

  const center = [campus.center.lat, campus.center.lng];

  // Keep active start, destination, and selected pins visible even when a category filter is active.
  const displayedLocations = useMemo(() => {
    const map = new Map(mapVisibleLocations.map((loc) => [loc.id, loc]));
    for (const pinned of [selectedLocation, startLocation, destinationLocation]) {
      if (pinned && !map.has(pinned.id)) {
        map.set(pinned.id, pinned);
      }
    }
    return Array.from(map.values());
  }, [mapVisibleLocations, selectedLocation, startLocation, destinationLocation]);

  const icons = useMemo(
    () => ({
      default: createPinIcon({
        color: '#2563eb',
        ringColor: 'rgba(37,99,235,0.2)',
        label: '•',
        scale: 0.88
      }),
      selected: createPinIcon({
        color: '#4f46e5',
        ringColor: 'rgba(79,70,229,0.38)',
        label: '★',
        scale: 1.15
      }),
      start: createPinIcon({
        color: '#059669',
        ringColor: 'rgba(5,150,105,0.35)',
        label: 'S',
        scale: 1.15
      }),
      destination: createPinIcon({
        color: '#e11d48',
        ringColor: 'rgba(225,29,72,0.35)',
        label: 'D',
        scale: 1.15
      })
    }),
    []
  );

  const getMarkerIcon = (loc) => {
    if (startLocation?.id === loc.id) return icons.start;
    if (destinationLocation?.id === loc.id) return icons.destination;
    if (selectedLocation?.id === loc.id) return icons.selected;
    return icons.default;
  };

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={center}
        zoom={campus.defaultZoom}
        className="z-0 h-full w-full"
        maxBounds={[campus.bounds.southWest, campus.bounds.northEast]}
        minZoom={15}
        maxZoom={19}
        zoomControl={false}
      >
        <ZoomControl position="topright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapViewController
          campus={campus}
          selectedLocation={selectedLocation}
          activeRoute={activeRoute}
          fitTrigger={fitTrigger}
          userGps={userGps}
        />

        <RoutePolyline />

        {userGps && (
          <CircleMarker
            center={[userGps.lat, userGps.lng]}
            radius={8}
            pathOptions={{
              color: '#ffffff',
              weight: 3,
              fillColor: '#0284c7',
              fillOpacity: 1
            }}
          >
            <Tooltip permanent direction="top" offset={[0, -8]}>
              <span className="text-[11px] font-semibold">You are here</span>
            </Tooltip>
          </CircleMarker>
        )}

        {displayedLocations.map((loc) => (
          <Marker
            key={loc.id}
            position={[loc.coordinates.lat, loc.coordinates.lng]}
            icon={getMarkerIcon(loc)}
            eventHandlers={{
              click: () => selectLocation(loc)
            }}
          >
            <Tooltip direction="top" offset={[0, -10]} opacity={0.95}>
              <span className="font-medium">{loc.shortName}</span>
            </Tooltip>
            <Popup>
              <div className="min-w-[160px] text-sm">
                <p className="font-semibold text-slate-900">{loc.name}</p>
                <p className="text-xs text-slate-600">
                  {loc.building} · {loc.floor}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <button
        type="button"
        onClick={fitCampus}
        title="Reset map to full campus view"
        className="absolute right-2.5 top-[86px] z-10 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-md backdrop-blur transition hover:bg-white"
      >
        <Maximize2 className="h-3.5 w-3.5" />
        Fit Campus
      </button>
    </div>
  );
}
