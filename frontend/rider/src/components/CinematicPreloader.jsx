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
  const particlesRef = useRef(null);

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

      // 1-2. Logo enters on black screen
      tl.fromTo(
        logoRef.current,
        { opacity: 0, y: 14, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: 'power3.out' }
      );

      // 3. Thin yellow horizontal line expands
      tl.fromTo(
        lineRef.current,
        { scaleX: 0, opacity: 0.3 },
        { scaleX: 1, opacity: 1, duration: 0.55, ease: 'expo.inOut' },
        '-=0.15'
      );

      // 4. "INITIALIZING YOUR JOURNEY"
      tl.fromTo(
        subtitleRef.current,
        { opacity: 0, letterSpacing: '0.45em' },
        { opacity: 1, letterSpacing: '0.28em', duration: 0.45, ease: 'power2.out' },
        '-=0.3'
      );

      // 5-6. Yellow sports car blasts from left with motion blur & road light
      tl.fromTo(
        carRef.current,
        { x: '-120vw', opacity: 0.4, filter: 'blur(7px)' },
        { x: '0vw', opacity: 1, filter: 'blur(0px)', duration: 0.65, ease: 'power4.out' },
        '-=0.08'
      )
        .fromTo(
          glowRef.current,
          { opacity: 0, scaleX: 0.4 },
          { opacity: 0.85, scaleX: 1.15, duration: 0.45, ease: 'power2.out' },
          '-=0.55'
        )
        .fromTo(
          particlesRef.current,
          { opacity: 0, x: -40 },
          { opacity: 1, x: 30, duration: 0.5, ease: 'power2.out' },
          '-=0.45'
        );

      // Car accelerates out to the right + smooth curtain reveal
      tl.to(
        carRef.current,
        { x: '115vw', filter: 'blur(8px)', opacity: 0.7, duration: 0.48, ease: 'power3.in' },
        '+=0.18'
      ).to(
        containerRef.current,
        { opacity: 0, scale: 1.03, duration: 0.42, ease: 'power2.inOut' },
        '-=0.22'
      );
    }, containerRef);

    return () => ctx.revert();
  }, [visible, finishIntro]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-label="Initializing Spacewalk experience"
      className="fixed inset-0 z-[100] bg-[#080808] flex flex-col items-center justify-center overflow-hidden select-none"
    >
      {/* Subtle Road Light Ambient Cone */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-4xl h-40 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,212,0,0.2) 0%, rgba(255,212,0,0.04) 52%, transparent 78%)',
          filter: 'blur(24px)',
        }}
      />

      {/* Motion Particles */}
      <div ref={particlesRef} className="pointer-events-none absolute inset-0 opacity-0">
        <span className="absolute top-[42%] left-[18%] w-16 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFD400]/70 to-transparent" />
        <span className="absolute top-[57%] left-[28%] w-24 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        <span className="absolute top-[49%] right-[22%] w-20 h-[1.5px] bg-gradient-to-r from-transparent via-[#FFD400]/60 to-transparent" />
        <span className="absolute top-[60%] right-[16%] w-12 h-[1px] bg-gradient-to-r from-transparent via-[#FFD400]/50 to-transparent" />
      </div>

      {/* Center Sequence */}
      <div className="relative z-10 flex flex-col items-center px-6 w-full max-w-xl text-center">
        <div ref={logoRef} className="opacity-0">
          <BrandLogo size="lg" />
        </div>

        {/* Thin Expanding Yellow Line */}
        <div className="w-full max-w-sm h-[1.5px] bg-[#252525] mt-7 overflow-hidden">
          <div
            ref={lineRef}
            className="w-full h-full bg-[#FFD400] origin-left shadow-[0_0_14px_#FFD400]"
          />
        </div>

        <p
          ref={subtitleRef}
          className="mt-4 text-[11px] sm:text-xs font-display font-medium text-[#929292] tracking-[0.28em] uppercase opacity-0"
        >
          INITIALIZING YOUR JOURNEY
        </p>
      </div>

      {/* Sports Car Lane */}
      <div className="relative w-full max-w-lg mt-6 pointer-events-none">
        <div ref={carRef} className="w-72 sm:w-96 mx-auto will-change-transform">
          <LoaderSupercar className="w-full h-auto drop-shadow-[0_14px_28px_rgba(255,212,0,0.22)]" />
        </div>
      </div>

      {/* Non-blocking Skip Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="absolute bottom-7 right-7 z-20 px-3.5 py-1.5 rounded-lg border border-[#252525] bg-[#111111]/80 text-[11px] font-medium tracking-widest uppercase text-[#929292] hover:text-white hover:border-[#FFD400]/60 transition"
      >
        Skip Intro
      </button>
    </div>
  );
}

export default CinematicPreloader;
