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
 * Photorealistic studio flagship photograph with seamless dark edge blending
 */
export function HeroSupercar({ className = '' }) {
  return (
    <div className={`relative w-full select-none ${className}`}>
      {/* Subtle overhead yellow studio rim aura */}
      <div
        className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-3/4 h-40 blur-3xl opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,212,0,0.32) 0%, transparent 72%)',
        }}
      />

      <img
        src="/images/hero-car.jpg"
        alt="Space Walk matte black performance sedan"
        className="w-full h-auto object-cover rounded-2xl contrast-[1.08] brightness-[1.04] saturate-[1.06] drop-shadow-[0_24px_48px_rgba(0,0,0,0.9)] relative z-10"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 88% 82% at 52% 52%, black 55%, transparent 98%)',
          maskImage:
            'radial-gradient(ellipse 88% 82% at 52% 52%, black 55%, transparent 98%)',
        }}
      />
    </div>
  );
}

/**
 * Photorealistic yellow sports car profile for GSAP preloader
 */
export function LoaderSupercar({ className = '' }) {
  return (
    <div className="relative w-full overflow-hidden">
      <img
        src="/images/loader-car.jpg"
        alt="Space Walk yellow sports car"
        className={`w-full h-auto object-contain contrast-[1.06] brightness-[1.04] ${className}`}
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 84% at 50% 52%, black 60%, transparent 98%)',
          maskImage:
            'radial-gradient(ellipse 92% 84% at 50% 52%, black 60%, transparent 98%)',
        }}
      />
    </div>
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
