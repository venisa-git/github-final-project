import L from 'leaflet';
import { useEffect } from 'react';
import { CircleMarker, Polyline, useMap } from 'react-leaflet';
import { useNavigation } from '../../context/NavigationContext';

export default function RoutePolyline() {
  const map = useMap();
  const { activeRoute } = useNavigation();

  const coords = activeRoute?.pathCoordinates;

  useEffect(() => {
    if (coords && coords.length >= 2) {
      const bounds = L.latLngBounds(coords);
      map.fitBounds(bounds, {
        padding: [48, 48],
        maxZoom: 18,
        animate: true
      });
    }
  }, [map, coords]);

  if (!coords || coords.length < 2) {
    return null;
  }

  return (
    <>
      {/* White outer casing for contrast over OpenStreetMap paths */}
      <Polyline
        positions={coords}
        pathOptions={{
          color: '#ffffff',
          weight: 9,
          opacity: 0.9,
          lineCap: 'round',
          lineJoin: 'round'
        }}
      />

      {/* Primary walking route line */}
      <Polyline
        positions={coords}
        pathOptions={{
          color: '#4f46e5',
          weight: 5,
          opacity: 0.95,
          dashArray: '10 8',
          lineCap: 'round',
          lineJoin: 'round'
        }}
      />

      {/* Intermediate walkway junction waypoints */}
      {coords.slice(1, -1).map((point, index) => (
        <CircleMarker
          key={`${point[0]}-${point[1]}-${index}`}
          center={point}
          radius={4}
          pathOptions={{
            color: '#ffffff',
            weight: 2,
            fillColor: '#4f46e5',
            fillOpacity: 1
          }}
        />
      ))}
    </>
  );
}
