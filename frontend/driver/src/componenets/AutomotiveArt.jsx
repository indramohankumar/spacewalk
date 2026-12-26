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
            Driver Partner
          </span>
        )}
      </div>
    </div>
  );
}

export function HeroSupercar({ className = '' }) {
  return (
    <div className={`relative w-full select-none overflow-hidden rounded-2xl ${className}`}>
      <div
        className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-4/5 h-44 blur-3xl opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,212,0,0.32) 0%, transparent 72%)',
        }}
      />
      <img
        src="/images/hero-car.jpg"
        alt="Space Walk matte black performance sedan"
        className="w-full h-auto object-cover contrast-[1.07] brightness-[1.04] saturate-[1.05]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, #080808 0%, transparent 16%, transparent 86%, #080808 100%), linear-gradient(to bottom, #080808 0%, transparent 14%, transparent 80%, #080808 100%)',
        }}
      />
    </div>
  );
}
