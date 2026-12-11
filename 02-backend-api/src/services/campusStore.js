import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fallbackJsonPath = path.resolve(__dirname, '../data/campusData.json');

let memoryStore = null;

function initMemoryStore() {
  if (memoryStore) return memoryStore;
  const raw = JSON.parse(fs.readFileSync(fallbackJsonPath, 'utf-8'));
  memoryStore = {
    locations: (raw.locations || []).map((loc) => ({
      visitCount: 0,
      isActive: true,
      ...loc
    })),
    nodes: (raw.nodes || []).map((n) => ({ ...n })),
    edges: (raw.edges || []).map((e) => ({ ...e })),
    users: []
  };
  return memoryStore;
}

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

export function getMemoryStore() {
  return initMemoryStore();
}

export function resetMemoryStore() {
  memoryStore = null;
  return initMemoryStore();
}
