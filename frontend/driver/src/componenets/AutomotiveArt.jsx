import React from 'react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'w-7 h-7', text: 'text-base', sub: 'text-[9px]' },
    md: { box: 'w-8 h-8', text: 'text-lg', sub: 'text-[10px]' },
    lg: { box: 'w-11 h-11', text: 'text-2xl', sub: 'text-[11px]' },
  }[size] || { box: 'w-8 h-8', text: 'text-lg', sub: 'text-[10px]' };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className={`${sizes.box} rounded-lg bg-[#111111] border border-[#252525] flex items-center justify-center relative overflow-hidden`}>
        <div className="absolute inset-0 bg-gradient-to-br from-[#FFD400]/20 via-transparent to-transparent" />
        <svg viewBox="0 0 32 32" className="w-5 h-5 relative z-10" fill="none">
          <path d="M5 21L11.5 9H27L20.5 21H5Z" stroke="#FFD400" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M11 15H22" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-[0.14em] text-white ${sizes.text}`}>
          SPACE<span className="text-[#FFD400]">WALK</span>
        </span>
        {showTagline && (
          <span className={`${sizes.sub} uppercase tracking-[0.28em] text-[#929292] mt-1`}>
            Captain Command
          </span>
        )}
      </div>
    </div>
  );
}

export function HeroSupercar({ className = '' }) {
  return (
    <div className={`relative w-full select-none ${className}`}>
      <div
        className="absolute -inset-6 rounded-full opacity-40 blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 55% 48%, rgba(255,212,0,0.22) 0%, rgba(255,212,0,0.05) 45%, transparent 72%)',
        }}
      />
      <svg viewBox="0 0 920 440" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto relative z-10">
        <defs>
          <linearGradient id="driverHeroBody" x1="120" y1="130" x2="780" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1E22" />
            <stop offset="45%" stopColor="#111114" />
            <stop offset="100%" stopColor="#18181C" />
          </linearGradient>
          <linearGradient id="driverRoofLine" x1="250" y1="125" x2="640" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD400" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFD400" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <ellipse cx="470" cy="348" rx="370" ry="24" fill="#000000" opacity="0.92" />
        <line x1="70" y1="352" x2="850" y2="352" stroke="#FFD400" strokeOpacity="0.25" strokeWidth="1.5" />
        <path
          d="M115 288 C112 258, 134 236, 178 224 L255 206 C298 160, 355 128, 438 126 C530 124, 608 152, 682 198 L778 212 C815 218, 835 236, 832 268 L820 296 L735 304 C732 255, 650 255, 646 306 L322 306 C318 254, 224 254, 220 304 L122 298 Z"
          fill="url(#driverHeroBody)"
          stroke="#2A2A2E"
          strokeWidth="1.5"
        />
        <path
          d="M276 205 C315 162, 368 136, 440 135 C518 134, 584 158, 638 198 L565 206 L276 205 Z"
          fill="#0D0E11"
          stroke="#323238"
          strokeWidth="1.2"
        />
        <path d="M275 204 C316 158, 368 130, 442 127 C522 125, 596 151, 672 197" stroke="url(#driverRoofLine)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M138 253 L196 238 L208 244 L145 259 Z" fill="#FFD400" />
        <path d="M785 224 L828 232 L826 240 L782 232 Z" fill="#FFD400" opacity="0.9" />
        <g transform="translate(271, 296)">
          <circle r="53" fill="#060607" stroke="#1E1E22" strokeWidth="3" />
          <circle r="41" fill="#0D0D10" stroke="#2D2D33" strokeWidth="1.5" />
          <path d="M14 -24 A28 28 0 0 1 28 8 L18 10 A18 18 0 0 0 8 -14 Z" fill="#FFD400" />
          <circle r="11" fill="#151518" stroke="#FFD400" strokeWidth="2" />
        </g>
        <g transform="translate(691, 296)">
          <circle r="55" fill="#060607" stroke="#1E1E22" strokeWidth="3" />
          <circle r="43" fill="#0D0D10" stroke="#2D2D33" strokeWidth="1.5" />
          <path d="M-28 -10 A28 28 0 0 1 -6 -28 L-2 -18 A18 18 0 0 0 -18 -4 Z" fill="#FFD400" />
          <circle r="11.5" fill="#151518" stroke="#FFD400" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
}
