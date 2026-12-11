import { haversineMeters } from './pathfinder.js';

function getBearingDegrees(a, b) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const dLng = toRad(b.lng - a.lng);

  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function compassDirection(bearing) {
  const dirs = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
  return dirs[Math.round(bearing / 45) % 8];
}

function turnInstruction(prevBearing, nextBearing) {
  const diff = ((nextBearing - prevBearing + 540) % 360) - 180;
  if (Math.abs(diff) < 28) return 'Continue straight';
  if (diff >= 28 && diff <= 135) return 'Turn right';
  if (diff <= -28 && diff >= -135) return 'Turn left';
  return 'Turn around';
}

/**
 * Generate human-readable turn-by-turn walking instructions from a route nodeSequence.
 */
export function generateTurnByTurnSteps({
  fromLoc,
  toLoc,
  nodeSequence = [],
  nodes = [],
  indoorMaps = {},
  accessibleOnly = false
}) {
  if (!fromLoc || !toLoc) return [];
  if (fromLoc.id === toLoc.id) {
    return [`You are already at ${toLoc.name}.`];
  }

  const nodeMap = new Map(nodes.map((n) => [n.nodeId, n]));
  const steps = [];
  let prevBearing = null;

  for (let i = 0; i < nodeSequence.length - 1; i++) {
    const curr = nodeMap.get(nodeSequence[i]);
    const next = nodeMap.get(nodeSequence[i + 1]);
    if (!curr || !next) continue;

    const bearing = getBearingDegrees(curr, next);
    const meters = Math.max(5, Math.round(haversineMeters(curr, next)));
    const targetLabel = next.label || next.nodeId;

    if (prevBearing === null) {
      steps.push(
        `Start from ${fromLoc.shortName} and head ${compassDirection(bearing)} for ${meters} m toward ${targetLabel}.`
      );
    } else {
      const action = turnInstruction(prevBearing, bearing);
      steps.push(`${action} and walk ${meters} m toward ${targetLabel}.`);
    }
    prevBearing = bearing;
  }

  if (steps.length === 0) {
    steps.push(`Walk directly from ${fromLoc.shortName} to ${toLoc.shortName}.`);
  }

  const indoorInfo = indoorMaps?.[toLoc.building];
  if (indoorInfo && toLoc.floor && toLoc.floor !== 'Ground Level' && toLoc.floor !== 'Outdoor') {
    steps.push(`Indoor guidance (${toLoc.floor}): ${indoorInfo.directions}`);
  } else {
    steps.push(`Arrive at ${toLoc.name} (${toLoc.building}).`);
  }

  if (accessibleOnly) {
    steps.unshift('Accessible step-free route active.');
  }

  return steps;
}
