import { createApp } from './src/app.js';
import { connectDatabase } from './src/config/db.js';
import { env } from './src/config/env.js';
import { loadGraph } from './src/services/graphCacheService.js';

async function startServer() {
  if (env.mongodbUri) {
    try {
      await connectDatabase(env.mongodbUri);
      console.log('Connected to MongoDB.');
    } catch (err) {
      console.warn('MongoDB connection failed; falling back to local JSON data:', err.message);
    }
  } else {
    console.log('MONGODB_URI not set; running with local campusData.json fallback.');
  }

  const graph = await loadGraph();
  console.log(
    `Graph cache loaded (${graph.source}): ${graph.nodeCount} nodes, ${graph.edgeCount} edges.`
  );

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`Smart Campus Navigation API listening on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
