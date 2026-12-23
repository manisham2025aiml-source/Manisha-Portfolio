/**
 * Web-Slinger Anchor Points across the 3D Amusement Park (Step 3)
 * Used for forgiving cursor auto-aim assist onto landmarks, spokes, towers, and rooftops.
 * Every 3D structure also remains directly raycastable by WebSystem.
 */

export const PARK_ASSIST_ANCHORS = [
  // Entrance Archway ("MANISHA M'S AMUSEMENT UNIVERSE")
  { id: 'arch-top', label: 'Entrance Arch', pos: [0, 11.4, 44], assistPx: 68 },
  { id: 'arch-l', label: 'West Arch Tower', pos: [-7.2, 13.5, 44], assistPx: 54 },
  { id: 'arch-r', label: 'East Arch Tower', pos: [7.2, 13.5, 44], assistPx: 54 },

  // Central Fountain Crystal
  { id: 'fountain-peak', label: 'Plaza Fountain', pos: [0, 4.8, 14], assistPx: 52 },

  // Ferris Wheel Rim & Wheel Spokes (High swinging hubs)
  { id: 'ferris-hub', label: 'Ferris Hub', pos: [-34, 14.5, 6], assistPx: 64 },
  { id: 'ferris-top', label: 'Ferris Crown', pos: [-34, 24.5, 6], assistPx: 72 },
  { id: 'ferris-n', label: 'Ferris North Rim', pos: [-34, 18.5, -3], assistPx: 54 },
  { id: 'ferris-s', label: 'Ferris South Rim', pos: [-34, 18.5, 15], assistPx: 54 },

  // Carousel Spire
  { id: 'carousel-crown', label: 'Carousel Crown', pos: [26, 10.6, 18], assistPx: 62 },

  // Drop Tower
  { id: 'drop-peak', label: 'Drop Tower Peak', pos: [-20, 27.5, -30], assistPx: 72 },
  { id: 'drop-mid', label: 'Drop Tower Frame', pos: [-20, 16, -30], assistPx: 54 },

  // Swinging Pirate Ship A-Frame Pivot
  { id: 'pirate-peak', label: 'Pirate Ship Frame', pos: [24, 16.2, -16], assistPx: 68 },

  // Bumper Car Arena & Go-Kart Start Gantry
  { id: 'bumper-roof', label: 'Bumper Arena Roof', pos: [-36, 7.6, -18], assistPx: 58 },
  { id: 'gokart-gantry', label: 'Go-Kart Gantry', pos: [36, 7.6, -24], assistPx: 58 },

  // Roller Coaster Placeholder Skeleton Crests
  { id: 'coaster-crest-l', label: 'Coaster West Crest', pos: [-26, 20.5, -42], assistPx: 68 },
  { id: 'coaster-crest-c', label: 'Coaster Peak Crest', pos: [0, 24.5, -46], assistPx: 74 },
  { id: 'coaster-crest-r', label: 'Coaster East Crest', pos: [26, 20.5, -42], assistPx: 68 },

  // Arcade Hall, Fortune Tent, Food Stalls & Game Booths
  { id: 'arcade-roof', label: 'Arcade Marquee', pos: [-26, 9.6, 28], assistPx: 58 },
  { id: 'fortune-spire', label: 'Fortune Tent Spire', pos: [28, 10.2, 2], assistPx: 62 },
  { id: 'food-w', label: 'Food Stall West', pos: [-14, 5.8, 28], assistPx: 48 },
  { id: 'food-e', label: 'Food Stall East', pos: [14, 5.8, 28], assistPx: 48 },
  { id: 'booth-w', label: 'Game Booth West', pos: [-16, 5.5, -6], assistPx: 48 },
  { id: 'booth-e', label: 'Game Booth East', pos: [16, 5.5, -6], assistPx: 48 },

  // Express Train Station & Exit Portal
  { id: 'train-roof', label: 'Express Train Station', pos: [-16, 4.2, 16], assistPx: 50 },
  { id: 'exit-portal', label: 'Exit Portal Crown', pos: [-11, 5.8, 35], assistPx: 54 },

  // Haunted House Hill Gate Overlook
  { id: 'hill-gate', label: 'Haunted Hill Overlook', pos: [0, 14.5, -66], assistPx: 56 },
];
