import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { resetMemoryStore } from '../src/services/campusStore.js';
import { loadGraph, loadGraphFromData } from '../src/services/graphCacheService.js';

let server;
let baseUrl;

test.before(async () => {
  resetMemoryStore();
  await loadGraph();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/v1/health returns ok status and loaded graph counts', async () => {
  const res = await fetch(`${baseUrl}/api/v1/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.ok(body.nodeCount >= 12);
  assert.ok(body.edgeCount >= 18);
});

test('GET /api/v1/locations lists POIs and filters by search & category', async () => {
  const allRes = await fetch(`${baseUrl}/api/v1/locations`);
  assert.equal(allRes.status, 200);
  const allBody = await allRes.json();
  assert.equal(allBody.count, 16);

  const searchRes = await fetch(`${baseUrl}/api/v1/locations?search=cs%20lab`);
  assert.equal(searchRes.status, 200);
  const searchBody = await searchRes.json();
  assert.ok(searchBody.locations.some((l) => l.id === 'cs-lab'));

  const catRes = await fetch(`${baseUrl}/api/v1/locations?category=office`);
  assert.equal(catRes.status, 200);
  const catBody = await catRes.json();
  assert.ok(catBody.count >= 2);
  assert.ok(catBody.locations.every((l) => l.category === 'office'));
});

test('GET /api/v1/locations/popular and /:id visitCount tracking work', async () => {
  const popRes = await fetch(`${baseUrl}/api/v1/locations/popular?limit=5`);
  assert.equal(popRes.status, 200);
  const popBody = await popRes.json();
  assert.equal(popBody.locations.length, 5);

  const firstRes = await fetch(`${baseUrl}/api/v1/locations/main-gate`);
  assert.equal(firstRes.status, 200);
  const firstBody = await firstRes.json();
  assert.equal(firstBody.location.shortName, 'Main Gate');
  const firstCount = firstBody.location.visitCount;

  const secondRes = await fetch(`${baseUrl}/api/v1/locations/main-gate`);
  const secondBody = await secondRes.json();
  assert.equal(secondBody.location.visitCount, firstCount + 1);

  const notFoundRes = await fetch(`${baseUrl}/api/v1/locations/nonexistent`);
  assert.equal(notFoundRes.status, 404);
});

test('GET /api/v1/route computes Main Gate -> CS Lab, accessible detour, and validates errors', async () => {
  const routeRes = await fetch(`${baseUrl}/api/v1/route?from=main-gate&to=cs-lab`);
  assert.equal(routeRes.status, 200);
  const routeBody = await routeRes.json();
  assert.ok(routeBody.distanceMeters > 0);
  assert.ok(routeBody.estimatedMinutes >= 1);
  assert.ok(routeBody.pathCoordinates.length >= 2);

  const accRes = await fetch(`${baseUrl}/api/v1/route?from=main-gate&to=cs-lab&accessible=true`);
  assert.equal(accRes.status, 200);
  const accBody = await accRes.json();
  assert.ok(accBody.distanceMeters > routeBody.distanceMeters);

  const badQueryRes = await fetch(`${baseUrl}/api/v1/route?from=main-gate`);
  assert.equal(badQueryRes.status, 400);

  const missingLocRes = await fetch(`${baseUrl}/api/v1/route?from=main-gate&to=unknown`);
  assert.equal(missingLocRes.status, 404);
});

test('GET /api/v1/route returns 422 when pathway graph is disconnected', async () => {
  loadGraphFromData({ nodes: [], edges: [] }, 'test-empty');
  try {
    const res = await fetch(`${baseUrl}/api/v1/route?from=main-gate&to=cs-lab`);
    assert.equal(res.status, 422);
  } finally {
    await loadGraph();
  }
});

test('Auth (student & admin) and Admin CRUD + reloadGraph() enforce RBAC and persist', async () => {
  // Register student
  const stuReg = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Student',
      email: 'student@aiet.edu.in',
      password: 'password123'
    })
  });
  assert.equal(stuReg.status, 201);
  const stuData = await stuReg.json();
  assert.equal(stuData.user.role, 'student');

  // Toggle favorite
  const favRes = await fetch(`${baseUrl}/api/v1/auth/favorites`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${stuData.token}`
    },
    body: JSON.stringify({ locationId: 'cs-lab' })
  });
  assert.equal(favRes.status, 200);
  const favBody = await favRes.json();
  assert.deepEqual(favBody.favorites, ['cs-lab']);

  // Student forbidden from admin endpoint
  const forbiddenRes = await fetch(`${baseUrl}/api/v1/admin/locations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${stuData.token}`
    },
    body: JSON.stringify({
      name: 'Blocked Lab',
      shortName: 'Blocked',
      category: 'laboratory',
      coordinates: { lat: 13.023, lng: 74.967 },
      nearestNodeId: 'node-central-plaza'
    })
  });
  assert.equal(forbiddenRes.status, 403);

  // Register admin with setup key
  const admReg = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Campus Admin',
      email: 'admin@aiet.edu.in',
      password: 'password123',
      role: 'admin',
      adminKey: 'aiet-campus-admin'
    })
  });
  assert.equal(admReg.status, 201);
  const admData = await admReg.json();
  assert.equal(admData.user.role, 'admin');

  // Admin creates location
  const createLoc = await fetch(`${baseUrl}/api/v1/admin/locations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admData.token}`
    },
    body: JSON.stringify({
      id: 'ai-research-lab',
      name: 'AI & ML Research Lab',
      shortName: 'AI Lab',
      category: 'laboratory',
      building: 'CSE & ISE Academic Block',
      floor: '1st Floor',
      coordinates: { lat: 13.02385, lng: 74.968 },
      nearestNodeId: 'node-cse-entrance'
    })
  });
  assert.equal(createLoc.status, 201);

  // Admin updates location
  const updateLoc = await fetch(`${baseUrl}/api/v1/admin/locations/ai-research-lab`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admData.token}`
    },
    body: JSON.stringify({ floor: '2nd Floor' })
  });
  assert.equal(updateLoc.status, 200);
  const updatedBody = await updateLoc.json();
  assert.equal(updatedBody.location.floor, '2nd Floor');

  // Admin adds edge and reloads graph
  const addEdge = await fetch(`${baseUrl}/api/v1/admin/graph/edges`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${admData.token}`
    },
    body: JSON.stringify({
      edgeId: 'e-admin-test',
      from: 'node-bus-bay',
      to: 'node-audi-entrance',
      distanceMeters: 92
    })
  });
  assert.equal(addEdge.status, 201);
  const edgeBody = await addEdge.json();
  assert.ok(edgeBody.edgeCount >= 22);

  // Admin deletes location
  const delLoc = await fetch(`${baseUrl}/api/v1/admin/locations/ai-research-lab`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${admData.token}` }
  });
  assert.equal(delLoc.status, 200);
});
