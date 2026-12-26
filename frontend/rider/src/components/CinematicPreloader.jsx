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

  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const lineRef = useRef(null);
  const subtitleRef = useRef(null);
  const carRef = useRef(null);
  const glowRef = useRef(null);

  const finishIntro = useCallback(() => {
    sessionStorage.setItem(SESSION_KEY, '1');
    setVisible(false);
    if (onComplete) onComplete();
  }, [onComplete]);

  useEffect(() => {
    if (!visible) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: finishIntro,
      });

      tl.fromTo(
        logoRef.current,
        { opacity: 0, y: 12, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' }
      );

      tl.fromTo(
        lineRef.current,
        { scaleX: 0, opacity: 0.4 },
        { scaleX: 1, opacity: 1, duration: 0.5, ease: 'expo.inOut' },
        '-=0.12'
      );

      tl.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
        '-=0.25'
      );

      tl.fromTo(
        carRef.current,
        { x: '-115vw', opacity: 0.3, filter: 'blur(8px)' },
        { x: '0vw', opacity: 1, filter: 'blur(0px)', duration: 0.65, ease: 'power4.out' },
        '-=0.05'
      ).fromTo(
        glowRef.current,
        { opacity: 0, scaleX: 0.6 },
        { opacity: 0.85, scaleX: 1.1, duration: 0.45, ease: 'power2.out' },
        '-=0.55'
      );

      tl.to(
        carRef.current,
        { x: '115vw', filter: 'blur(8px)', opacity: 0.7, duration: 0.45, ease: 'power3.in' },
        '+=0.2'
      ).to(
        containerRef.current,
        { opacity: 0, duration: 0.38, ease: 'power2.inOut' },
        '-=0.2'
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
      className="fixed inset-0 z-[100] bg-[#080808] flex flex-col items-center justify-center overflow-hidden select-none px-4"
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-3xl h-36 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,212,0,0.18) 0%, rgba(255,212,0,0.03) 55%, transparent 78%)',
          filter: 'blur(26px)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center w-full max-w-md text-center">
        <div ref={logoRef} className="opacity-0">
          <BrandLogo size="lg" />
        </div>

        <div className="w-full max-w-xs h-[1.5px] bg-[#252525] mt-6 overflow-hidden">
          <div
            ref={lineRef}
            className="w-full h-full bg-[#FFD400] origin-left"
          />
        </div>

        <p
          ref={subtitleRef}
          className="mt-4 text-[11px] font-display font-medium text-[#929292] tracking-[0.26em] uppercase opacity-0"
        >
          INITIALIZING YOUR JOURNEY
        </p>
      </div>

      <div className="relative w-full max-w-md mt-4 pointer-events-none">
        <div ref={carRef} className="w-72 sm:w-96 mx-auto will-change-transform">
          <LoaderSupercar />
        </div>
      </div>

      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-6 right-6 z-20 px-4 py-2 rounded-full border border-white/15 bg-[#111111]/90 text-xs font-medium text-[#929292] hover:text-white hover:border-white/35 transition"
      >
        Skip
      </button>
    </div>
  );
}

export default CinematicPreloader;
