import campusData from '../data/campusData.json';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

/**
 * Return campus metadata and bounds from the local JSON dataset.
 */
export function getCampusInfo() {
  return campusData.campus;
}

/**
 * Return walkway nodes and edges from bundled JSON.
 */
export function getCampusGraphData() {
  return {
    nodes: campusData.nodes || [],
    edges: campusData.edges || []
  };
}

/**
 * Return indoor floor metadata keyed by building name.
 */
export function getIndoorMaps() {
  return campusData.indoorMaps || {};
}

/**
 * Return all active campus Points of Interest (POIs) from bundled JSON.
 */
export function getAllLocations() {
  return campusData.locations;
}

/**
 * Fetch campus POIs from the Express API when VITE_API_BASE_URL is configured,
 * falling back cleanly to bundled campusData.json.
 */
export async function fetchLocations() {
  if (!API_BASE_URL) {
    return { locations: campusData.locations, source: 'local' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/locations`, {
      signal: AbortSignal.timeout(4000)
    });
    if (response.ok) {
      const payload = await response.json();
      if (Array.isArray(payload.locations) && payload.locations.length > 0) {
        return { locations: payload.locations, source: 'api' };
      }
    }
  } catch {
    // Fall back to bundled JSON if Express API is offline or waking up.
  }

  return { locations: campusData.locations, source: 'fallback' };
}

/**
 * Fetch top popular POIs from Express API or sort local locations by visitCount.
 */
export async function fetchPopularLocations(limit = 5, sourceLocations = campusData.locations) {
  if (API_BASE_URL) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/locations/popular?limit=${limit}`, {
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload.locations) && payload.locations.length > 0) {
          return payload.locations;
        }
      }
    } catch {
      // Fallback to local visitCount ranking
    }
  }

  return [...sourceLocations]
    .sort((a, b) => (b.visitCount || 0) - (a.visitCount || 0) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/**
 * Record a POI inspection (calls GET /api/v1/locations/:id when API is configured).
 */
export async function recordLocationVisit(id) {
  if (!API_BASE_URL || !id) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/locations/${encodeURIComponent(id)}`, {
      signal: AbortSignal.timeout(3000)
    });
    if (res.ok) {
      const payload = await res.json();
      return payload.location || null;
    }
  } catch {
    // Ignore transient errors
  }
  return null;
}

/**
 * Find a single campus POI by id or slug.
 */
export function getLocationById(id, sourceLocations = campusData.locations) {
  return sourceLocations.find((loc) => loc.id === id || loc.slug === id) || null;
}

/**
 * Filter campus POIs by category and partial text match across name, shortName, building, category, and description.
 */
export function searchLocations(
  query = '',
  sourceLocations = campusData.locations,
  category = 'all'
) {
  const normalizedCategory = String(category || 'all').trim().toLowerCase();
  const byCategory =
    normalizedCategory && normalizedCategory !== 'all'
      ? sourceLocations.filter((loc) => loc.category?.toLowerCase() === normalizedCategory)
      : sourceLocations;

  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return byCategory;
  }

  return byCategory.filter((loc) => {
    const haystack = [loc.name, loc.shortName, loc.building, loc.category, loc.description]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}
