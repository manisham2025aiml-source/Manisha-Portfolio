# Manisha M — Web-Slinger Amusement Park (3D Game Portfolio)

A real-time 3D WebGL browser game and interactive portfolio built step-by-step with React, Vite, Three.js, React Three Fiber, Drei, `@react-three/rapier`, `@react-three/postprocessing`, Zustand, Framer Motion, Tailwind CSS, Howler.js, and Lucide React.

## Current Progress
- **Step 1 — Theme, Sky, Loader & Empty World (`Done`):**
  - Shared `src/theme.js` + CSS variables for **Magical Carnival Sunset**, golden-hour GLSL sky, twinkling zenith stars, low sun + `GodRays`, 3D soft pink clouds, lavender fog, purple-tinted soft shadows, `Bloom`, color grading, `Vignette`, auto-detected `Low` / `Medium` / `High` quality presets, real 3D animated Ferris-wheel loader, and Start Screen.
- **Step 2 — Character & Click-to-Web (`Done`):**
  - Rigged Mixamo-skeleton 3D humanoid (`public/models/xbot.glb`) customized with glossy royal purple (`#7C3AED`) & white (`#FFFAF5`) suit, hot-pink (`#EC4899`) web pattern, and glowing aqua (`#22D3EE`) eyes & wrist shooters, capsule Rapier physics, 11 animation states, third-person camera with wall collision, and forgiving Click-to-Web shooting, swinging, zipping, and leaping.
- **Step 3 — The 3D Amusement Park World (`Done`):**
  - Replaced temporary poles with a full candy-bright Magical Carnival Sunset park: purple & gold Entrance Arch with animated neon marquee `"MANISHA M'S AMUSEMENT UNIVERSE"`, central plaza fountain with glowing aqua water & water jets, winding cream-peach tile paths with glowing purple edge lights, rotating white Ferris Wheel with animated LED waves & colored gondolas, rotating Carousel with pink & purple horses, Drop Tower, swinging Pirate Ship, Bumper-Car Arena, Go-Kart track outline, tall Roller Coaster track skeleton placeholder, Arcade Hall, Fortune-Teller Tent, striped Food Stalls & Carnival Booths, and a crooked Haunted Mansion hill silhouette at the north end.
  - Uses GPU instancing (`InstancedMesh`) for lamp posts, flower beds, blossom trees, path segments, blinking string-light bulbs, and floating paper lanterns, plus distance-based zone culling for far animated details and Howler.js synthesized ambient sound (strictly off until clicking `Enable Sound`).

- **Step 4 — Game UI System (`Done`):**
  - Light-glass HUD (`src/components/SunsetHUD.jsx`) with gradient-bordered Minimap, current location, `"Next: [attraction]"` live compass arrow, `"Park Explorer X/12"` badge counter + badge celebration toast, Sound toggle, Pause button, and control hints.
  - Fast-Travel Map Overlay (`M`, `src/components/MapOverlay.jsx`) displaying all 13 attractions (`Park Gate`, `Welcome Plaza`, `Ferris Wheel`, `Express Train`, `Carousel`, `Fortune Tent`, `Roller Coaster`, `Drop Tower`, `Bumper Arena`, `Go-Kart Track`, `Arcade Hall`, `Haunted House`, `Exit Portal`) with click-to-teleport transitions.
  - Cream 3D neon-framed attraction signboards (`getCreamSignboardTexture`), glowing entry zones (`Press E / Tap to enter`), floating rotating ring checkpoints leading toward the next attraction, `InfoPanel` (`src/components/InfoPanel.jsx`), `PauseMenu` (`src/components/PauseMenu.jsx`), and multi-color Fireworks `VictoryModal` (`"Thanks for visiting"`, `Contact`, `Resume`).

- **Step 5 — Real Portfolio Content & Interactive Ride Experiences (`Done`):**
  - Connected `src/data/` (`profile.js`, `skills.js`, `experience.js`, `education.js`, `certifications.js`, `achievements.js`, `config.js`) cleanly to Park Gate (Hero), Welcome Plaza (`BEYOND THE CODE`), Ferris Wheel (`MY TECH UNIVERSE` — click/swing onto gondolas to open skill categories), Express Train (`TrainRideOverlay` 3-stop on-rails InAmigos Internship tour), Carousel (Education), Fortune Tent (Crystal Ball floating Certification/Course cards), Arcade Hall (`THE CODE NEVER STOPS` LeetCode/SkillRack retro cabinets with animated counters), and Exit Portal (`LET'S BUILD SOMETHING EXTRAORDINARY` mailto form, LinkedIn, configurable phone, Resume PDF).

