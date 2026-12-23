import * as THREE from 'three';

export const rideRuntime = {
  // Drop Tower
  dropY: 22.0,
  dropSpeed: 0,

  // Bumper Arena Player Car
  bumperPos: new THREE.Vector3(-36, 0.8, -14),
  bumperYaw: 0,

  // Go-Kart Track Player Kart
  kartPos: new THREE.Vector3(36, 0.45, -10),
  kartYaw: Math.PI / 2,
};
