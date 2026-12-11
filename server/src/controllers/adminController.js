import { AppError } from '../middleware/errorHandler.js';
import { GraphEdge } from '../models/GraphEdge.js';
import { GraphNode } from '../models/GraphNode.js';
import { Location } from '../models/Location.js';
import { getMemoryStore, isMongoConnected } from '../services/campusStore.js';
import { reloadGraph } from '../services/graphCacheService.js';

const VALID_CATEGORIES = new Set([
  'academic',
  'laboratory',
  'library',
  'office',
  'canteen',
  'hostel',
  'auditorium',
  'gate',
  'sports',
  'medical',
  'other'
]);

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function createLocation(req, res, next) {
  try {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const shortName = typeof body.shortName === 'string' ? body.shortName.trim() : '';
    const category =
      typeof body.category === 'string' ? body.category.trim().toLowerCase() : 'other';
    const lat = Number(body.coordinates?.lat);
    const lng = Number(body.coordinates?.lng);
    const nearestNodeId =
      typeof body.nearestNodeId === 'string' ? body.nearestNodeId.trim() : '';

    if (
      !name ||
      !shortName ||
      !VALID_CATEGORIES.has(category) ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      !nearestNodeId
    ) {
      return next(
        new AppError(
          400,
          'INVALID_LOCATION',
          'Valid name, shortName, category, coordinates (lat, lng), and nearestNodeId are required.'
        )
      );
    }

    const id = (typeof body.id === 'string' && body.id.trim()) || slugify(shortName || name);
    const slug = (typeof body.slug === 'string' && body.slug.trim()) || id;
    const payload = {
      id,
      slug,
      name,
      shortName,
      category,
      building: typeof body.building === 'string' ? body.building.trim() : '',
      floor: typeof body.floor === 'string' ? body.floor.trim() : 'Ground Floor',
      timings: typeof body.timings === 'string' ? body.timings.trim() : '08:30 AM - 05:00 PM',
      description: typeof body.description === 'string' ? body.description.trim() : '',
      coordinates: { lat, lng },
      nearestNodeId,
      indoorNodeId: typeof body.indoorNodeId === 'string' ? body.indoorNodeId.trim() : '',
      visitCount: Number(body.visitCount) || 0,
      isActive: true
    };

    if (isMongoConnected()) {
      const exists = await Location.findOne({ $or: [{ id }, { slug }] }).lean();
      if (exists) {
        return next(new AppError(409, 'LOCATION_EXISTS', 'Location ID or slug already exists.'));
      }
      const created = await Location.create(payload);
      return res.status(201).json({ location: created });
    }

    const store = getMemoryStore();
    if (store.locations.some((l) => l.id === id || l.slug === slug)) {
      return next(new AppError(409, 'LOCATION_EXISTS', 'Location ID or slug already exists.'));
    }
    store.locations.push(payload);
    return res.status(201).json({ location: payload });
  } catch (err) {
    next(err);
  }
}