- **Step 6 — Playable Roller Coaster & Achievement 01 (`Done`):**
  - Full closed-loop `CatmullRomCurve3` track (`src/game/coaster/coasterTrack.js`) with station -> ~35m chain lift hill -> big drop -> airtime hill -> banked left turn -> vertical loop -> corkscrew -> banked right turn -> brake run -> station.
  - Parallel-transport banking frames, dual electric-violet `TubeGeometry` steel rails, central spine, instanced cross-ties every `0.6` units, hot-pink ground supports, gold rail lights, cream/purple station with queue fence & animated boarding gate, `"ROLLER COASTER · ACHIEVEMENT 01"` marquee & signboard, 3-car violet/pink train with closing white lap bars & bloom trails, energy physics (`sqrt(2·g·Δh)`), `3-2-1` countdown, First-Person & Third-Person Chase (`C`) cameras, FOV boost, drop shake, speed lines, `Reduce Motion` toggle, chain-clack / wind-rush / crowd-cheer / ring-collect audio, floating gold rings + web-shooting ring collection, Skip Ride, and Fireworks Unlock modal (`"ACHIEVEMENT UNLOCKED – 1st Place, 'Who's the Hero' event at Sri Eshwar College of Engineering (team)."`).

- **Step 7 — Three More Playable Achievement Rides & Trophy Wall (`Done`):**
  - **Drop Tower + Quiz (`src/game/rides/DropTowerRide.jsx`, `src/components/DropTowerHUD.jsx`) → Achievement 02:** Web-zip up intermediate ledges or launch from station to answer a 3-question portfolio tech quiz (verified `SignBridge` / `VARNAM` data; any answers count), trigger real gravity free-fall drop + camera shake/FOV rush, and reveal VARNAM'26 Karpagam Technical Quiz.
  - **Bumper Arena (`src/game/rides/BumperArenaRide.jsx`, `src/components/BumperArenaHUD.jsx`) → Achievement 03:** Drive the Hero bumper car (`WASD`) with elastic physics collisions against 3 AI bumper cars and neon walls to collect `8` spinning chips in `60` seconds (or Skip) and reveal NVIDIA RTX AI PC Day 2026.
  - **Go-Kart Track (`src/game/rides/GoKartRide.jsx`, `src/components/GoKartHUD.jsx`) → Achievement 04:** One-lap circuit race against 3 rubber-band AI karts through 4 glowing checkpoints (or Skip) to reveal Self-E Hackathon & Tech Sprit (GDG).
  - **Plaza Achievements Wall (`src/game/park/AchievementsWall.jsx`):** Illuminated central trophy monument displaying live Gold Trophy unlock states across all 4 achievements, backed cleanly by `src/data/achievements.js`.

- **Step 8 — Haunted House Level (Exterior, Multi-Room Interior & Project Memory Cards (`Done`)):**
  - **Horror Warning Screen & Calm Gallery (`src/components/HorrorWarningModal.jsx`, `src/components/HauntedGalleryModal.jsx`):** Warns players approaching the Haunted Gate (`Enter`, `Skip Horror` calm 6-project gallery, or `Reduce Scares` accessibility mode).
  - **Crooked Mansion Exterior & Dynamic Weather (`src/game/haunted/HauntedExterior.jsx`, `src/game/SunsetSky.jsx`, `src/game/Step3World.jsx`):** Upgraded north hill into a stone Victorian manor with broken shutters, flickering teal-green windows, dead trees, circling 3D flapping crows, auto-opening creaking iron gate, rusted `"ENTER IF YOU DARE"` sign, ground fog, stormy deep-indigo sky transition, huge pale moon, periodic thunder/lightning flashes, and fading park music.
  - **Walkable Multi-Room Interior & Baked NavMesh (`src/game/haunted/HauntedInterior.jsx`, `src/game/haunted/hauntedNavMesh.js`):** Connected 8-room haunted Victorian level (`Entrance Hall -> Library -> Portrait Corridor -> Mirror Room -> Study -> Kitchen -> Classroom -> Basement` down stone stairwell) with explicit Rapier colliders, hinged & slammed locked Study Door + Brass Torch Lever, room-specific candle flicker, flashlight (`F` key), dust motes, cobwebs, baked `three-pathfinding` NavMesh for Step 9 ghosts, and Gold Exit door (`6/6` cards) + guiding exit arrow + `"Leave House"` escape option in HUD/Pause Menu.
  - **6 Haunted Project Vignettes & Bright Detail Panels (`src/game/haunted/HauntedProjectVignettes.jsx`, `src/components/ProjectCardPanel.jsx`):** Collectible memory cards paired with 3D scenes for **VARNAM** (ESP32/RC522 scanner), **QueueLess** (faded queue figures & floating tokens), **SignBridge** (mirror hand & 21 landmark dots), **PulseWorks AI** (glitching task monitors), **Zero Waste Kitchen Assistant** (cellar table & expiry alerts), and **AI Career Mentor Website** (underground computer classroom), opening clean readable cream panels (`#FFFAF5`) backed by `src/data/projects.js` and `src/data/config.js`.

