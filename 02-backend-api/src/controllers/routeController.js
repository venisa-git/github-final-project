import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { getCachedGraph } from '../services/graphCacheService.js';
import { findLocationById } from '../services/locationService.js';
import { findShortestPath } from '../services/pathfindingService.js';

export async function getWalkingRoute(req, res, next) {
  try {
    const from = typeof req.query.from === 'string' ? req.query.from.trim() : '';
    const to = typeof req.query.to === 'string' ? req.query.to.trim() : '';
    const accessibleOnly = req.query.accessible === 'true';

    if (!from || !to) {
      return next(
        new AppError(400, 'INVALID_QUERY', 'Both "from" and "to" query parameters are required.')
      );
    }

    const [fromLoc, toLoc] = await Promise.all([
      findLocationById(from),
      findLocationById(to)
    ]);

    if (!fromLoc || !toLoc) {
      return next(
        new AppError(404, 'LOCATION_NOT_FOUND', 'Start or destination location not found.')
      );
    }

    const graph = getCachedGraph();
    const result = findShortestPath(graph, fromLoc, toLoc, {
      accessibleOnly,
      walkSpeedMpm: env.walkSpeedMpm
    });

    if (!result.ok) {
      return next(new AppError(result.status || 422, result.code, result.message));
    }

    res.json({
      from: result.from,
      to: result.to,
      distanceMeters: result.distanceMeters,
      estimatedMinutes: result.estimatedMinutes,
      nodeSequence: result.nodeSequence,
      pathCoordinates: result.pathCoordinates
    });
  } catch (err) {
    next(err);
  }
}
