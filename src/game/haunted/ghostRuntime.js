// Mutable runtime bus shared between WebSystem, Player, HauntedGhosts AI & Debug Path renderer
export const ghostRuntime = {
  stunRequests: {}, // { [ghostId]: untilMs }
  ghostWorldPos: {}, // { [ghostId]: [x, y, z] }
  ghostPaths: {}, // { [ghostId]: [[x,y,z], ...] }
  ghostStateMap: {}, // { [ghostId]: 'PATROL' | 'CHASE' | ... }
  pushbackImpulse: null, // { x, y, z }
  nearestGhostDist: 99,
  quietMomentUntil: 0,

  requestStun(ghostId, durationMs = 3000) {
    this.stunRequests[ghostId] = performance.now() + durationMs;
  },

  requestPushback(x, y, z) {
    this.pushbackImpulse = { x, y, z };
  },

  reset() {
    this.stunRequests = {};
    this.ghostWorldPos = {};
    this.ghostPaths = {};
    this.ghostStateMap = {};
  },
};
