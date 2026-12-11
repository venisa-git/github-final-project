import { AppError } from '../middleware/errorHandler.js';
import {
  findLocationById,
  getPopularLocations,
  listLocations
} from '../services/locationService.js';

export async function getLocations(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const locations = await listLocations({ search, category });
    res.json({ count: locations.length, locations });
  } catch (err) {
    next(err);
  }
}

export async function getPopular(req, res, next) {
  try {
    const limit = Number(req.query.limit) || 5;
    const locations = await getPopularLocations(limit);
    res.json({ count: locations.length, locations });
  } catch (err) {
    next(err);
  }
}

export async function getLocationById(req, res, next) {
  try {
    const location = await findLocationById(req.params.id, { incrementVisit: true });
    if (!location) {
      return next(new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location not found.'));
    }
    res.json({ location });
  } catch (err) {
    next(err);
  }
}
