import campusData from '../data/campusData.json';
import { computeWalkingRoute } from '../utils/pathfinder';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');

/**
 * Format distance in meters or kilometers for UI display.
 */
export function formatDistance(meters) {
  if (typeof meters !== 'number' || meters < 0) return '0 m';
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

/**
 * Calculate the shortest campus walking route.
 * Uses the Express API when VITE_API_BASE_URL is configured, falling back to local A* pathfinding
 * when offline or cold-starting.
 */
export async function getWalkingRoute(fromId, toId, options = {}) {
  if (!fromId || !toId) {
    return null;
  }

  if (API_BASE_URL) {
    try {
      const params = new URLSearchParams({
        from: fromId,
        to: toId,
        accessible: String(Boolean(options.accessibleOnly))
      });
      const response = await fetch(`${API_BASE_URL}/api/v1/route?${params.toString()}`, {
        signal: AbortSignal.timeout(4000)
      });
      if (response.ok) {
        const payload = await response.json();
        return { ok: true, status: 200, source: 'api', ...payload };
      }
      if (response.status >= 400 && response.status < 500) {
        const errorPayload = await response.json().catch(() => null);
        return {
          ok: false,
          status: response.status,
          code: errorPayload?.error?.code || 'ROUTE_ERROR',
          message: errorPayload?.error?.message || 'Unable to calculate walking route.'
        };
      }
    } catch {
      // Fall back to client-side pathfinder when backend is unavailable or cold-starting.
    }
  }

  const graphOverride = options.graphData
    ? {
        ...campusData,
        locations: options.locations || campusData.locations,
        nodes: options.graphData.nodes || campusData.nodes,
        edges: options.graphData.edges || campusData.edges
      }
    : campusData;

  const localResult = computeWalkingRoute(graphOverride, fromId, toId, options);
  return { ...localResult, source: API_BASE_URL ? 'fallback' : 'local' };
}
