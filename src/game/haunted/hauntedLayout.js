// Shared floorplan & landmark definitions for Step 8-10 Haunted House Level
// Coordinates live inside the isolated Haunted sub-scene (`zone === 'haunted'`).

export const HAUNTED_ROOMS = [
  { id: 'hall', name: 'Entrance Hall', xMin: -6, xMax: 6, zMin: 10, zMax: 22, y: 0 },
  { id: 'library', name: 'Library', xMin: -7, xMax: 7, zMin: -2, zMax: 10, y: 0 },
  { id: 'corridor', name: 'Portrait Corridor', xMin: 7, xMax: 19, zMin: 1, zMax: 7, y: 0 },
  { id: 'mirror', name: 'Mirror Room', xMin: 7, xMax: 19, zMin: -13, zMax: 1, y: 0 },
  { id: 'study', name: 'Study', xMin: -7, xMax: 7, zMin: -14, zMax: -2, y: 0 },
  { id: 'kitchen', name: 'Kitchen', xMin: -19, xMax: -7, zMin: -14, zMax: -2, y: 0 },
  { id: 'classroom', name: 'Classroom', xMin: -19, xMax: -7, zMin: -2, zMax: 10, y: 0 },
  { id: 'basement', name: 'Basement', xMin: -20, xMax: 0, zMin: 10, zMax: 30, y: -4.2 },
];

export const HAUNTED_CARDS = [
  {
    id: 'varnam',
    num: 1,
    room: 'Library',
    pos: [-3.5, 1.35, 3.5],
    accent: '#FBBF24',
    title: 'VARNAM',
    subtitle: 'RFID & ESP32 Craft Auth',
  },
  {
    id: 'queueless',
    num: 2,
    room: 'Portrait Corridor',
    pos: [13, 1.35, 4],
    accent: '#14B8A6',
    title: 'QueueLess',
    subtitle: 'Digital Queue & Tokens',
  },
  {
    id: 'signbridge',
    num: 3,
    room: 'Mirror Room',
    pos: [15.5, 1.35, -6.5],
    accent: '#EC4899',
    title: 'SignBridge',
    subtitle: 'Two-Way Sign Language',
  },
  {
    id: 'pulseworks',
    num: 4,
    room: 'Study',
    pos: [0, 1.35, -8.5],
    accent: '#7C3AED',
    title: 'PulseWorks AI',
    subtitle: 'Task Analytics Workspace',
  },
  {
    id: 'zero-waste-kitchen',
    num: 5,
    room: 'Basement Wing A',
    pos: [-15.2, -2.85, 24.5],
    accent: '#14B8A6',
    title: 'Zero Waste Kitchen',
    subtitle: 'Expiry Alerts & Recipes',
  },
  {
    id: 'ai-career-mentor',
    num: 6,
    room: 'Basement Wing B',
    pos: [-4.5, -2.85, 24.5],
    accent: '#EC4899',
    title: 'AI Career Mentor',
    subtitle: 'Haunted Career Lab',
  },
];

export const HAUNTED_LEVER_POS = [10.4, 1.4, -10.8];
export const HAUNTED_EXIT_POS = [0, 1.2, 21.6];

// Closable interior doors (pressing E shuts/opens behind player & slows chasing ghosts)
export const HAUNTED_CLOSABLE_DOORS = [
  { id: 'door_hall_lib', label: 'Library Door', pos: [0, 0, 10], rotY: 0, hingeOffset: [-1.8, 0, 0] },
  { id: 'door_lib_corridor', label: 'Corridor Door', pos: [7, 0, 4], rotY: Math.PI / 2, hingeOffset: [-1.8, 0, 0] },
  { id: 'door_corridor_mirror', label: 'Mirror Door', pos: [13, 0, 1], rotY: 0, hingeOffset: [-1.8, 0, 0] },
  { id: 'door_study_kitchen', label: 'Kitchen Door', pos: [-7, 0, -8], rotY: Math.PI / 2, hingeOffset: [-1.8, 0, 0] },
  { id: 'door_kitchen_class', label: 'Classroom Door', pos: [-13, 0, -2], rotY: 0, hingeOffset: [-1.8, 0, 0] },
  { id: 'door_class_lib', label: 'Archive Door', pos: [-7, 0, 4], rotY: Math.PI / 2, hingeOffset: [-1.8, 0, 0] },
];

