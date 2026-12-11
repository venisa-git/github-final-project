import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { generateTurnByTurnSteps } from '../src/utils/directions.js';
import {
  buildCampusGraph,
  computeWalkingRoute,
  findNearestLocation,
  findNearestNode,
  findShortestNodePath,
  haversineMeters
} from '../src/utils/pathfinder.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const campusData = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../src/data/campusData.json'), 'utf-8')
);

test('haversineMeters calculates expected distance between nearby coordinates', () => {
  const a = { lat: 13.0218, lng: 74.9668 };
  const b = { lat: 13.0238, lng: 74.9681 };
  const dist = haversineMeters(a, b);
  assert.ok(dist > 240 && dist < 280, `Expected ~263m, got ${dist}`);
});

test('findShortestNodePath selects shorter weighted route over fewer hops', () => {
  const graph = buildCampusGraph(
    [
      { nodeId: 'A', lat: 13.02, lng: 74.96 },
      { nodeId: 'B', lat: 13.021, lng: 74.96 },
      { nodeId: 'C', lat: 13.0215, lng: 74.9605 },
      { nodeId: 'D', lat: 13.022, lng: 74.961 }
    ],
    [
      { edgeId: '1', from: 'A', to: 'D', distanceMeters: 500, bidirectional: true },
      { edgeId: '2', from: 'A', to: 'B', distanceMeters: 100, bidirectional: true },
      { edgeId: '3', from: 'B', to: 'C', distanceMeters: 100, bidirectional: true },
      { edgeId: '4', from: 'C', to: 'D', distanceMeters: 100, bidirectional: true }
    ]
  );

  const res = findShortestNodePath(graph, 'A', 'D');
  assert.equal(res.ok, true);
  assert.deepEqual(res.nodeSequence, ['A', 'B', 'C', 'D']);
  assert.equal(res.distanceMeters, 300);
});

test('findShortestNodePath respects accessibleOnly edge filtering', () => {
  const graph = buildCampusGraph(
    [
      { nodeId: 'A', lat: 13.02, lng: 74.96 },
      { nodeId: 'B', lat: 13.021, lng: 74.96 },
      { nodeId: 'C', lat: 13.022, lng: 74.961 }
    ],
    [
      { edgeId: 'stairs', from: 'A', to: 'C', distanceMeters: 80, isAccessible: false },
      { edgeId: 'ramp1', from: 'A', to: 'B', distanceMeters: 120, isAccessible: true },
      { edgeId: 'ramp2', from: 'B', to: 'C', distanceMeters: 120, isAccessible: true }
    ]
  );

  const res = findShortestNodePath(graph, 'A', 'C', { accessibleOnly: true });
  assert.equal(res.ok, true);
  assert.deepEqual(res.nodeSequence, ['A', 'B', 'C']);
  assert.equal(res.distanceMeters, 240);
});

test('computeWalkingRoute handles AIET Main Gate -> CS Lab and accessibleOnly detour', () => {
  const normal = computeWalkingRoute(campusData, 'main-gate', 'cs-lab');
  assert.equal(normal.ok, true);
  assert.equal(normal.status, 200);
  assert.ok(normal.distanceMeters > 0);
  assert.ok(normal.estimatedMinutes >= 1);
  assert.ok(normal.pathCoordinates.length >= 2);
  assert.equal(normal.nodeSequence[0], 'node-main-gate');
  assert.equal(normal.nodeSequence[normal.nodeSequence.length - 1], 'node-cse-entrance');

  const accessible = computeWalkingRoute(campusData, 'main-gate', 'cs-lab', {
    accessibleOnly: true
  });
  assert.equal(accessible.ok, true);
  assert.ok(
    accessible.distanceMeters > normal.distanceMeters,
    'Accessible ramp route should bypass shorter stair shortcut e-19'
  );
  assert.ok(accessible.nodeSequence.includes('node-central-plaza'));
});

test('computeWalkingRoute handles same start & destination, missing IDs, and disconnected graph', () => {
  const same = computeWalkingRoute(campusData, 'main-gate', 'main-gate');
  assert.equal(same.ok, true);
  assert.equal(same.distanceMeters, 0);
  assert.equal(same.estimatedMinutes, 0);

  const missing = computeWalkingRoute(campusData, 'main-gate', 'unknown-room');
  assert.equal(missing.ok, false);
  assert.equal(missing.status, 404);

  const disconnectedData = {
    locations: [
      { id: 'a', coordinates: { lat: 13.02, lng: 74.96 }, nearestNodeId: 'n1' },
      { id: 'b', coordinates: { lat: 13.021, lng: 74.961 }, nearestNodeId: 'n2' }
    ],
    nodes: [
      { nodeId: 'n1', lat: 13.02, lng: 74.96 },
      { nodeId: 'n2', lat: 13.021, lng: 74.961 }
    ],
    edges: []
  };
  const noPath = computeWalkingRoute(disconnectedData, 'a', 'b');
  assert.equal(noPath.ok, false);
  assert.equal(noPath.status, 422);
});

test('findNearestNode & findNearestLocation snap GPS coordinates to closest campus node/POI', () => {
  const nearNode = findNearestNode(13.02181, 74.96682, campusData.nodes);
  assert.equal(nearNode.node.nodeId, 'node-main-gate');
  assert.ok(nearNode.distanceMeters < 10);

  const nearLoc = findNearestLocation(13.02381, 74.96811, campusData.locations);
  assert.equal(nearLoc.location.id, 'cs-lab');
  assert.ok(nearLoc.distanceMeters < 10);
});

test('generateTurnByTurnSteps creates walking steps and indoor floor instructions', () => {
  const route = computeWalkingRoute(campusData, 'main-gate', 'cs-lab');
  const steps = generateTurnByTurnSteps({
    fromLoc: route.from,
    toLoc: route.to,
    nodeSequence: route.nodeSequence,
    nodes: campusData.nodes,
    indoorMaps: campusData.indoorMaps,
    accessibleOnly: true
  });
  assert.ok(steps.length >= 3);
  assert.ok(steps[0].includes('Accessible'));
  assert.ok(steps[steps.length - 1].includes('2nd Floor'));
});
