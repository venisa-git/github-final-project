import { MapPin, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { useNavigation } from '../../context/NavigationContext';

function CoordinatePicker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({
        lat: Number(e.latlng.lat.toFixed(6)),
        lng: Number(e.latlng.lng.toFixed(6))
      });
    }
  });
  return null;
}

function MapRecenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      map.panTo([lat, lng], { animate: true });
    }
  }, [map, lat, lng]);
  return null;
}

export default function AdminDashboard() {
  const {
    campus,
    locations,
    graphData,
    adminAddLocation,
    adminUpdateLocation,
    adminDeleteLocation,
    adminAddEdge,
    navigateView
  } = useNavigation();

  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [category, setCategory] = useState('academic');
  const [building, setBuilding] = useState('');
  const [floor, setFloor] = useState('Ground Floor');
  const [timings, setTimings] = useState('08:30 AM - 05:30 PM');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState(campus.center.lat);
  const [lng, setLng] = useState(campus.center.lng);
  const [nearestNodeId, setNearestNodeId] = useState(graphData.nodes[0]?.nodeId || '');
  const [statusMessage, setStatusMessage] = useState('');

  // Walkway edge form
  const [edgeFrom, setEdgeFrom] = useState(graphData.nodes[0]?.nodeId || '');
  const [edgeTo, setEdgeTo] = useState(graphData.nodes[1]?.nodeId || '');
  const [distanceMeters, setDistanceMeters] = useState('80');
  const [isAccessible, setIsAccessible] = useState(true);

  const resetLocationForm = () => {
    setEditingId(null);
    setName('');
    setShortName('');
    setCategory('academic');
    setBuilding('');
    setFloor('Ground Floor');
    setTimings('08:30 AM - 05:30 PM');
    setDescription('');
    setLat(campus.center.lat);
    setLng(campus.center.lng);
    setNearestNodeId(graphData.nodes[0]?.nodeId || '');
  };

  const handleStartEdit = (loc) => {
    setEditingId(loc.id);
    setName(loc.name || '');
    setShortName(loc.shortName || '');
    setCategory(loc.category || 'academic');
    setBuilding(loc.building || '');
    setFloor(loc.floor || 'Ground Floor');
    setTimings(loc.timings || '08:30 AM - 05:30 PM');
    setDescription(loc.description || '');
    setLat(loc.coordinates?.lat ?? campus.center.lat);
    setLng(loc.coordinates?.lng ?? campus.center.lng);
    setNearestNodeId(loc.nearestNodeId || graphData.nodes[0]?.nodeId || '');
    setStatusMessage(`Editing "${loc.name}". Update fields or click the mini map to adjust coordinates.`);
  };

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    try {
      const payload = {
        name: name.trim(),
        shortName: shortName.trim(),
        category,
        building: building.trim(),
        floor: floor.trim() || 'Ground Floor',
        timings: timings.trim() || '08:30 AM - 05:30 PM',
        description: description.trim() || `${name.trim()} located in ${building.trim() || 'Campus'}.`,
        coordinates: { lat: Number(lat), lng: Number(lng) },
        nearestNodeId
      };

      if (editingId) {
        await adminUpdateLocation(editingId, payload);
        resetLocationForm();
        setStatusMessage('Campus location updated successfully.');
      } else {
        const id = shortName
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        await adminAddLocation({
          id: id || `poi-${Date.now()}`,
          slug: id || `poi-${Date.now()}`,
          ...payload
        });
        resetLocationForm();
        setStatusMessage('Campus location added successfully.');
      }
    } catch (err) {
      setStatusMessage(err.message || 'Failed to save location.');
    }
  };

  const handleAddEdge = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    try {
      await adminAddEdge({
        edgeId: `e-admin-${Date.now()}`,
        from: edgeFrom,
        to: edgeTo,
        distanceMeters: Number(distanceMeters),
        bidirectional: true,
        isAccessible
      });
      setStatusMessage('Walkway edge saved and route graph updated.');
    } catch (err) {
      setStatusMessage(err.message || 'Failed to add walkway edge.');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Campus Admin Dashboard</h2>
            <p className="text-xs text-slate-500">
              Manage POIs, pick coordinates from the map, and maintain walkway edges.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateView('map')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Map
          </button>
        </div>

        {statusMessage && (
          <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-800">
            {statusMessage}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Add / Edit Location + Map Picker */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {editingId ? 'Edit Campus Location' : 'Add Campus Location'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Click anywhere on the mini map to set POI coordinates.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    resetLocationForm();
                    setStatusMessage('');
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="mt-3 h-52 overflow-hidden rounded-lg border border-slate-200">
              <MapContainer
                center={[lat, lng]}
                zoom={17}
                className="z-0 h-full w-full"
              >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapRecenter lat={lat} lng={lng} />
                <CoordinatePicker
                  onPick={(coords) => {
                    setLat(coords.lat);
                    setLng(coords.lng);
                  }}
                />
                <Marker position={[lat, lng]} />
              </MapContainer>
            </div>

            <form onSubmit={handleSaveLocation} className="mt-3 grid grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Location Name"
                className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                placeholder="Short Name (e.g., AI Lab)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="academic">Academic</option>
                <option value="laboratory">Laboratory</option>
                <option value="library">Library</option>
                <option value="office">Office</option>
                <option value="canteen">Canteen</option>
                <option value="hostel">Hostel</option>
                <option value="auditorium">Auditorium</option>
                <option value="gate">Gate</option>
                <option value="sports">Sports</option>
                <option value="medical">Medical</option>
                <option value="other">Other</option>
              </select>
              <input
                type="text"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder="Building Name"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="Floor"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={timings}
                onChange={(e) => setTimings(e.target.value)}
                placeholder="Hours (e.g., 08:30 AM - 05:30 PM)"
                className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short Description (optional)"
                className="col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.000001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                aria-label="Latitude"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                step="0.000001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                aria-label="Longitude"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={nearestNodeId}
                onChange={(e) => setNearestNodeId(e.target.value)}
                className="col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                {graphData.nodes.map((node) => (
                  <option key={node.nodeId} value={node.nodeId}>
                    Entrance Node: {node.label || node.nodeId}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                {editingId ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {editingId ? 'Save Changes' : 'Add Location'}
              </button>
            </form>
          </section>

          {/* Manage Walkway Edges & POI List */}
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">Add / Update Walkway Edge</h3>
              <form onSubmit={handleAddEdge} className="mt-3 grid grid-cols-2 gap-2.5">
                <select
                  value={edgeFrom}
                  onChange={(e) => setEdgeFrom(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {graphData.nodes.map((node) => (
                    <option key={node.nodeId} value={node.nodeId}>
                      From: {node.label || node.nodeId}
                    </option>
                  ))}
                </select>
                <select
                  value={edgeTo}
                  onChange={(e) => setEdgeTo(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  {graphData.nodes.map((node) => (
                    <option key={node.nodeId} value={node.nodeId}>
                      To: {node.label || node.nodeId}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  required
                  value={distanceMeters}
                  onChange={(e) => setDistanceMeters(e.target.value)}
                  placeholder="Distance (meters)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={isAccessible}
                    onChange={(e) => setIsAccessible(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Wheelchair / Step-free
                </label>
                <button
                  type="submit"
                  className="col-span-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  Save Walkway Edge
                </button>
              </form>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <h3 className="text-sm font-semibold text-slate-900">
                Active Campus Locations ({locations.length})
              </h3>
              <ul className="mt-3 max-h-64 divide-y divide-slate-100 overflow-y-auto">
                {locations.map((loc) => (
                  <li key={loc.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900">{loc.name}</p>
                        <p className="truncate text-[11px] text-slate-500">
                          {loc.category} · {loc.building}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(loc)}
                        aria-label={`Edit ${loc.name}`}
                        className="rounded-md p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingId === loc.id) resetLocationForm();
                          adminDeleteLocation(loc.id);
                        }}
                        aria-label={`Delete ${loc.name}`}
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