- **Step 9 — Real Ghosts, Custom Shaders, NavMesh AI & Escape Tools (`Done`):**
  - **Custom Ghost Shaders (`src/game/haunted/ghostShaders.js`):** Original GLSL Fresnel white-teal rim glow, translucency, scanline glitch distortion, fade in/out (`uAlpha`), and web-stun tinting applied across cloned Mixamo rigged skeletons.
  - **6 Original Ghost Types (`src/game/haunted/HauntedGhosts.jsx`, `src/game/haunted/HauntedPoltergeistsAndWisps.jsx`):** **The Pale Lady** (black hair over face, vanishes when watched for 1s, reappears closer, fast glide chase), **The Crawler** (wall/ceiling climber dropping behind player), **The Shadow Man** (dark silhouette with glowing white eyes stepping closer on light flickers), **The Hollow Child** (with spinning Music Box & distorted laughter leading toward haunted snare traps), **Poltergeists** (dynamic Rapier chairs/books/plates flinging on room entry), and **Wisps** (32 instanced translucent orbs drifting through walls).
  - **NavMesh AI State Machine (`DORMANT → PATROL → INVESTIGATE → CHASE → SEARCH (8s) → PATROL`, plus `STUNNED` & non-lethal `SCARE`):** Driven by pre-baked `three-pathfinding` NavMesh paths with head-to-camera tracking, card-count speed scaling, whisper alerts, and `KeyG` live debug paths + telemetry overlay.
  - **Escape Tools (`Player.jsx`, `WebSystem.jsx`, `HauntedInterior.jsx`, `SunsetHUD.jsx`):** Sprint stamina bar + regeneration, hiding inside wardrobes or under tables, slamming/closing interior doors (`E`), Flashlight Burst (`Q`), Click-to-Web ghost stuns (`3s` stun / `6s` cooldown), and web-zipping onto ceiling beams.

- **Step 10 — Traps & Trap → Scare → Escape System (`Done`):**
  - **Multi-Type Traps (`src/game/haunted/HauntedTrapsAndCandles.jsx`, `src/game/haunted/hauntedLayout.js`):** Sticky cobweb nets, glossy black tar patches, rope snares, toothed clamp traps, trembling oak trapdoors & collapsing floorboards dropping cleanly onto the Basement card route, slammed lockable Study door + Brass Torch Lever, and swinging pendulum blades pushing back cleanly on contact.
  - **Player Trap State Machine (`FREE → TRAPPED → STRUGGLE → ESCAPED / CAUGHT → RESPAWN`):** Trapped players mash `E` / tap HUD button (raising risk/reward noise) or Click-to-Web a nearby glowing Struggle Anchor to break free with a `3s` speed boost (`ESCAPED`), setting chasing ghosts to `SEARCH`.
  - **Non-Lethal SCARE Cutscene & Fear System (`CameraRig.jsx`, `Effects.jsx`, `SunsetHUD.jsx`):** Reaching the player triggers a 1-per-room `SCARE` cutscene (camera snaps to ghost face, screen shake, `ChromaticAberration` glitch, scream audio, optional screen flash omitted in `Reduce Scares`), followed by checkpoint respawn with all collected cards intact and ghosts reset to `PATROL`. Live **Fear** meter affects Vignette darkness, accelerating heartbeat audio, and camera sway, resetting cleanly at any room's glowing **Safe Checkpoint Candle**.

