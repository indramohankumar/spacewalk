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
      <img
        src="/images/hero-car.jpg"
        alt="Space Walk matte black performance sedan"
        className="w-full h-auto object-cover rounded-2xl"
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
    <img
      src="/images/loader-car.jpg"
      alt="Space Walk yellow sports car"
      className={`w-full h-auto object-contain ${className}`}
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse 90% 80% at 50% 52%, black 56%, transparent 96%)',
        maskImage:
          'radial-gradient(ellipse 90% 80% at 50% 52%, black 56%, transparent 96%)',
      }}
    />
  );
}

const VEHICLE_IMAGE_MAP = {
  UberGo: '/images/vehicle-economy.jpg',
  Sedan: '/images/vehicle-sedan.jpg',
  SUV: '/images/vehicle-suv.jpg',
};

/**
 * Real studio side-profile car photography for Vehicle Selection & Fleet cards
 */
export function VehicleIllustration({ type = 'UberGo', className = '' }) {
  const src = VEHICLE_IMAGE_MAP[type] || VEHICLE_IMAGE_MAP.UberGo;

  return (
    <img
      src={src}
      alt={`${type} vehicle`}
      loading="lazy"
      className={`w-full h-full object-contain ${className}`}
      style={{
        WebkitMaskImage:
          'radial-gradient(ellipse 92% 84% at 50% 52%, black 60%, transparent 98%)',
        maskImage:
          'radial-gradient(ellipse 92% 84% at 50% 52%, black 60%, transparent 98%)',
      }}
    />
  );
}
