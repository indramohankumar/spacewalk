import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BrandLogo, LoaderSupercar } from './AutomotiveArt';

const SESSION_KEY = 'spacewalk_intro_seen';

function CinematicPreloader({ onComplete }) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return false;
    return !sessionStorage.getItem(SESSION_KEY);
  });
  const [progress, setProgress] = useState(0);

  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const lineRef = useRef(null);
  const subtitleRef = useRef(null);
  const carRef = useRef(null);
  const glowRef = useRef(null);
  const roadRef = useRef(null);
  const topCurtainRef = useRef(null);
  const bottomCurtainRef = useRef(null);

  const finishIntro = useCallback(() => {
    sessionStorage.setItem(SESSION_KEY, '1');
    setVisible(false);
    if (onComplete) onComplete();
  }, [onComplete]);

  // Allow replaying the intro cleanly from anywhere via custom event
  useEffect(() => {
    const handleReplay = () => {
      sessionStorage.removeItem(SESSION_KEY);
      setProgress(0);
      setVisible(true);
    };
    window.addEventListener('spacewalk:replay-intro', handleReplay);
    return () => window.removeEventListener('spacewalk:replay-intro', handleReplay);
  }, []);

  useEffect(() => {
    if (!visible) return;

    const counter = { value: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: finishIntro,
      });

      // Continuous progress counter (0 -> 100%)
      tl.to(
        counter,
        {
          value: 100,
          duration: 2.35,
          ease: 'power2.inOut',
          onUpdate: () => setProgress(Math.round(counter.value)),
        },
        0
      );

      // 1-2. Brand mark & logo appear cleanly
      tl.fromTo(
        logoRef.current,
        { opacity: 0, y: 16, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' },
        0.05
      );

      // 3. Expanding yellow horizon laser line
      tl.fromTo(
        lineRef.current,
        { scaleX: 0, opacity: 0.35 },
        { scaleX: 1, opacity: 1, duration: 0.6, ease: 'expo.inOut' },
        0.2
      );

      // 4. "INITIALIZING YOUR JOURNEY"
      tl.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 6, letterSpacing: '0.38em' },
        { opacity: 1, y: 0, letterSpacing: '0.26em', duration: 0.45, ease: 'power2.out' },
        0.35
      );

      // Subtle road lane dashes & horizon light
      tl.fromTo(
        roadRef.current,
        { opacity: 0, scaleX: 0.6 },
        { opacity: 1, scaleX: 1, duration: 0.5, ease: 'power2.out' },
        0.45
      );

      // 5. Car blasts in from the left with spinning black circular tires
      tl.fromTo(
        carRef.current,
        { x: '-115vw', opacity: 0.4, filter: 'blur(6px)' },
        { x: '0vw', opacity: 1, filter: 'blur(0px)', duration: 0.72, ease: 'power4.out' },
        0.55
      );

      tl.fromTo(
        '.loader-wheel',
        { rotation: 0 },
        { rotation: 720, duration: 0.72, ease: 'power4.out', transformOrigin: '50% 50%' },
        0.55
      );

      tl.fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.7 },
        { opacity: 0.9, scale: 1.08, duration: 0.55, ease: 'power2.out' },
        0.65
      );

      // Slight suspension settle + tire spin burst before exit
      tl.to(carRef.current, { y: 2, duration: 0.14, ease: 'power1.out' }, 1.25)
        .to(carRef.current, { y: 0, duration: 0.18, ease: 'power1.inOut' }, 1.39);

      // Car accelerates off to the right with fast tire spin + motion blur
      tl.to(
        carRef.current,
        { x: '118vw', filter: 'blur(8px)', opacity: 0.75, duration: 0.52, ease: 'power3.in' },
        1.72
      );

      tl.to(
        '.loader-wheel',
        { rotation: 1560, duration: 0.52, ease: 'power3.in', transformOrigin: '50% 50%' },
        1.72
      );

      // 7. Split cinematic curtain reveal into homepage
      tl.to(
        [logoRef.current, lineRef.current, subtitleRef.current, roadRef.current, glowRef.current],
        { opacity: 0, y: -8, duration: 0.28, ease: 'power2.in' },
        2.05
      )
        .to(
          topCurtainRef.current,
          { yPercent: -100, duration: 0.48, ease: 'expo.inOut' },
          2.16
        )
        .to(
          bottomCurtainRef.current,
          { yPercent: 100, duration: 0.48, ease: 'expo.inOut' },
          2.16
        );
    }, containerRef);

    return () => ctx.revert();
  }, [visible, finishIntro]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-label="Initializing Space Walk"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none px-4"
    >
      {/* Split Cinematic Curtain Panels */}
      <div
        ref={topCurtainRef}
        className="pointer-events-none absolute top-0 left-0 right-0 h-1/2 bg-[#080808] z-0"
      />
      <div
        ref={bottomCurtainRef}
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-1/2 bg-[#080808] z-0"
      />

      {/* Ambient Road Spotlight */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-3xl h-44 opacity-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,212,0,0.22) 0%, rgba(255,212,0,0.04) 55%, transparent 78%)',
          filter: 'blur(26px)',
        }}
      />

      {/* Center Brand & Telemetry Progress */}
      <div className="relative z-20 flex flex-col items-center w-full max-w-md text-center">
        <div ref={logoRef} className="opacity-0">
          <BrandLogo size="lg" />
        </div>

        <div className="w-full max-w-xs mt-7">
          <div className="h-[2px] bg-[#252525] overflow-hidden rounded-full">
            <div
              ref={lineRef}
              className="w-full h-full bg-[#FFD400] origin-left shadow-[0_0_12px_#FFD400]"
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[10px] font-display uppercase text-[#929292]">
            <p ref={subtitleRef} className="tracking-[0.26em] opacity-0">
              INITIALIZING YOUR JOURNEY
            </p>
            <span className="text-[#FFD400] font-semibold tabular-nums">{progress}%</span>
          </div>
        </div>
      </div>

      {/* Vehicle Stage + Asphalt Road Line */}
      <div className="relative z-20 w-full max-w-lg mt-6 pointer-events-none">
        <div ref={carRef} className="w-72 sm:w-[400px] mx-auto will-change-transform">
          <LoaderSupercar />
        </div>

        <div ref={roadRef} className="w-full max-w-md mx-auto -mt-3 opacity-0">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#FFD400]/50 to-transparent" />
          <div className="mt-1.5 flex items-center justify-center gap-4 opacity-40">
            <span className="w-6 h-[1.5px] bg-[#FFD400]" />
            <span className="w-10 h-[1.5px] bg-white/60" />
            <span className="w-6 h-[1.5px] bg-[#FFD400]" />
            <span className="w-10 h-[1.5px] bg-white/60" />
            <span className="w-6 h-[1.5px] bg-[#FFD400]" />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-6 right-6 z-30 px-4 py-2 rounded-full border border-white/15 bg-[#111111]/90 text-xs font-medium text-[#929292] hover:text-white hover:border-white/35 transition"
      >
        Skip
      </button>
    </div>
  );
}

export default CinematicPreloader;
