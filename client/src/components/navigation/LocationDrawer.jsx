import { Building2, Clock, Flag, Heart, Layers, Navigation, QrCode, X } from 'lucide-react';
import { useState } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import IndoorFloorModal from './IndoorFloorModal';
import QrShareModal from './QrShareModal';

export default function LocationDrawer() {
  const {
    selectedLocation,
    setSelectedLocation,
    startLocation,
    destinationLocation,
    setAsStart,
    setAsDestination,
    currentUser,
    toggleFavorite,
    indoorMaps
  } = useNavigation();

  const [showQrModal, setShowQrModal] = useState(false);
  const [showFloorModal, setShowFloorModal] = useState(false);

  if (!selectedLocation) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-xs text-slate-500">
        Tap any campus pin on the map or choose a place from Search to view building details,
        timings, and navigation actions.
      </div>
    );
  }

  const isStart = startLocation?.id === selectedLocation.id;
  const isDest = destinationLocation?.id === selectedLocation.id;
  const isFavorite = currentUser?.favorites?.includes(selectedLocation.id);
  const indoorInfo = indoorMaps?.[selectedLocation.building] || null;

  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              {selectedLocation.category}
            </span>
            <h3 className="mt-1.5 text-base font-semibold text-slate-900">
              {selectedLocation.name}
            </h3>
            <p className="text-xs font-medium text-slate-500">{selectedLocation.shortName}</p>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleFavorite(selectedLocation.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              title={isFavorite ? 'Remove favorite' : 'Save favorite'}
              className={`rounded-lg p-1.5 transition ${
                isFavorite
                  ? 'bg-rose-50 text-rose-600'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setSelectedLocation(null)}
              aria-label="Close location details"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          {selectedLocation.description}
        </p>

        <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <dt className="font-medium text-slate-700">Building:</dt>
            <dd>{selectedLocation.building}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Layers className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <dt className="font-medium text-slate-700">Floor:</dt>
            <dd>{selectedLocation.floor}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <dt className="font-medium text-slate-700">Hours:</dt>
            <dd>{selectedLocation.timings}</dd>
          </div>
        </dl>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setAsStart(selectedLocation)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              isStart
                ? 'bg-emerald-600 text-white'
                : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            <Navigation className="h-3.5 w-3.5" />
            {isStart ? 'Start Selected' : 'Set as Start'}
          </button>

          <button
            type="button"
            onClick={() => setAsDestination(selectedLocation)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              isDest
                ? 'bg-rose-600 text-white'
                : 'border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100'
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            {isDest ? 'Dest Selected' : 'Set as Dest'}
          </button>
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <QrCode className="h-3.5 w-3.5" />
            QR Sign Link
          </button>

          {indoorInfo && (
            <button
              type="button"
              onClick={() => setShowFloorModal(true)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <Layers className="h-3.5 w-3.5" />
              Indoor Floors
            </button>
          )}
        </div>
      </section>

      {showQrModal && (
        <QrShareModal location={selectedLocation} onClose={() => setShowQrModal(false)} />
      )}
      {showFloorModal && indoorInfo && (
        <IndoorFloorModal
          building={selectedLocation.building}
          indoorInfo={indoorInfo}
          highlightFloor={selectedLocation.floor}
          onClose={() => setShowFloorModal(false)}
        />
      )}
    </>
  );
}
