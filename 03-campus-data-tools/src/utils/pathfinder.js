const EARTH_RADIUS_METERS = 6371000;
const DEFAULT_WALK_SPEED_MPM = 80; // ~4.8 km/h campus walking pace

/**
 * Compute great-circle distance in meters between two { lat, lng } coordinates.
 */
export function haversineMeters(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);

  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Find the closest walkway GraphNode to a given { lat, lng } coordinate.
 */
export function findNearestNode(lat, lng, nodes = []) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || nodes.length === 0) {
    return null;
  }
  const target = { lat, lng };
  let bestNode = null;
  let bestDist = Infinity;

  for (const node of nodes) {
    const dist = haversineMeters(target, node);
    if (dist < bestDist) {
      bestDist = dist;
      bestNode = node;
    }
  }

  return bestNode ? { node: bestNode, distanceMeters: Math.round(bestDist) } : null;
}

/**
 * Find the closest campus Location (POI) to a given { lat, lng } coordinate.
 */
export function findNearestLocation(lat, lng, locations = []) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || locations.length === 0) {
    return null;
  }
  const target = { lat, lng };
  let bestLoc = null;
  let bestDist = Infinity;

  for (const loc of locations) {
    if (!loc.coordinates) continue;
    const dist = haversineMeters(target, loc.coordinates);
    if (dist < bestDist) {
      bestDist = dist;
      bestLoc = loc;
    }
  }

  return bestLoc ? { location: bestLoc, distanceMeters: Math.round(bestDist) } : null;
}

/**
 * Build an in-memory graph index from nodes and edges arrays.
 */
export function buildCampusGraph(nodes = [], edges = []) {
  const nodesMap = new Map();
  const adjacency = new Map();

  for (const node of nodes) {
    nodesMap.set(node.nodeId, node);
    adjacency.set(node.nodeId, []);
  }

  for (const edge of edges) {
    if (!nodesMap.has(edge.from) || !nodesMap.has(edge.to)) continue;
    const weight =
      typeof edge.distanceMeters === 'number' && edge.distanceMeters > 0
        ? edge.distanceMeters
        : haversineMeters(nodesMap.get(edge.from), nodesMap.get(edge.to));

    const isAccessible = edge.isAccessible !== false;
    adjacency.get(edge.from).push({ to: edge.to, weight, isAccessible });

    if (edge.bidirectional !== false) {
      adjacency.get(edge.to).push({ to: edge.from, weight, isAccessible });
    }
  }

  return { nodesMap, adjacency };
}

/**
 * Run A* shortest-path search (reduces to Dijkstra when heuristicWeight === 0).
 */
export function findShortestNodePath(
  graph,
  startNodeId,
  endNodeId,
  { accessibleOnly = false, heuristicWeight = 1 } = {}
) {
  const { nodesMap, adjacency } = graph;
  const startNode = nodesMap.get(startNodeId);
  const endNode = nodesMap.get(endNodeId);

  if (!startNode || !endNode) {
    return { ok: false, code: 'NODE_NOT_FOUND', message: 'Start or end graph node not found.' };
  }

  if (startNodeId === endNodeId) {
    return {
      ok: true,
      nodeSequence: [startNodeId],
      distanceMeters: 0
    };
  }

  const gScore = new Map([[startNodeId, 0]]);
  const fScore = new Map([
    [startNodeId, heuristicWeight * haversineMeters(startNode, endNode)]
  ]);
  const cameFrom = new Map();
  const openSet = new Set([startNodeId]);
  const closedSet = new Set();

  while (openSet.size > 0) {
    let current = null;
    let lowestF = Infinity;
    for (const candidate of openSet) {
      const score = fScore.get(candidate) ?? Infinity;
      if (score < lowestF) {
        lowestF = score;
        current = candidate;
      }
    }

    if (current === endNodeId) {
      const nodeSequence = [current];
      while (cameFrom.has(current)) {
        current = cameFrom.get(current);
        nodeSequence.unshift(current);
      }
      return {
        ok: true,
        nodeSequence,
        distanceMeters: Math.round(gScore.get(endNodeId) * 10) / 10
      };
    }

    openSet.delete(current);
    closedSet.add(current);

    for (const neighbor of adjacency.get(current) || []) {
      if (closedSet.has(neighbor.to)) continue;
      if (accessibleOnly && !neighbor.isAccessible) continue;

      const tentativeG = (gScore.get(current) ?? Infinity) + neighbor.weight;
      if (tentativeG < (gScore.get(neighbor.to) ?? Infinity)) {
        cameFrom.set(neighbor.to, current);
        gScore.set(neighbor.to, tentativeG);
        const h = heuristicWeight * haversineMeters(nodesMap.get(neighbor.to), endNode);
        fScore.set(neighbor.to, tentativeG + h);
        openSet.add(neighbor.to);
      }
    }
  }

  return {
    ok: false,
    code: 'NO_PATH',
    message: 'No walking path found between these locations.'
  };
}

