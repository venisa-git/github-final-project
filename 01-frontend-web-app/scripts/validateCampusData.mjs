import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.resolve(__dirname, '../src/data/campusData.json');

const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
const errors = [];

if (!data.campus?.center || typeof data.campus.center.lat !== 'number' || typeof data.campus.center.lng !== 'number') {
  errors.push('Missing or invalid campus.center coordinates.');
}

const nodeMap = new Map();
for (const node of data.nodes || []) {
  if (!node.nodeId) {
    errors.push('Found node missing nodeId.');
    continue;
  }
  if (nodeMap.has(node.nodeId)) {
    errors.push(`Duplicate nodeId: ${node.nodeId}`);
  }
  if (typeof node.lat !== 'number' || typeof node.lng !== 'number') {
    errors.push(`Node ${node.nodeId} has invalid coordinates.`);
  }
  nodeMap.set(node.nodeId, node);
}

const adjacency = new Map();
for (const id of nodeMap.keys()) {
  adjacency.set(id, []);
}

for (const edge of data.edges || []) {
  if (!nodeMap.has(edge.from)) {
    errors.push(`Edge ${edge.edgeId} references unknown 'from' node: ${edge.from}`);
    continue;
  }
  if (!nodeMap.has(edge.to)) {
    errors.push(`Edge ${edge.edgeId} references unknown 'to' node: ${edge.to}`);
    continue;
  }
  if (typeof edge.distanceMeters !== 'number' || edge.distanceMeters <= 0) {
    errors.push(`Edge ${edge.edgeId} must have a positive distanceMeters value.`);
  }
  adjacency.get(edge.from).push(edge.to);
  if (edge.bidirectional !== false) {
    adjacency.get(edge.to).push(edge.from);
  }
}

const seenLocationIds = new Set();
for (const loc of data.locations || []) {
  if (!loc.id || !loc.name) {
    errors.push(`Location missing id or name: ${JSON.stringify(loc)}`);
  }
  if (seenLocationIds.has(loc.id)) {
    errors.push(`Duplicate location id: ${loc.id}`);
  }
  seenLocationIds.add(loc.id);

  if (typeof loc.coordinates?.lat !== 'number' || typeof loc.coordinates?.lng !== 'number') {
    errors.push(`Location ${loc.id} has invalid coordinates.`);
  }
  if (!nodeMap.has(loc.nearestNodeId)) {
    errors.push(`Location ${loc.id} references missing nearestNodeId: ${loc.nearestNodeId}`);
  }
}

if (nodeMap.size > 0) {
  const startId = nodeMap.keys().next().value;
  const visited = new Set([startId]);
  const queue = [startId];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const neighbor of adjacency.get(current) || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  const isolatedNodes = [...nodeMap.keys()].filter((id) => !visited.has(id));
  if (isolatedNodes.length > 0) {
    errors.push(`Isolated/disconnected graph nodes detected: ${isolatedNodes.join(', ')}`);
  }
}

if (errors.length > 0) {
  console.error('Phase 1 Exit Gate FAILED:\n- ' + errors.join('\n- '));
  process.exit(1);
}

console.log(
  `Phase 1 Exit Gate PASSED: ${data.locations.length} POIs, ${data.nodes.length} walkway nodes, ${data.edges.length} edges (100% connected).`
);
