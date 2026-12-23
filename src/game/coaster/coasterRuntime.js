import * as THREE from 'three';

export const coasterRuntime = {
  // World-space pose of lead cart during 'coaster_ride'
  leadPos: new THREE.Vector3(0, 2.5, -38),
  leadTangent: new THREE.Vector3(1, 0, 0),
  leadUp: new THREE.Vector3(0, 1, 0),
  handPos: new THREE.Vector3(0, 3.2, -38),
  speedNormalized: 0, // 0..1 for FOV surge, camera shake & speed lines
};