function appendCoordIfDistinct(coords, lat, lng) {
  const prev = coords[coords.length - 1];
  if (!prev || Math.abs(prev[0] - lat) > 1e-6 || Math.abs(prev[1] - lng) > 1e-6) {
    coords.push([lat, lng]);
  }
}

/**
 * Compute full walking route payload between two campus Location objects.
 */
export function computeWalkingRoute(
  campusData,
  fromId,
  toId,
  { accessibleOnly = false, walkSpeedMpm = DEFAULT_WALK_SPEED_MPM } = {}
) {
  const locations = campusData?.locations || [];
  const fromLoc = locations.find((l) => l.id === fromId || l.slug === fromId);
  const toLoc = locations.find((l) => l.id === toId || l.slug === toId);

  if (!fromLoc || !toLoc) {
    return {
      ok: false,
      status: 404,
      code: 'LOCATION_NOT_FOUND',
      message: 'Selected start or destination location does not exist.'
    };
  }

  if (fromLoc.id === toLoc.id) {
    return {
      ok: true,
      status: 200,
      from: fromLoc,
      to: toLoc,
      distanceMeters: 0,
      estimatedMinutes: 0,
      nodeSequence: [fromLoc.nearestNodeId],
      pathCoordinates: [[fromLoc.coordinates.lat, fromLoc.coordinates.lng]]
    };
  }

  const graph = buildCampusGraph(campusData.nodes, campusData.edges);
  const result = findShortestNodePath(
    graph,
    fromLoc.nearestNodeId,
    toLoc.nearestNodeId,
    { accessibleOnly }
  );

  if (!result.ok) {
    return {
      ok: false,
      status: 422,
      code: result.code,
      message: result.message
    };
  }

  const pathCoordinates = [];
  appendCoordIfDistinct(pathCoordinates, fromLoc.coordinates.lat, fromLoc.coordinates.lng);

  let totalDistance = result.distanceMeters;
  const startNode = graph.nodesMap.get(fromLoc.nearestNodeId);
  const endNode = graph.nodesMap.get(toLoc.nearestNodeId);

  if (startNode) {
    totalDistance += haversineMeters(fromLoc.coordinates, startNode);
  }

  for (const nodeId of result.nodeSequence) {
    const node = graph.nodesMap.get(nodeId);
    if (node) {
      appendCoordIfDistinct(pathCoordinates, node.lat, node.lng);
    }
  }

  if (endNode) {
    totalDistance += haversineMeters(endNode, toLoc.coordinates);
  }
  appendCoordIfDistinct(pathCoordinates, toLoc.coordinates.lat, toLoc.coordinates.lng);

  const roundedDistance = Math.round(totalDistance);
  const estimatedMinutes =
    roundedDistance === 0 ? 0 : Math.max(1, Math.ceil(roundedDistance / walkSpeedMpm));

  return {
    ok: true,
    status: 200,
    from: fromLoc,
    to: toLoc,
    distanceMeters: roundedDistance,
    estimatedMinutes,
    nodeSequence: result.nodeSequence,
    pathCoordinates
  };
}
