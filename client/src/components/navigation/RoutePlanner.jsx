import {
  Accessibility,
  ArrowUpDown,
  Clock,
  Crosshair,
  Flag,
  Footprints,
  Navigation,
  Route,
  Trash2,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { formatDistance } from '../../services/routingService';
import { generateTurnByTurnSteps } from '../../utils/directions';

export default function RoutePlanner() {
  const {
    locations,
    graphData,
    indoorMaps,
    startLocation,
    destinationLocation,
    setAsStart,
    setAsDestination,
    swapStartAndDestination,
    clearRoute,
    accessibleOnly,
    setAccessibleOnly,
    activeRoute,
    routeError,
    isCalculatingRoute,
    dataSourceStatus,
    locateUserViaGps,
    isLocatingGps,
    gpsError,
    userGps
  } = useNavigation();

  const [isSpeaking, setIsSpeaking] = useState(false);

  const turnSteps = useMemo(() => {
    if (!activeRoute || !startLocation || !destinationLocation) return [];
    return generateTurnByTurnSteps({
      fromLoc: startLocation,
      toLoc: destinationLocation,
      nodeSequence: activeRoute.nodeSequence || [],
      nodes: graphData.nodes || [],
      indoorMaps,
      accessibleOnly
    });
  }, [activeRoute, startLocation, destinationLocation, graphData.nodes, indoorMaps, accessibleOnly]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [activeRoute]);

  const handleToggleVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    if (turnSteps.length === 0) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(turnSteps.join(' '));
    utterance.rate = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectChange = (type, id) => {
    const found = locations.find((loc) => loc.id === id) || null;
    if (type === 'start') {
      setAsStart(found);
    } else {
      setAsDestination(found);
    }
  };

  const handleQuickDemo = () => {
    const gate = locations.find((l) => l.id === 'main-gate');
    const csLab = locations.find((l) => l.id === 'cs-lab');
    if (gate && csLab) {
      setAsStart(gate);
      setAsDestination(csLab);
    }
  };

  const isSameLocation =
    startLocation && destinationLocation && startLocation.id === destinationLocation.id;

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Route Planner
          </h2>
          {dataSourceStatus === 'api' && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
              Live API
            </span>
          )}
          {dataSourceStatus === 'waking' && (
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
              Connecting API...
            </span>
          )}
          {dataSourceStatus === 'fallback' && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
              Offline Fallback
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={locateUserViaGps}
            disabled={isLocatingGps}
            title="Use current GPS location as Start"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <Crosshair className="h-3 w-3 text-sky-600" />
            {isLocatingGps ? 'Locating...' : 'My GPS'}
          </button>
          {(startLocation || destinationLocation) && (
            <button
              type="button"
              onClick={clearRoute}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      {gpsError && (
        <p className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
          {gpsError}
        </p>
      )}
      {userGps?.nearestLocation && (
        <p className="mb-2 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1.5 text-[11px] text-sky-800">
          GPS snapped to <strong>{userGps.nearestLocation.shortName}</strong> (~
          {userGps.distanceMeters} m away).
        </p>
      )}

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"
            title="Starting Point"
          >
            <Navigation className="h-3.5 w-3.5" />
          </span>
          <select
            value={startLocation?.id || ''}
            onChange={(e) => handleSelectChange('start', e.target.value)}
            aria-label="Select starting location"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">Select starting location...</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.shortName} — {loc.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between gap-2 pl-8 pr-1">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={accessibleOnly}
              onChange={(e) => setAccessibleOnly(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <Accessibility className="h-3.5 w-3.5 text-indigo-600" />
            <span>Accessible Route Only</span>
          </label>

          <button
            type="button"
            onClick={swapStartAndDestination}
            disabled={!startLocation && !destinationLocation}
            aria-label="Swap start and destination"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            Swap
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700"
            title="Destination"
          >
            <Flag className="h-3.5 w-3.5" />
          </span>
          <select
            value={destinationLocation?.id || ''}
            onChange={(e) => handleSelectChange('destination', e.target.value)}
            aria-label="Select destination location"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">Select destination...</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.shortName} — {loc.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Route Result / Status Banner */}
      <div className="mt-3">
        {isCalculatingRoute ? (
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-500">
            Calculating shortest campus walking path...
          </div>
        ) : routeError ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
            {routeError}
          </div>
        ) : isSameLocation ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">
            You are already at {startLocation.shortName} (0 m · 0 min walk).
          </div>
        ) : activeRoute ? (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/90 p-3 text-indigo-950">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Footprints className="h-4 w-4 text-indigo-600" />
                <span className="text-sm font-bold">
                  {formatDistance(activeRoute.distanceMeters)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-indigo-700 shadow-sm">
                  <Clock className="h-3.5 w-3.5" />
                  <span>~{activeRoute.estimatedMinutes} min walk</span>
                </div>
                {typeof window !== 'undefined' && 'speechSynthesis' in window && (
                  <button
                    type="button"
                    onClick={handleToggleVoice}
                    aria-label={isSpeaking ? 'Stop voice directions' : 'Speak directions'}
                    title={isSpeaking ? 'Stop voice' : 'Voice-guided directions'}
                    className={`rounded-full p-1.5 shadow-sm transition ${
                      isSpeaking
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-3.5 w-3.5" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
            <p className="mt-1.5 text-xs text-indigo-800">
              {startLocation.shortName} &rarr; {destinationLocation.shortName} (
              {activeRoute.nodeSequence.length} pathway waypoints)
            </p>

            {turnSteps.length > 0 && (
              <ol className="mt-2 space-y-1 border-t border-indigo-200/70 pt-2 text-[11px] text-indigo-900">
                {turnSteps.map((step, idx) => (
                  <li key={`${idx}-${step.slice(0, 12)}`}>
                    {idx + 1}. {step}
                  </li>
                ))}
              </ol>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
            <span>Pick start &amp; destination or try:</span>
            <button
              type="button"
              onClick={handleQuickDemo}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              <Route className="h-3.5 w-3.5" />
              Main Gate &rarr; CS Lab
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