export async function updateLocation(req, res, next) {
  try {
    const key = String(req.params.id || '').trim();
    const updates = {};
    const body = req.body || {};

    for (const field of ['name', 'shortName', 'building', 'floor', 'timings', 'description', 'nearestNodeId', 'indoorNodeId']) {
      if (typeof body[field] === 'string') updates[field] = body[field].trim();
    }
    if (typeof body.category === 'string') {
      const cat = body.category.trim().toLowerCase();
      if (!VALID_CATEGORIES.has(cat)) {
        return next(new AppError(400, 'INVALID_CATEGORY', 'Unsupported location category.'));
      }
      updates.category = cat;
    }
    if (body.coordinates && Number.isFinite(Number(body.coordinates.lat)) && Number.isFinite(Number(body.coordinates.lng))) {
      updates.coordinates = {
        lat: Number(body.coordinates.lat),
        lng: Number(body.coordinates.lng)
      };
    }

    if (isMongoConnected()) {
      const updated = await Location.findOneAndUpdate(
        { $or: [{ id: key }, { slug: key }] },
        updates,
        { new: true }
      ).lean();
      if (!updated) {
        return next(new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location not found.'));
      }
      return res.json({ location: updated });
    }

    const store = getMemoryStore();
    const idx = store.locations.findIndex((l) => l.id === key || l.slug === key);
    if (idx === -1) {
      return next(new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location not found.'));
    }
    store.locations[idx] = { ...store.locations[idx], ...updates };
    return res.json({ location: store.locations[idx] });
  } catch (err) {
    next(err);
  }
}

export async function deleteLocation(req, res, next) {
  try {
    const key = String(req.params.id || '').trim();

    if (isMongoConnected()) {
      const updated = await Location.findOneAndUpdate(
        { $or: [{ id: key }, { slug: key }] },
        { isActive: false },
        { new: true }
      ).lean();
      if (!updated) {
        return next(new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location not found.'));
      }
      return res.json({ deleted: true, id: updated.id });
    }

    const store = getMemoryStore();
    const loc = store.locations.find((l) => l.id === key || l.slug === key);
    if (!loc) {
      return next(new AppError(404, 'LOCATION_NOT_FOUND', 'Campus location not found.'));
    }
    loc.isActive = false;
    return res.json({ deleted: true, id: loc.id });
  } catch (err) {
    next(err);
  }
}

export async function getGraphData(_req, res, next) {
  try {
    if (isMongoConnected()) {
      const [nodes, edges] = await Promise.all([
        GraphNode.find().lean(),
        GraphEdge.find().lean()
      ]);
      if (nodes.length > 0 || edges.length > 0) {
        return res.json({ nodes, edges });
      }
    }

    const store = getMemoryStore();
    return res.json({ nodes: store.nodes, edges: store.edges });
  } catch (err) {
    next(err);
  }
}

export async function upsertGraphNode(req, res, next) {
  try {
    const body = req.body || {};
    const nodeId = typeof body.nodeId === 'string' ? body.nodeId.trim() : '';
    const lat = Number(body.lat);
    const lng = Number(body.lng);

    if (!nodeId || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return next(new AppError(400, 'INVALID_NODE', 'nodeId, lat, and lng are required.'));
    }

    const node = {
      nodeId,
      lat,
      lng,
      label: typeof body.label === 'string' ? body.label.trim() : '',
      isIndoor: Boolean(body.isIndoor),
      floor: typeof body.floor === 'string' ? body.floor.trim() : ''
    };

    if (isMongoConnected()) {
      await GraphNode.findOneAndUpdate({ nodeId }, node, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      });
    } else {
      const store = getMemoryStore();
      const idx = store.nodes.findIndex((n) => n.nodeId === nodeId);
      if (idx >= 0) store.nodes[idx] = node;
      else store.nodes.push(node);
    }

    const graph = await reloadGraph();
    res.status(201).json({ node, nodeCount: graph.nodeCount, edgeCount: graph.edgeCount });
  } catch (err) {
    next(err);
  }
}

export async function upsertGraphEdge(req, res, next) {
  try {
    const body = req.body || {};
    const edgeId = typeof body.edgeId === 'string' ? body.edgeId.trim() : '';
    const from = typeof body.from === 'string' ? body.from.trim() : '';
    const to = typeof body.to === 'string' ? body.to.trim() : '';
    const distanceMeters = Number(body.distanceMeters);

    if (!edgeId || !from || !to || !Number.isFinite(distanceMeters) || distanceMeters <= 0) {
      return next(
        new AppError(
          400,
          'INVALID_EDGE',
          'edgeId, from, to, and positive distanceMeters are required.'
        )
      );
    }

    const edge = {
      edgeId,
      from,
      to,
      distanceMeters,
      bidirectional: body.bidirectional !== false,
      isAccessible: body.isAccessible !== false,
      surfaceType: typeof body.surfaceType === 'string' ? body.surfaceType.trim() : 'paved'
    };

    if (isMongoConnected()) {
      await GraphEdge.findOneAndUpdate({ edgeId }, edge, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      });
    } else {
      const store = getMemoryStore();
      const idx = store.edges.findIndex((e) => e.edgeId === edgeId);
      if (idx >= 0) store.edges[idx] = edge;
      else store.edges.push(edge);
    }

    const graph = await reloadGraph();
    res.status(201).json({ edge, nodeCount: graph.nodeCount, edgeCount: graph.edgeCount });
  } catch (err) {
    next(err);
  }
}