// Wardrobes & hiding tables (ghosts switch to SEARCH for 8s then leave)
export const HAUNTED_HIDING_SPOTS = [
  {
    id: 'wardrobe_hall',
    type: 'wardrobe',
    label: 'Oak Wardrobe (Hide)',
    triggerPos: [4.8, 0, 14.5],
    pos: [5.0, 1.0, 14.5],
    exitPos: [3.2, 1.5, 14.5],
    rotY: -Math.PI / 2,
  },
  {
    id: 'table_library',
    type: 'table',
    label: 'Under Library Desk (Hide)',
    triggerPos: [3.8, 0, 1.5],
    pos: [3.8, 0.72, 1.5],
    exitPos: [3.8, 1.5, 3.6],
    rotY: 0,
  },
  {
    id: 'wardrobe_mirror',
    type: 'wardrobe',
    label: 'Mirror Wardrobe (Hide)',
    triggerPos: [17.8, 0, -10.5],
    pos: [17.8, 1.0, -10.5],
    exitPos: [15.8, 1.5, -10.5],
    rotY: -Math.PI / 2,
  },
  {
    id: 'wardrobe_study',
    type: 'wardrobe',
    label: 'Study Wardrobe (Hide)',
    triggerPos: [-4.8, 0, -12.6],
    pos: [-4.8, 1.0, -12.6],
    exitPos: [-4.8, 1.5, -10.6],
    rotY: 0,
  },
  {
    id: 'table_basement',
    type: 'table',
    label: 'Under Cellar Table (Hide)',
    triggerPos: [-10.0, -4.2, 26.8],
    pos: [-10.0, -3.5, 26.8],
    exitPos: [-10.0, -2.6, 24.8],
    rotY: 0,
  },
];

// Step 10 Complete Traps across rooms (visual clues + struggle anchors + Basement drops)
export const HAUNTED_TRAPS = [
  {
    id: 'web_library',
    kind: 'sticky_web',
    label: 'Sticky Cobweb Net',
    pos: [-1.4, 0.03, 7.2],
    anchorPos: [-1.4, 3.6, 7.2],
    room: 'Library',
  },
  {
    id: 'floorboard_library',
    kind: 'floorboard',
    label: 'Collapsing Floorboard',
    pos: [-3.8, 0.03, 7.6],
    dropDest: [-6.0, -2.3, 21.0],
    room: 'Library',
  },
  {
    id: 'tar_corridor',
    kind: 'tar',
    label: 'Black Tar Patch',
    pos: [10.2, 0.03, 4.0],
    anchorPos: [10.2, 3.6, 4.0],
    room: 'Portrait Corridor',
  },
  {
    id: 'snare_mirror',
    kind: 'snare',
    label: 'Rope Snare',
    pos: [12.5, 0.03, -5.5],
    anchorPos: [12.5, 3.6, -5.5],
    room: 'Mirror Room',
  },
  {
    id: 'clamp_study',
    kind: 'clamp',
    label: 'Iron Clamp Trap',
    pos: [3.5, 0.03, -5.2],
    anchorPos: [3.5, 3.6, -5.2],
    room: 'Study',
  },
  {
    id: 'tar_kitchen',
    kind: 'tar',
    label: 'Black Tar Patch',
    pos: [-10.2, 0.03, -8.0],
    anchorPos: [-10.2, 3.6, -8.0],
    room: 'Kitchen',
  },
  {
    id: 'trapdoor_classroom',
    kind: 'trapdoor',
    label: 'Oak Trapdoor',
    pos: [-13.2, 0.03, 3.8],
    dropDest: [-12.8, -2.3, 20.5],
    room: 'Classroom',
  },
  {
    id: 'web_basement',
    kind: 'sticky_web',
    label: 'Sticky Cellar Cobweb',
    pos: [-13.5, -4.16, 22.0],
    anchorPos: [-13.5, -0.5, 22.0],
    room: 'Basement',
  },
];

