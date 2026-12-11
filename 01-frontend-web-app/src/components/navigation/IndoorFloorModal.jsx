import { Layers, X } from 'lucide-react';

export default function IndoorFloorModal({ building, indoorInfo, highlightFloor, onClose }) {
  if (!indoorInfo) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-semibold text-slate-900">Indoor Floor Directory</h3>
              <p className="text-xs text-slate-500">{building}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close indoor floor map"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 rounded-lg border border-indigo-100 bg-indigo-50/80 p-3 text-xs leading-relaxed text-indigo-900">
          {indoorInfo.directions}
        </p>

        <div className="mt-4 space-y-2.5">
          {[...(indoorInfo.floors || [])].reverse().map((fl) => {
            const isTarget = highlightFloor && fl.floor.toLowerCase() === highlightFloor.toLowerCase();
            return (
              <div
                key={fl.floor}
                className={`rounded-xl border p-3 ${
                  isTarget
                    ? 'border-indigo-300 bg-indigo-50/70'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-800">
                    {fl.floor}
                  </span>
                  {isTarget && (
                    <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Target Floor
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(fl.rooms || []).map((room) => (
                    <span
                      key={room}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {room}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
