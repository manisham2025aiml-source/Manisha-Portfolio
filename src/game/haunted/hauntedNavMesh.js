import * as THREE from 'three';
import { Pathfinding } from 'three-pathfinding';

/**
 * Builds an explicit triangle BufferGeometry NavMesh covering all 8 walkable
 * Haunted House zones, connecting doorways, and the Basement stairwell, then
 * compiles a ready-to-use `three-pathfinding` zone (`haunted`) for Step 9 AI.
 */
function appendQuad(positions, p0, p1, p2, p3) {
  // Two counter-clockwise triangles upward (+Y normal)
  positions.push(
    p0[0], p0[1], p0[2],
    p1[0], p1[1], p1[2],
    p2[0], p2[1], p2[2],
    p0[0], p0[1], p0[2],
    p2[0], p2[1], p2[2],
    p3[0], p3[1], p3[2]
  );
}

export function buildHauntedNavMeshGeometry() {
  const positions = [];

  const addFlatRect = (x1, x2, z1, z2, y = 0.05) => {
    appendQuad(
      positions,
      [x1, y, z1],
      [x1, y, z2],
      [x2, y, z2],
      [x2, y, z1]
    );
  };

  // Entrance Hall
  addFlatRect(-5.2, 5.2, 10.2, 21.2, 0.05);
  // Hall <-> Library doorway bridge
  addFlatRect(-1.6, 1.6, 9.8, 10.2, 0.05);
  // Library
  addFlatRect(-6.2, 6.2, -1.2, 9.8, 0.05);
  // Library <-> Portrait Corridor doorway
  addFlatRect(6.2, 7.6, 2.4, 5.6, 0.05);
  // Portrait Corridor
  addFlatRect(7.6, 18.2, 1.5, 6.5, 0.05);
  // Portrait Corridor <-> Mirror Room doorway
  addFlatRect(11.4, 14.6, 0.4, 1.5, 0.05);
  // Mirror Room
  addFlatRect(7.6, 18.2, -12.2, 0.4, 0.05);
  // Mirror Room <-> Study doorway
  addFlatRect(6.2, 7.6, -7.6, -4.4, 0.05);
  // Study
  addFlatRect(-6.2, 6.2, -13.2, -2.8, 0.05);
  // Study <-> Kitchen doorway
  addFlatRect(-7.6, -6.2, -9.6, -6.4, 0.05);
  // Kitchen
  addFlatRect(-18.2, -7.6, -13.2, -2.8, 0.05);
  // Kitchen <-> Classroom doorway
  addFlatRect(-14.6, -11.4, -2.8, -1.2, 0.05);
  // Classroom
  addFlatRect(-18.2, -7.6, -1.2, 9.2, 0.05);
  // Classroom <-> Library shortcut doorway
  addFlatRect(-7.6, -6.2, 2.4, 5.6, 0.05);

  // Classroom South landing -> Basement sloped stairwell
  addFlatRect(-14.6, -11.4, 9.2, 10.2, 0.05);
  appendQuad(
    positions,
    [-14.6, 0.05, 10.2],
    [-14.6, -4.15, 18.2],
    [-11.4, -4.15, 18.2],
    [-11.4, 0.05, 10.2]
  );

  // Basement Main Hall (Wings A & B)
  addFlatRect(-19.2, -0.8, 18.2, 29.2, -4.15);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

let cachedNavMesh = null;

export function getHauntedNavMesh() {
  if (cachedNavMesh) return cachedNavMesh;
  const geometry = buildHauntedNavMeshGeometry();
  const pathfinding = new Pathfinding();
  const zone = Pathfinding.createZone(geometry, 0.05);
  pathfinding.setZoneData('haunted', zone);
  cachedNavMesh = {
    geometry,
    pathfinding,
    zoneName: 'haunted',
  };
  return cachedNavMesh;
}
