import React, { Suspense, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGameStore } from './store/gameStore';
import LoadingScreen from './components/LoadingScreen';
import StartScreen from './components/StartScreen';
import SunsetHUD from './components/SunsetHUD';
import MapOverlay from './components/MapOverlay';
import InfoPanel from './components/InfoPanel';
import TrainRideOverlay from './components/TrainRideOverlay';
import CoasterHUD from './components/CoasterHUD';
import DropTowerHUD from './components/DropTowerHUD';
import BumperArenaHUD from './components/BumperArenaHUD';
import GoKartHUD from './components/GoKartHUD';
import HorrorWarningModal from './components/HorrorWarningModal';
import HauntedGalleryModal from './components/HauntedGalleryModal';
import ProjectCardPanel from './components/ProjectCardPanel';
import MobileControls from './components/MobileControls';
import PauseMenu from './components/PauseMenu';
import VictoryModal from './components/VictoryModal';
import ClassicPlaceholder from './components/ClassicPlaceholder';

const LazyStep3World = React.lazy(() => import('./game/Step3World'));

class WorldErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F0FF] px-6 text-center text-[#2E1065]">
          <div className="glass-card max-w-md rounded-3xl p-7">
            <h1 className="font-serifDisplay text-2xl font-bold">
              WebGL 3D Scene Unavailable
            </h1>
            <p className="mt-2 text-xs text-[#2E1065]/80">
              {this.state.error.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ error: null });
                useGameStore.getState().openClassicMode();
              }}
              className="btn-primary mt-5 rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
            >
              Open Classic Portfolio Mode
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const finishLoading = useGameStore((s) => s.finishLoading);
  const emoteTestRef = useRef(null);

  // Preload Step3World JS bundle during the 3D Ferris Wheel Loader without creating a second WebGL context yet
  useEffect(() => {
    import('./game/Step3World');
  }, []);

  // Global keyboard shortcuts (M = Map, Esc = Pause / Close Overlay, E = Enter Attraction, C = Coaster Camera)
  useEffect(() => {
    const onKeyDown = (e) => {
      const store = useGameStore.getState();
      if (e.code === 'KeyM') {
        store.toggleMap();
      } else if (e.code === 'Escape') {
        store.togglePause();
      } else if (e.code === 'KeyF' && store.screen === 'playing' && store.zone === 'haunted') {
        store.toggleFlashlight();
      } else if (e.code === 'KeyQ' && store.screen === 'playing' && store.zone === 'haunted') {
        store.triggerFlashBurst();
      } else if (e.code === 'KeyG' && store.screen === 'playing') {
        store.toggleGhostDebug();
      } else if (e.code === 'KeyE' && store.screen === 'playing') {
        if (store.zone === 'haunted' && store.playerTrapState === 'STRUGGLE') {
          store.mashStruggle(15, false);
        } else if (store.zone === 'haunted' && store.isHiding) {
          store.exitHidingSpot();
        } else if (store.zone === 'haunted' && store.hauntedNearbyAction) {
          const act = store.hauntedNearbyAction;
          if (act.type === 'card') store.collectProjectCard(act.id);
          else if (act.type === 'lever') store.pullHauntedLever();
          else if (act.type === 'hide' && act.spot) store.enterHidingSpot(act.spot);
          else if (act.type === 'door') store.toggleInteriorDoor(act.id, act.pos);
          else if (act.type === 'exit' && act.unlocked) store.leaveHauntedHouse(true);
        } else if (store.nearbyAttraction) {
          store.openInfoPanel(store.nearbyAttraction);
        }
      } else if (e.code === 'KeyC' && store.screen === 'coaster_ride') {
        store.toggleCoasterCamera();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    finishLoading();
  }, [finishLoading]);

  const handleTriggerEmote = useCallback((type) => {
    emoteTestRef.current = {
      type,
      until: performance.now() + 1800,
    };
  }, []);

  return (
    <WorldErrorBoundary>
      <div className="relative min-h-screen bg-[#F5F0FF] text-[#2E1065]">
        <AnimatePresence>
          {screen === 'loading' && (
            <LoadingScreen key="loader" onComplete={handleLoaderComplete} />
          )}
        </AnimatePresence>

        {screen === 'classic' ? (
          <ClassicPlaceholder />
        ) : (
          <div className="relative h-screen w-screen overflow-hidden bg-[#F5F0FF]">
            {screen !== 'loading' && (
              <Suspense
                fallback={
                  <div className="flex h-full w-full items-center justify-center bg-[#F5F0FF]">
                    <p className="font-heading text-xs font-bold uppercase tracking-widest text-[#7C3AED]">
                      Initializing 3D Sunset World &amp; Physics...
                    </p>
                  </div>
                }
              >
                <LazyStep3World emoteTestRef={emoteTestRef} />
              </Suspense>
            )}

            <StartScreen />
            <SunsetHUD />
            <MapOverlay />
            <InfoPanel />
            <TrainRideOverlay />
            <CoasterHUD />
            <DropTowerHUD />
            <BumperArenaHUD />
            <GoKartHUD />
            <HorrorWarningModal />
            <HauntedGalleryModal />
            <ProjectCardPanel />
            <MobileControls />
            <PauseMenu />
            <VictoryModal />
          </div>
        )}
      </div>
    </WorldErrorBoundary>
  );
}
