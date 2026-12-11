import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { GraphEdge } from '../models/GraphEdge.js';
import { GraphNode } from '../models/GraphNode.js';
import { Location } from '../models/Location.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.resolve(__dirname, '../data/campusData.json');

async function seed() {
  if (!env.mongodbUri) {
    console.error('Missing MONGODB_URI. Set it in server/.env before running seedCampus.js.');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));
  await connectDatabase(env.mongodbUri);

  for (const loc of data.locations || []) {
    await Location.findOneAndUpdate(
      { id: loc.id },
      { ...loc, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const node of data.nodes || []) {
    await GraphNode.findOneAndUpdate(
      { nodeId: node.nodeId },
      node,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const edge of data.edges || []) {
    await GraphEdge.findOneAndUpdate(
      { edgeId: edge.edgeId },
      edge,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  console.log(
    `Seeded MongoDB: ${data.locations.length} locations, ${data.nodes.length} nodes, ${data.edges.length} edges.`
  );
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
