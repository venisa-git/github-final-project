import { GraphEdge } from '../models/GraphEdge.js';
import { GraphNode } from '../models/GraphNode.js';
import { getMemoryStore, isMongoConnected } from './campusStore.js';
import { buildGraph } from './pathfindingService.js';

let cachedGraph = {
  nodesMap: new Map(),
  adjacency: new Map(),
  source: 'uninitialized',
  nodeCount: 0,
  edgeCount: 0
};

export async function loadGraph() {
  if (isMongoConnected()) {
    const [nodes, edges] = await Promise.all([
      GraphNode.find().lean(),
      GraphEdge.find().lean()
    ]);
    if (nodes.length > 0 && edges.length > 0) {
      const built = buildGraph(nodes, edges);
      cachedGraph = {
        ...built,
        source: 'mongodb',
        nodeCount: nodes.length,
        edgeCount: edges.length
      };
      return cachedGraph;
    }
  }

  const fallback = getMemoryStore();
  const built = buildGraph(fallback.nodes, fallback.edges);
  cachedGraph = {
    ...built,
    source: 'json-fallback',
    nodeCount: fallback.nodes.length,
    edgeCount: fallback.edges.length
  };
  return cachedGraph;
}

export function loadGraphFromData(data, source = 'custom') {
  const nodes = data?.nodes || [];
  const edges = data?.edges || [];
  const built = buildGraph(nodes, edges);
  cachedGraph = {
    ...built,
    source,
    nodeCount: nodes.length,
    edgeCount: edges.length
  };
  return cachedGraph;
}

export async function reloadGraph() {
  return loadGraph();
}

export function getCachedGraph() {
  return cachedGraph;
}
