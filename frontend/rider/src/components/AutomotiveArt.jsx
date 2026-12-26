import React from 'react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const sizes = {
    sm: { icon: 'w-8 h-8', text: 'text-[17px]', sub: 'text-[10px]' },
    md: { icon: 'w-9 h-9', text: 'text-xl', sub: 'text-[11px]' },
    lg: { icon: 'w-12 h-12', text: 'text-2xl', sub: 'text-xs' },
  }[size] || { icon: 'w-9 h-9', text: 'text-xl', sub: 'text-[11px]' };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/favicon.svg"
        alt="Space Walk"
        className={`${sizes.icon} rounded-lg shrink-0 object-contain`}
      />
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-tight text-white ${sizes.text}`}>
          Space <span className="text-[#FFD400]">Walk</span>
        </span>
        {showTagline && (
          <span className={`${sizes.sub} text-[#929292] mt-0.5`}>
            Urban Mobility
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Original black-and-gold studio-lit flagship coupe illustration for Hero Section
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
 * Sleek sports car with concentric spinning black circular tires & fixed gold brake calipers
 */
export function LoaderSupercar({ className = '' }) {
  return (
    <svg
      viewBox="0 0 600 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto ${className}`}
    >
      <defs>
        <linearGradient id="loaderGoldBody" x1="55" y1="65" x2="520" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B88E00" />
          <stop offset="35%" stopColor="#FFD400" />
          <stop offset="72%" stopColor="#FFE566" />
          <stop offset="100%" stopColor="#C99B00" />
        </linearGradient>
        <linearGradient id="loaderCarbon" x1="70" y1="130" x2="520" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#16161A" />
          <stop offset="50%" stopColor="#26262C" />
          <stop offset="100%" stopColor="#111114" />
        </linearGradient>
        <linearGradient id="loaderBeam" x1="488" y1="115" x2="600" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD400" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FFD400" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="loaderStreak" x1="0" y1="110" x2="170" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFD400" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFD400" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Motion Speed Trails */}
      <rect x="0" y="95" width="135" height="2" rx="1" fill="url(#loaderStreak)" />
      <rect x="14" y="114" width="105" height="1.5" rx="0.75" fill="url(#loaderStreak)" />
      <rect x="4" y="142" width="175" height="2" rx="1" fill="url(#loaderStreak)" />

      {/* Ground Contact Shadow */}
      <ellipse cx="305" cy="171" rx="225" ry="11" fill="#000000" opacity="0.92" />

      {/* Forward Headlight Beam */}
      <polygon points="498,108 600,88 600,144 494,124" fill="url(#loaderBeam)" />

      {/* Aerodynamic Yellow & Carbon Body */}
      <path
        d="M64 136
           L58 112
           C62 98, 86 92, 128 88
           C176 56, 232 42, 300 42
           C358 42, 408 60, 448 88
           L506 100
           C526 105, 534 118, 528 136
           L482 142
           C476 104, 414 104, 408 144
           L192 144
           C186 104, 124 104, 118 142
           L68 139 Z"
        fill="url(#loaderGoldBody)"
      />

      {/* Carbon Side Intake & Aero Splitter */}
      <path d="M238 114 C285 106, 338 108, 376 116 L360 132 L245 130 Z" fill="#111114" opacity="0.9" />
      <path d="M62 138 L120 142 L408 144 L526 136 L520 148 L408 152 L118 151 L58 144 Z" fill="url(#loaderCarbon)" />

      {/* Tinted Canopy Glass */}
      <path
        d="M156 88 C196 58, 244 48, 300 48 C354 48, 394 63, 428 88 Z"
        fill="#0D0D10"
        stroke="#27272D"
        strokeWidth="1.2"
      />
      <line x1="288" y1="48" x2="296" y2="88" stroke="#18181D" strokeWidth="4.5" />

      {/* Headlight & Taillight Blades */}
      <path d="M488 103 L520 109 L513 116 L484 110 Z" fill="#FFFFFF" />
      <rect x="61" y="104" width="18" height="5" rx="2.5" fill="#FF3B30" />

      {/* Rear Black Circular Tire Assembly */}
      <g transform="translate(155, 138)">
        {/* Fixed Gold Brake Caliper */}
        <path d="M12 -20 A22 22 0 0 1 22 6 L15 8 A15 15 0 0 0 7 -12 Z" fill="#FFD400" />
        {/* Concentric Rotating Black Tire + Spokes */}
        <g className="loader-wheel">
          {/* Outer Black Circular Rubber Tire */}
          <circle r="34" fill="#08080A" stroke="#1E1E24" strokeWidth="2.5" />
          {/* Subtle Tire Sidewall Ring */}
          <circle r="29" fill="none" stroke="#18181D" strokeWidth="2" strokeDasharray="8 6" />
          {/* Alloy Rim */}
          <circle r="22" fill="#111115" stroke="#32323A" strokeWidth="1.5" />
          <g stroke="#9CA3AF" strokeWidth="2.2" strokeLinecap="round">
            <line x1="-19" y1="0" x2="19" y2="0" />
            <line x1="0" y1="-19" x2="0" y2="19" />
            <line x1="-13.5" y1="-13.5" x2="13.5" y2="13.5" />
            <line x1="13.5" y1="-13.5" x2="-13.5" y2="13.5" />
          </g>
          <circle r="6.5" fill="#09090B" stroke="#FFD400" strokeWidth="1.8" />
          <circle r="2.2" fill="#FFD400" />
        </g>
      </g>

      {/* Front Black Circular Tire Assembly */}
      <g transform="translate(445, 138)">
        {/* Fixed Gold Brake Caliper */}
        <path d="M-22 -6 A22 22 0 0 1 -6 -22 L-3 -14 A15 15 0 0 0 -14 -3 Z" fill="#FFD400" />
        {/* Concentric Rotating Black Tire + Spokes */}
        <g className="loader-wheel">
          {/* Outer Black Circular Rubber Tire */}
          <circle r="34" fill="#08080A" stroke="#1E1E24" strokeWidth="2.5" />
          {/* Subtle Tire Sidewall Ring */}
          <circle r="29" fill="none" stroke="#18181D" strokeWidth="2" strokeDasharray="8 6" />
          {/* Alloy Rim */}
          <circle r="22" fill="#111115" stroke="#32323A" strokeWidth="1.5" />
          <g stroke="#9CA3AF" strokeWidth="2.2" strokeLinecap="round">
            <line x1="-19" y1="0" x2="19" y2="0" />
            <line x1="0" y1="-19" x2="0" y2="19" />
            <line x1="-13.5" y1="-13.5" x2="13.5" y2="13.5" />
            <line x1="13.5" y1="-13.5" x2="-13.5" y2="13.5" />
          </g>
          <circle r="6.5" fill="#09090B" stroke="#FFD400" strokeWidth="1.8" />
          <circle r="2.2" fill="#FFD400" />
        </g>
      </g>
    </svg>
  );
}

const VEHICLE_IMAGE_MAP = {
  UberGo: '/images/vehicle-economy.jpg',
  Sedan: '/images/vehicle-sedan.jpg',
  SUV: '/images/vehicle-suv.jpg',
};

/**
 * Enhanced studio side-profile car photography for Vehicle Selection & Fleet cards
 */
export function VehicleIllustration({ type = 'UberGo', className = '' }) {
  const src = VEHICLE_IMAGE_MAP[type] || VEHICLE_IMAGE_MAP.UberGo;

  return (
    <div className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}>
      <img
        src={src}
        alt={`${type} vehicle`}
        loading="lazy"
        className="w-full h-full object-contain contrast-[1.06] brightness-[1.05]"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 94% 86% at 50% 52%, black 65%, transparent 99%)',
          maskImage:
            'radial-gradient(ellipse 94% 86% at 50% 52%, black 65%, transparent 99%)',
        }}
      />
    </div>
  );
}