- **Step 11 — Horror Polish, 3D Spatial Audio, Pacing & Safety Options (`Done`):**
  - **Horror Visual Polish (`Effects.jsx`, `Step3World.jsx`, `HauntedInterior.jsx`, `Player.jsx`):** Film grain (`Noise`), fear-reactive `Vignette`, live ghost-proximity `ChromaticAberration` pulses, asymmetric candle flicker timing curves, floating candle ember sparks, per-room fog density profiles, flashlight sputter near ghosts, gilded **Eye-Tracking Portraits** in Portrait Corridor, and swinging ceiling chandeliers.
  - **Spatialized 3D Howler.js Audio (`src/utils/soundEngine.js`, `HauntedGhosts.jsx`):** All original CC0-equivalent synthesized Web/PCM sounds (`whisper`, `distantFootsteps`, `hauntedCreak`, `musicBox`, `ghostLaugh`, `heartbeat`, `doorSlam`, `doorCreak`, `horrorStinger`, `ghostScream`, `horrorDrone`, `carnivalAmbience`) with HRTF 3D spatial positioning (`Howler.pos` / `Howl.pos`), quiet by default until clicking `Enable Sound` and cleanly restoring calm carnival music when leaving the house.
  - **Horror Pacing & Safety Accessibility (`gameStore.js`, `PauseMenu.jsx`, `HorrorWarningModal.jsx`):** Slow-dread -> sudden-scare -> `9.5s` quiet-moment pacing cadence; **Reduce Scares** strips jump scares, flashes, screen shake, and lowers master audio volume (`0.45x`); **Skip Horror** provides the calm high-contrast 6-project gallery; `prefers-reduced-motion` is respected across shaders/cameras/chandeliers; **Leave House** stays accessible inside Pause Menu & HUD.

- **Step 12 — Mobile Controls, Classic Portfolio Mode & Final Performance Polish (`Done`):**
  - **Mobile Touch Support (`src/components/MobileControls.jsx`, `src/game/mobileInput.js`, `src/theme.js`):** Virtual thumbstick (auto-sprint on outer ring), **Jump**, **Interact**, and Haunted **Flashlight** touch buttons, tap-to-web vs. touch-drag camera rotation separation (`CameraRig.jsx`), and automatic **Low** quality preset (`dpr: [1,1]`, `shadows: false`, reduced star/cloud particles).
  - **Full Classic Portfolio Mode (`src/components/ClassicPlaceholder.jsx`):** Responsive high-contrast Magical Carnival Sunset page rendering all verified portfolio data (Hero, About, Skills, all 6 Projects, Experience, Education, Certifications, Achievements, Hackathons, Coding Profiles, Contact + Resume), accessible from Start Screen, Pause Menu, and as automatic WebGL fallback.
  - **Performance & Memory Management (`src/utils/gltfLoaders.js`, `Step3World.jsx`, `ParkRidesAndStructures.jsx`):** `DRACOLoader` + `KTX2Loader` decoder setup, Drei `<Detailed>` distance LOD, `React.lazy` zone/ride splitting (`HauntedInterior`, `RollerCoaster`, `DropTowerRide`, `BumperArenaRide`, `GoKartRide`), GPU instancing (`InstancedMesh`), and recursive `disposeSceneResources` + `disposeCachedTextures` unmount cleanup.

## Asset, Texture & Library Credits
| Asset / Resource | Source | License | Location |
|---|---|---|---|
| Rigged Mixamo-Skeleton Humanoid (`xbot.glb`) | Three.js Examples (`mrdoob/three.js`) | MIT License | `public/models/xbot.glb` |
| Staged Models for Upcoming Steps (`character.glb`, `bird.glb`) | Three.js Examples (`mrdoob/three.js`) | MIT License | `public/models/` |
| Sky Dome, Twinkling Stars & Volumetric Sunset Shaders | Custom Three.js GLSL shaders | Original / Project-authored | `src/game/SunsetSky.jsx` |
| Sandal-Cream Tile, Ground, Pink Suit Web, Web Splat, Neon Sign, Stripes & Wood Textures | Procedural HTML5 Canvas generator | Original / Project-authored (CC0-equivalent) | `src/utils/proceduralTextures.js` |
| Procedural PCM WAV Carnival Ambience & Web Sound Effects (Howler.js) | Procedural Web/PCM synthesizer | Original / Project-authored (CC0-equivalent) | `src/utils/soundEngine.js` |
| Animated 3D Loader Ferris Wheel, Rides, Architecture & Haunted Silhouette | Built with Three.js / R3F & Rapier primitives | Original / Project-authored | `src/game/park/`, `src/components/LoadingScreen.jsx` |
| Typography (`Poppins`, `Playfair Display`, `Inter`) | Google Fonts | Open Font License (OFL) | `index.html` |

## Running Locally
```bash
npm install
npm run dev
```
Open `http://localhost:5173/`.

## Production Build
```bash
npm run build
npm run preview
```

## Before Publishing — Editable Slots in `src/data/config.js`
- `photoUrl`: Add Manisha M's portrait path (e.g. `'/photo.jpg'` inside `public/`).
- `contact.github`: Personal GitHub profile URL.
- `codingProfiles.leetcode` & `codingProfiles.skillrack`: Public LeetCode and SkillRack profile URLs.
- `projects.<id>.githubUrl`, `demoUrl`, and `screenshotUrl` for `varnam`, `queueless`, `signbridge`, `pulseworks`, `zeroWasteKitchen`, and `aiCareerMentor`.
