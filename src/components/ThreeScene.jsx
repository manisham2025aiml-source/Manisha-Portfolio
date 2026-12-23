import React, { Suspense, useEffect, useState } from 'react';

const LazyArcReactorCanvas = React.lazy(() => import('./ArcReactorCanvas'));

class ThreeErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export function ArcReactorFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute h-64 w-64 rounded-full bg-[#F5F0FF] blur-3xl sm:h-80 sm:w-80" />
      <div className="relative flex h-60 w-60 items-center justify-center sm:h-72 sm:w-72">
        <div className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#7C3AED]/50" />
        <div className="animate-spin-reverse absolute inset-4 rounded-full border border-[#EC4899]/70" />
        <div className="animate-pulse-ring absolute inset-10 rounded-full border-2 border-[#FBBF24]/60" />
        <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#7C3AED]/30 bg-white shadow-soft-purple">
          <span className="font-display text-xl font-bold tracking-widest text-[#2E1065]">MM</span>
        </div>
      </div>
    </div>
  );
}

export default function ThreeScene() {
  const [canRender3D, setCanRender3D] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setIsMobile(window.innerWidth < 768);
      setCanRender3D(!reduced && detectWebGL());
    };
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!canRender3D) {
    return <ArcReactorFallback />;
  }

  return (
    <ThreeErrorBoundary fallback={<ArcReactorFallback />}>
      <Suspense fallback={<ArcReactorFallback />}>
        <LazyArcReactorCanvas isMobile={isMobile} />
      </Suspense>
    </ThreeErrorBoundary>
  );
}
