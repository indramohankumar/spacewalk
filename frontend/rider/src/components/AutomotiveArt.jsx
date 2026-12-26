import React from 'react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: { box: 'w-7 h-7', text: 'text-base', sub: 'text-[9px]' },
    md: { box: 'w-8 h-8', text: 'text-lg', sub: 'text-[10px]' },
    lg: { box: 'w-11 h-11', text: 'text-2xl', sub: 'text-[11px]' },
  }[size] || { box: 'w-8 h-8', text: 'text-lg', sub: 'text-[10px]' };

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${sizes.box} rounded-lg bg-[#111111] border border-[#252525] flex items-center justify-center relative overflow-hidden`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#FFD400]/20 via-transparent to-transparent" />
        <svg viewBox="0 0 32 32" className="w-5 h-5 relative z-10" fill="none">
          <path
            d="M5 21L11.5 9H27L20.5 21H5Z"
            stroke="#FFD400"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M11 15H22"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-[0.14em] text-white ${sizes.text}`}>
          SPACE<span className="text-[#FFD400]">WALK</span>
        </span>
        {showTagline && (
          <span className={`${sizes.sub} uppercase tracking-[0.28em] text-[#929292] mt-1`}>
            Urban Mobility
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Dramatic studio-lit flagship coupe illustration for Hero Section
 */
export function HeroSupercar({ className = '' }) {
  return (
    <div className={`relative w-full select-none ${className}`}>
      {/* Studio Ambient Yellow & Rim Glow */}
      <div
        className="absolute -inset-6 rounded-full opacity-45 blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 55% 48%, rgba(255,212,0,0.22) 0%, rgba(255,212,0,0.05) 45%, transparent 72%)',
        }}
      />

      <svg
        viewBox="0 0 920 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto relative z-10 drop-shadow-[0_32px_48px_rgba(0,0,0,0.95)]"
      >
        <defs>
          <linearGradient id="heroBodyGrad" x1="120" y1="130" x2="780" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E1E22" />
            <stop offset="32%" stopColor="#121215" />
            <stop offset="68%" stopColor="#0B0B0D" />
            <stop offset="100%" stopColor="#18181C" />
          </linearGradient>
          <linearGradient id="heroRoofHighlight" x1="250" y1="125" x2="640" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD400" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFD400" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="heroGlassGrad" x1="280" y1="132" x2="590" y2="215" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#26282E" />
            <stop offset="40%" stopColor="#0E0F12" />
            <stop offset="100%" stopColor="#1A1B20" />
          </linearGradient>
          <linearGradient id="heroFloorLight" x1="80" y1="355" x2="840" y2="355" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFD400" stopOpacity="0" />
            <stop offset="28%" stopColor="#FFD400" stopOpacity="0.35" />
            <stop offset="65%" stopColor="#FFD400" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFD400" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="wheelGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD400" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#FFD400" stopOpacity="0" />
          </radialGradient>
          <filter id="yellowBeamBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>

        {/* Ground Shadow & Reflective Studio Plane */}
        <ellipse cx="470" cy="348" rx="370" ry="26" fill="#000000" opacity="0.92" />
        <ellipse cx="450" cy="352" rx="330" ry="12" fill="url(#heroFloorLight)" opacity="0.7" />
        <line x1="70" y1="352" x2="850" y2="352" stroke="url(#heroFloorLight)" strokeWidth="1.5" />

        {/* Headlight Light Cone Casting Left */}
        <polygon
          points="148,266 12,248 12,312 152,282"
          fill="#FFD400"
          opacity="0.12"
          filter="url(#yellowBeamBlur)"
        />

        {/* Lower Carbon Aero Splitter & Side Skirt */}
        <path
          d="M116 304 L215 312 L725 312 L818 296 L802 315 L690 322 L205 322 L106 312 Z"
          fill="#060607"
          stroke="#262626"
          strokeWidth="1"
        />

        {/* Main Supercar Sculpted Chassis (Facing Left) */}
        <path
          d="M115 288
             C112 258, 134 236, 178 224
             L255 206
             C298 160, 355 128, 438 126
             C530 124, 608 152, 682 198
             L778 212
             C815 218, 835 236, 832 268
             L820 296
             L735 304
             C732 255, 650 255, 646 306
             L322 306
             C318 254, 224 254, 220 304
             L122 298 Z"
          fill="url(#heroBodyGrad)"
          stroke="#2A2A2E"
          strokeWidth="1.5"
        />

        {/* Sculpted Side Air Intake & Door Crease */}
        <path
          d="M342 256 C415 245, 515 246, 595 256 C575 276, 545 286, 490 288 L352 284 Z"
          fill="#0B0B0D"
          stroke="#232327"
          strokeWidth="1.2"
        />
        <path
          d="M335 224 C430 218, 540 222, 632 232"
          stroke="#FFD400"
          strokeOpacity="0.42"
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Cabin Glass Canopy */}
        <path
          d="M276 205
             C315 162, 368 136, 440 135
             C518 134, 584 158, 638 198
             L565 206
             L276 205 Z"
          fill="url(#heroGlassGrad)"
          stroke="#323238"
          strokeWidth="1.2"
        />
        {/* Glass Pillar Divider */}
        <path d="M446 136 L432 205" stroke="#101013" strokeWidth="7" />
        <path d="M446 136 L432 205" stroke="#2D2D34" strokeWidth="1" />

        {/* Studio Roofline Yellow Rim Highlight */}
        <path
          d="M275 204 C316 158, 368 130, 442 127 C522 125, 596 151, 672 197"
          stroke="url(#heroRoofHighlight)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Aggressive Yellow LED Headlight Blade */}
        <path
          d="M142 252 L198 238 L212 246 L148 262 Z"
          fill="#FFD400"
          filter="url(#yellowBeamBlur)"
          opacity="0.7"
        />
        <path
          d="M138 253 L196 238 L208 244 L145 259 Z"
          fill="#FFD400"
        />
        <path d="M146 255 L192 243" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

        {/* Rear Tail Light Strip */}
        <path
          d="M785 224 L828 232 L826 240 L782 232 Z"
          fill="#FFD400"
          opacity="0.9"
        />

        {/* Side Mirror */}
        <path d="M322 202 L348 194 L356 203 L328 209 Z" fill="#17171B" stroke="#FFD400" strokeOpacity="0.45" strokeWidth="1" />

        {/* Front Wheel Assembly */}
        <g transform="translate(271, 296)">
          <circle r="53" fill="#060607" stroke="#1E1E22" strokeWidth="3" />
          <circle r="41" fill="#0D0D10" stroke="#2D2D33" strokeWidth="1.5" />
          {/* Yellow Brake Caliper */}
          <path d="M14 -24 A28 28 0 0 1 28 8 L18 10 A18 18 0 0 0 8 -14 Z" fill="#FFD400" />
          {/* Turbine Spokes */}
          <g stroke="#8E8E98" strokeWidth="2.4" strokeLinecap="round">
            <line x1="0" y1="-38" x2="0" y2="38" />
            <line x1="-38" y1="0" x2="38" y2="0" />
            <line x1="-27" y1="-27" x2="27" y2="27" />
            <line x1="27" y1="-27" x2="-27" y2="27" />
          </g>
          <circle r="11" fill="#151518" stroke="#FFD400" strokeWidth="2" />
          <circle r="4" fill="#FFD400" />
        </g>

        {/* Rear Wheel Assembly */}
        <g transform="translate(691, 296)">
          <circle r="55" fill="#060607" stroke="#1E1E22" strokeWidth="3" />
          <circle r="43" fill="#0D0D10" stroke="#2D2D33" strokeWidth="1.5" />
          {/* Yellow Brake Caliper */}
          <path d="M-28 -10 A28 28 0 0 1 -6 -28 L-2 -18 A18 18 0 0 0 -18 -4 Z" fill="#FFD400" />
          {/* Turbine Spokes */}
          <g stroke="#8E8E98" strokeWidth="2.4" strokeLinecap="round">
            <line x1="0" y1="-40" x2="0" y2="40" />
            <line x1="-40" y1="0" x2="40" y2="0" />
            <line x1="-28" y1="-28" x2="28" y2="28" />
            <line x1="28" y1="-28" x2="-28" y2="28" />
          </g>
          <circle r="11.5" fill="#151518" stroke="#FFD400" strokeWidth="2" />
          <circle r="4.5" fill="#FFD400" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Yellow Sports Car facing RIGHT for the GSAP Cinematic Preloader
 */
export function LoaderSupercar({ className = '' }) {
  return (
    <svg
      viewBox="0 0 560 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="loaderYellowBody" x1="40" y1="60" x2="500" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D9A800" />
          <stop offset="45%" stopColor="#FFD400" />
          <stop offset="85%" stopColor="#FFE55C" />
          <stop offset="100%" stopColor="#B88E00" />
        </linearGradient>
        <linearGradient id="loaderMotionTail" x1="0" y1="110" x2="180" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD400" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFD400" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Motion Blur Speed Streaks */}
      <rect x="0" y="96" width="150" height="3" rx="1.5" fill="url(#loaderMotionTail)" />
      <rect x="18" y="114" width="120" height="2" rx="1" fill="url(#loaderMotionTail)" />
      <rect x="8" y="138" width="190" height="2" rx="1" fill="url(#loaderMotionTail)" />

      {/* Ground Shadow */}
      <ellipse cx="290" cy="160" rx="215" ry="12" fill="#000000" opacity="0.85" />

      {/* Headlight Beam Forward Right */}
      <polygon points="484,110 558,96 558,136 482,122" fill="#FFD400" opacity="0.22" />

      {/* Yellow Sports Car Body Facing Right */}
      <path
        d="M52 132
           L46 108
           C50 96, 72 90, 114 86
           C164 56, 218 42, 286 42
           C344 42, 392 60, 434 86
           L492 98
           C512 103, 520 116, 514 134
           L464 140
           C460 108, 408 108, 404 142
           L176 142
           C172 108, 120 108, 116 140
           L56 136 Z"
        fill="url(#loaderYellowBody)"
      />

      {/* Carbon Splitter & Skirt */}
      <path d="M52 136 L116 140 L404 142 L512 134 L506 146 L402 149 L115 148 L48 142 Z" fill="#141414" />

      {/* Dark Cabin Glass */}
      <path
        d="M142 86 C182 58, 228 48, 285 48 C338 48, 378 62, 412 86 Z"
        fill="#0D0D0F"
        stroke="#222226"
        strokeWidth="1.2"
      />
      <line x1="274" y1="48" x2="282" y2="86" stroke="#1C1C20" strokeWidth="4" />

      {/* Headlight & Taillight */}
      <path d="M472 102 L505 108 L498 115 L468 109 Z" fill="#FFFFFF" />
      <rect x="49" y="102" width="16" height="5" rx="2" fill="#FF3B30" />

      {/* Rear Wheel */}
      <g transform="translate(146, 136)">
        <circle r="31" fill="#0A0A0C" stroke="#1F1F23" strokeWidth="2" />
        <circle r="22" fill="#141417" stroke="#FFD400" strokeWidth="1.5" strokeOpacity="0.65" />
        <g stroke="#929292" strokeWidth="2">
          <line x1="-18" y1="0" x2="18" y2="0" />
          <line x1="0" y1="-18" x2="0" y2="18" />
          <line x1="-13" y1="-13" x2="13" y2="13" />
          <line x1="13" y1="-13" x2="-13" y2="13" />
        </g>
        <circle r="6" fill="#FFD400" />
      </g>

      {/* Front Wheel */}
      <g transform="translate(434, 136)">
        <circle r="31" fill="#0A0A0C" stroke="#1F1F23" strokeWidth="2" />
        <circle r="22" fill="#141417" stroke="#FFD400" strokeWidth="1.5" strokeOpacity="0.65" />
        <g stroke="#929292" strokeWidth="2">
          <line x1="-18" y1="0" x2="18" y2="0" />
          <line x1="0" y1="-18" x2="0" y2="18" />
          <line x1="-13" y1="-13" x2="13" y2="13" />
          <line x1="13" y1="-13" x2="-13" y2="13" />
        </g>
        <circle r="6" fill="#FFD400" />
      </g>
    </svg>
  );
}

/**
 * Clean studio side-profile illustrations for Vehicle Selection cards
 * Supports backend types: UberGo (Economy), Sedan (Premium), SUV (Executive SUV)
 */
export function VehicleIllustration({ type = 'UberGo', selected = false, className = '' }) {
  const accent = selected ? '#FFD400' : '#929292';

  if (type === 'SUV') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className={className}>
        <ellipse cx="130" cy="95" rx="98" ry="7" fill="#000000" opacity="0.8" />
        <path
          d="M26 76 L24 52 C26 42, 42 36, 66 34 L88 18 C102 14, 152 14, 184 18 L210 38 L234 45 C242 48, 245 58, 242 74 L216 78 C213 58, 178 58, 175 78 L84 78 C81 58, 46 58, 43 78 Z"
          fill="#18181C"
          stroke={selected ? '#FFD400' : '#2D2D34'}
          strokeWidth="1.4"
        />
        <path
          d="M74 36 L94 21 L176 21 L198 38 Z"
          fill="#0B0B0D"
          stroke="#2A2A32"
          strokeWidth="1"
        />
        <line x1="134" y1="21" x2="134" y2="38" stroke="#18181C" strokeWidth="4" />
        <line x1="68" y1="48" x2="195" y2="48" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
        <path d="M224 48 L240 52 L238 57 L222 53 Z" fill="#FFD400" />
        <g transform="translate(64, 76)">
          <circle r="17" fill="#080808" stroke="#252525" strokeWidth="2" />
          <circle r="10" fill="#141418" stroke={accent} strokeWidth="1.2" />
          <circle r="3" fill={accent} />
        </g>
        <g transform="translate(196, 76)">
          <circle r="17" fill="#080808" stroke="#252525" strokeWidth="2" />
          <circle r="10" fill="#141418" stroke={accent} strokeWidth="1.2" />
          <circle r="3" fill={accent} />
        </g>
      </svg>
    );
  }

  if (type === 'Sedan') {
    return (
      <svg viewBox="0 0 260 110" fill="none" className={className}>
        <ellipse cx="130" cy="95" rx="100" ry="7" fill="#000000" opacity="0.8" />
        <path
          d="M20 76 L22 58 C24 48, 38 44, 62 42 C86 24, 118 18, 154 20 C180 22, 198 34, 214 44 L238 50 C246 53, 248 63, 244 74 L218 78 C215 58, 180 58, 177 78 L82 78 C79 58, 44 58, 41 78 Z"
          fill="#16161A"
          stroke={selected ? '#FFD400' : '#2D2D34'}
          strokeWidth="1.4"
        />
        <path
          d="M72 42 C94 26, 122 23, 152 24 C174 25, 190 34, 204 44 Z"
          fill="#0A0A0C"
          stroke="#2C2C33"
          strokeWidth="1"
        />
        <line x1="136" y1="24" x2="132" y2="44" stroke="#16161A" strokeWidth="4" />
        <path d="M68 54 C118 51, 165 51, 208 55" stroke={accent} strokeOpacity="0.55" strokeWidth="1.3" />
        <path d="M226 53 L243 56 L241 61 L224 58 Z" fill="#FFD400" />
        <g transform="translate(61, 76)">
          <circle r="16" fill="#080808" stroke="#252525" strokeWidth="2" />
          <circle r="10" fill="#141418" stroke={accent} strokeWidth="1.2" />
          <circle r="3" fill={accent} />
        </g>
        <g transform="translate(198, 76)">
          <circle r="16" fill="#080808" stroke="#252525" strokeWidth="2" />
          <circle r="10" fill="#141418" stroke={accent} strokeWidth="1.2" />
          <circle r="3" fill={accent} />
        </g>
      </svg>
    );
  }

  // Default: UberGo (Economy Hatchback)
  return (
    <svg viewBox="0 0 260 110" fill="none" className={className}>
      <ellipse cx="130" cy="95" rx="92" ry="7" fill="#000000" opacity="0.8" />
      <path
        d="M36 76 L34 54 C36 42, 50 34, 72 28 C96 20, 134 18, 166 24 C188 28, 204 40, 214 48 L232 54 C240 57, 241 66, 237 75 L212 78 C209 59, 176 59, 173 78 L86 78 C83 59, 50 59, 47 78 Z"
        fill="#1A1A1F"
        stroke={selected ? '#FFD400' : '#2D2D34'}
        strokeWidth="1.4"
      />
      <path
        d="M68 44 C86 28, 122 23, 158 26 C178 28, 192 38, 202 47 Z"
        fill="#0B0B0D"
        stroke="#2C2C33"
        strokeWidth="1"
      />
      <line x1="128" y1="25" x2="128" y2="46" stroke="#1A1A1F" strokeWidth="3.5" />
      <path d="M218 55 L234 58 L232 63 L216 60 Z" fill="#FFD400" />
      <g transform="translate(66, 76)">
        <circle r="15.5" fill="#080808" stroke="#252525" strokeWidth="2" />
        <circle r="9.5" fill="#141418" stroke={accent} strokeWidth="1.2" />
        <circle r="2.8" fill={accent} />
      </g>
      <g transform="translate(193, 76)">
        <circle r="15.5" fill="#080808" stroke="#252525" strokeWidth="2" />
        <circle r="9.5" fill="#141418" stroke={accent} strokeWidth="1.2" />
        <circle r="2.8" fill={accent} />
      </g>
    </svg>
  );
}
