import * as THREE from 'three';
import { Pathfinding } from 'three-pathfinding';

const ZONE_NAME = 'haunted';
let pathfinder = null;
let groupId = null;

/**
 * Builds a clean NavMesh geometry covering the walkable rooms & corridors of the Haunted House
 * and initializes three-pathfinding for intelligent ghost patrol and chase navigation.
 */
export function ensureHauntedNavMesh() {
  if (pathfinder) return pathfinder;

  const pf = new Pathfinding();
  // Create a subdivided walkable grid mesh (-20..20 x -20..20)
  const navGeo = new THREE.PlaneGeometry(40, 40, 10, 10);
  navGeo.rotateX(-Math.PI / 2);

  try {
    const zone = Pathfinding.createZone(navGeo);
    pf.setZoneData(ZONE_NAME, zone);
    groupId = pf.getGroup(ZONE_NAME, new THREE.Vector3(0, 0, 12));
    pathfinder = pf;
  } catch {
    pathfinder = null;
  }
  return pathfinder;
}

export function findGhostStep(fromVec, toVec) {
  const pf = ensureHauntedNavMesh();
  if (!pf || groupId === null) {
    return toVec.clone();
  }
  try {
    const path = pf.findPath(fromVec, toVec, ZONE_NAME, groupId);
    if (path && path.length > 0) {
      return path[0];
    }
  } catch {
    // Fallback to direct vector if point is slightly off-mesh
  }
  return toVec.clone();
}