// Visual danger swinging pendulum blades that knock/push the player back cleanly
export const HAUNTED_PENDULUMS = [
  { id: 'pendulum_corridor', pivot: [15.4, 4.3, 4.0], length: 2.8, axis: 'x', speed: 2.1, amp: 0.72 },
  { id: 'pendulum_basement', pivot: [-9.8, -0.1, 24.5], length: 2.7, axis: 'z', speed: 2.3, amp: 0.68 },
];

// Checkpoint Safe Candles in each of the 8 rooms (resets Fear to 0 and sets safe respawn point)
export const HAUNTED_CHECKPOINT_CANDLES = [
  { id: 'cp_hall', room: 'Entrance Hall', pos: [0, 0, 19.2], respawnPos: [0, 1.6, 19.2] },
  { id: 'cp_library', room: 'Library', pos: [4.5, 0, 7.8], respawnPos: [4.5, 1.6, 7.8] },
  { id: 'cp_corridor', room: 'Portrait Corridor', pos: [8.8, 0, 5.4], respawnPos: [8.8, 1.6, 5.4] },
  { id: 'cp_mirror', room: 'Mirror Room', pos: [9.2, 0, -2.5], respawnPos: [9.2, 1.6, -2.5] },
  { id: 'cp_study', room: 'Study', pos: [-4.8, 0, -4.5], respawnPos: [-4.8, 1.6, -4.5] },
  { id: 'cp_kitchen', room: 'Kitchen', pos: [-16.8, 0, -4.5], respawnPos: [-16.8, 1.6, -4.5] },
  { id: 'cp_classroom', room: 'Classroom', pos: [-16.8, 0, 7.2], respawnPos: [-16.8, 1.6, 7.2] },
  { id: 'cp_basement', room: 'Basement', pos: [-9.8, -4.2, 19.8], respawnPos: [-9.8, -2.5, 19.8] },
];

// Overhead wooden rafters player can web-zip onto to escape upward
export const HAUNTED_BEAMS = [
  [0, 4.1, 16],
  [0, 4.1, 4],
  [13, 4.1, -6],
  [0, 4.1, -8],
  [-13, 4.1, -8],
  [-13, 4.1, 4],
];

// NavMesh-verified patrol waypoints per ghost archetype
export const GHOST_WAYPOINTS = {
  pale_lady: [
    [0, 0.1, 4],
    [13, 0.1, 4],
    [13, 0.1, -6],
    [0, 0.1, -8],
    [-13, 0.1, 4],
  ],
  crawler: [
    [0, 0.1, 13],
    [0, 0.1, 1],
    [11, 0.1, 4],
    [-13, 0.1, -8],
    [-13, 0.1, 4],
  ],
  shadow_man: [
    [0, 0.1, 10.2],
    [7.2, 0.1, 4],
    [13, 0.1, 1],
    [-7.2, 0.1, -8],
    [-13, 0.1, -2],
  ],
  hollow_child: [
    [12.5, 0.1, -5.5],
    [16.2, 0.1, -10],
    [-13.2, 0.1, 3.5],
    [-9.8, -4.1, 22.5],
    [-15, -4.1, 24.5],
  ],
};

export function detectHauntedRoom(x, y, z) {
  if (y < -1.8) return 'Basement';
  for (const r of HAUNTED_ROOMS) {
    if (r.id === 'basement') continue;
    if (x >= r.xMin && x <= r.xMax && z >= r.zMin && z <= r.zMax) {
      return r.name;
    }
  }
  return 'Haunted Manor';
}
