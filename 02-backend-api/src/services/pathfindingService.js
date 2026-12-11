const EARTH_RADIUS_METERS = 6371000;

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

export function buildGraph(nodes = [], edges = []) {
  const nodesMap = new Map();
  const adjacency = new Map();

  for (const node of nodes) {
    nodesMap.set(node.nodeId, {
      nodeId: node.nodeId,
      lat: node.lat,
      lng: node.lng,
      label: node.label || '',
      isIndoor: Boolean(node.isIndoor),
      floor: node.floor || ''
    });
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

function appendCoordIfDistinct(coords, lat, lng) {
  const prev = coords[coords.length - 1];
  if (!prev || Math.abs(prev[0] - lat) > 1e-6 || Math.abs(prev[1] - lng) > 1e-6) {
    coords.push([lat, lng]);
  }
}

export function findShortestPath(
  graph,
  fromLoc,
  toLoc,
  { accessibleOnly = false, walkSpeedMpm = 80 } = {}
) {
  if (!fromLoc || !toLoc) {
    return {
      ok: false,
      status: 404,
      code: 'LOCATION_NOT_FOUND',
      message: 'Start or destination location not found.'
    };
  }

  if (fromLoc.id === toLoc.id) {
    return {
      ok: true,
      status: 200,
      from: {
        id: fromLoc.id,
        name: fromLoc.name,
        shortName: fromLoc.shortName,
        coordinates: fromLoc.coordinates
      },
      to: {
        id: toLoc.id,
        name: toLoc.name,
        shortName: toLoc.shortName,
        coordinates: toLoc.coordinates
      },
      distanceMeters: 0,
      estimatedMinutes: 0,
      nodeSequence: [fromLoc.nearestNodeId],
      pathCoordinates: [[fromLoc.coordinates.lat, fromLoc.coordinates.lng]]
    };
  }

  const { nodesMap, adjacency } = graph;
  const startNodeId = fromLoc.nearestNodeId;
  const endNodeId = toLoc.nearestNodeId;
  const startNode = nodesMap.get(startNodeId);
  const endNode = nodesMap.get(endNodeId);

  if (!startNode || !endNode) {
    return {
      ok: false,
      status: 422,
      code: 'NODE_NOT_FOUND',
      message: 'Entrance graph node missing for selected location.'
    };
  }

  let nodeSequence = [startNodeId];
  let graphDistance = 0;

  if (startNodeId !== endNodeId) {
    const gScore = new Map([[startNodeId, 0]]);
    const fScore = new Map([[startNodeId, haversineMeters(startNode, endNode)]]);
    const cameFrom = new Map();
    const openSet = new Set([startNodeId]);
    const closedSet = new Set();
    let found = false;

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
        found = true;
        nodeSequence = [current];
        while (cameFrom.has(current)) {
          current = cameFrom.get(current);
          nodeSequence.unshift(current);
        }
        graphDistance = gScore.get(endNodeId) ?? 0;
        break;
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
          fScore.set(
            neighbor.to,
            tentativeG + haversineMeters(nodesMap.get(neighbor.to), endNode)
          );
          openSet.add(neighbor.to);
        }
      }
    }

    if (!found) {
      return {
        ok: false,
        status: 422,
        code: 'NO_PATH',
        message: 'No walking path found between these locations.'
      };
    }
  }

  const pathCoordinates = [];
  appendCoordIfDistinct(pathCoordinates, fromLoc.coordinates.lat, fromLoc.coordinates.lng);

  let totalDistance =
    graphDistance +
    haversineMeters(fromLoc.coordinates, startNode) +
    haversineMeters(endNode, toLoc.coordinates);

  for (const nodeId of nodeSequence) {
    const node = nodesMap.get(nodeId);
    if (node) {
      appendCoordIfDistinct(pathCoordinates, node.lat, node.lng);
    }
  }
  appendCoordIfDistinct(pathCoordinates, toLoc.coordinates.lat, toLoc.coordinates.lng);

  const distanceMeters = Math.round(totalDistance);
  const estimatedMinutes =
    distanceMeters === 0 ? 0 : Math.max(1, Math.ceil(distanceMeters / walkSpeedMpm));

  return {
    ok: true,
    status: 200,
    from: {
      id: fromLoc.id,
      name: fromLoc.name,
      shortName: fromLoc.shortName,
      coordinates: fromLoc.coordinates
    },
    to: {
      id: toLoc.id,
      name: toLoc.name,
      shortName: toLoc.shortName,
      coordinates: toLoc.coordinates
    },
    distanceMeters,
    estimatedMinutes,
    nodeSequence,
    pathCoordinates
  };
}
