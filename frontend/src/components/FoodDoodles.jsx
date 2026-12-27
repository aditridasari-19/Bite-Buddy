import React from 'react';

// Cute black-outlined + bright orange + lime SVG doodles matching BiteBuddy's playful theme.
// Lightweight inline SVGs so they load instantly and animate smoothly on mobile.

export function BiteLogoMark({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="#C9EC4A" stroke="#111111" strokeWidth="3" />
      <path d="M16 14v9a4 4 0 0 0 8 0v-9" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 14v20" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 14v20M31 14c3.5 0 4 5 0 8" stroke="#111111" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CategoryDoodle({ name, size = 46 }) {
  const key = (name || '').toLowerCase();

  if (key.includes('breakfast')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M18 28c0-9 6-16 14-16s14 7 14 16c0 11-5 24-14 24S18 39 18 28Z" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
        <circle cx="32" cy="34" r="9" fill="#FF6B1A" stroke="#111111" strokeWidth="3" />
        <circle cx="29" cy="31" r="2.2" fill="#FFFFFF" />
      </svg>
    );
  }

  if (key.includes('lunch')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M10 30h44c0 13-9.5 22-22 22S10 43 10 30Z" fill="#FF6B1A" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M14 30c2-7 9-11 18-11s16 4 18 11" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
        <path d="M24 14l4 10M36 12l2 12" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
        <circle cx="26" cy="26" r="2.5" fill="#C9EC4A" />
        <circle cx="38" cy="25" r="2.5" fill="#C9EC4A" />
      </svg>
    );
  }

  if (key.includes('dinner')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M12 31h40l-4 19H16l-4-19Z" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M18 31c0-6 6-9 14-9s14 3 14 9" fill="#FF6B1A" stroke="#111111" strokeWidth="3.5" />
        <path d="M23 14c0 3 2 4 2 6M32 12c0 3 2 4 2 6M41 14c0 3 2 4 2 6" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes('snack')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="8" y="24" width="48" height="18" rx="9" transform="rotate(-14 8 24)" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
        <path d="M14 33c10-3 22-6 36-9" stroke="#FF6B1A" strokeWidth="7" strokeLinecap="round" />
        <path d="M16 32c3 2 6-3 9-1s6-3 9-1 6-3 9-1" stroke="#C9EC4A" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes('beverage')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path d="M19 22h26l-3 30H22l-3-30Z" fill="#FF6B1A" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="16" y="17" width="32" height="6" rx="3" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
        <path d="M35 17l5-9" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M25 32h14" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Midnight Meals / Default Pizza doodle
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M32 10L53 48H11L32 10Z" fill="#FF6B1A" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M11 48c7 5 35 5 42 0" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="32" cy="30" r="3.5" fill="#111111" />
      <circle cx="25" cy="40" r="3" fill="#C9EC4A" stroke="#111111" strokeWidth="2" />
      <circle cx="38" cy="39" r="3" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
    </svg>
  );
}

// Playful floating combo inspired by the reference right-hand screen
export function LoadingFoodIllustration({ size = 180 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 220 200" fill="none" aria-hidden="true" className="doodle-stage">
      {/* Ground shadow */}
      <ellipse cx="110" cy="176" rx="68" ry="14" fill="#E6DFD1" className="doodle-shadow" />

      {/* Pizza slice */}
      <g className="float-slow">
        <path d="M126 62L182 110L116 148L126 62Z" fill="#FF6B1A" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />
        <path d="M126 62c18 2 44 26 56 48" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
        <path d="M126 62c18 2 44 26 56 48" stroke="#111111" strokeWidth="5" strokeLinecap="round" />
        <circle cx="141" cy="100" r="6" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
        <circle cx="129" cy="126" r="5" fill="#C9EC4A" stroke="#111111" strokeWidth="3" />
        <circle cx="156" cy="116" r="4.5" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
      </g>

      {/* Cute hotdog */}
      <g className="float-medium">
        <rect x="34" y="68" width="84" height="36" rx="18" transform="rotate(-12 34 68)" fill="#FFFFFF" stroke="#111111" strokeWidth="5" />
        <path d="M40 82c22-5 48-11 72-15" stroke="#FF6B1A" strokeWidth="14" strokeLinecap="round" />
        <path d="M45 81c6 4 10-5 16-2s10-5 16-2 10-5 16-2 10-5 14-2" stroke="#C9EC4A" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* Happy boiled egg */}
      <g className="float-fast">
        <ellipse cx="92" cy="128" rx="28" ry="34" transform="rotate(-14 92 128)" fill="#FFFFFF" stroke="#111111" strokeWidth="5" />
        <circle cx="96" cy="134" r="14" fill="#FF6B1A" stroke="#111111" strokeWidth="4" />
        <circle cx="84" cy="114" r="2.6" fill="#111111" />
        <circle cx="98" cy="111" r="2.6" fill="#111111" />
        <path d="M89 116c2 2 5 1 6-1" stroke="#111111" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Sparkles */}
      <circle cx="164" cy="48" r="6" fill="#C9EC4A" stroke="#111111" strokeWidth="3" className="float-fast" />
      <circle cx="48" cy="128" r="5" fill="#FF6B1A" stroke="#111111" strokeWidth="3" className="float-slow" />
      <path d="M104 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" fill="#C9EC4A" stroke="#111111" strokeWidth="2.5" className="float-medium" />
    </svg>
  );
}

// Cute confused pizza slice for 404 page
export function LostBiteIllustration({ size = 190 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 220 200" fill="none" aria-hidden="true" className="doodle-stage">
      <ellipse cx="110" cy="176" rx="64" ry="13" fill="#E6DFD1" className="doodle-shadow" />

      <g className="float-slow">
        {/* Question mark bubble */}
        <circle cx="164" cy="52" r="20" fill="#C9EC4A" stroke="#111111" strokeWidth="4.5" />
        <text x="164" y="61" textAnchor="middle" fill="#111111" fontSize="26" fontWeight="800" fontFamily="Fredoka, sans-serif">?</text>

        {/* Pizza slice body */}
        <path d="M110 42L168 148H52L110 42Z" fill="#FF6B1A" stroke="#111111" strokeWidth="5.5" strokeLinejoin="round" />
        {/* Crust */}
        <path d="M46 146c22 14 106 14 128 0c4-10-4-16-12-12c-20 8-84 8-104 0c-8-4-16 2-12 12Z" fill="#FFFFFF" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />

        {/* Cute confused eyes */}
        <circle cx="96" cy="106" r="8" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
        <circle cx="94" cy="106" r="3.5" fill="#111111" />
        <circle cx="124" cy="106" r="8" fill="#FFFFFF" stroke="#111111" strokeWidth="3.5" />
        <circle cx="127" cy="104" r="3.5" fill="#111111" />

        {/* Wobbly mouth */}
        <path d="M100 124c4-4 8 4 12 0s8 4 10 0" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />

        {/* Toppings */}
        <circle cx="110" cy="78" r="5" fill="#C9EC4A" stroke="#111111" strokeWidth="3" />
        <circle cx="79" cy="126" r="5" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
        <circle cx="141" cy="126" r="5" fill="#C9EC4A" stroke="#111111" strokeWidth="3" />
      </g>
    </svg>
  );
}

// Cute noodle bowl for server/network error states
export function NetworkErrorIllustration({ size = 140 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 180 150" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="130" rx="54" ry="11" fill="#E6DFD1" />
      <g className="float-slow">
        <path d="M36 68h108c0 34-22 54-54 54S36 102 36 68Z" fill="#FF6B1A" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />
        <path d="M44 68c4-18 22-28 46-28s42 10 46 28" fill="#FFFFFF" stroke="#111111" strokeWidth="5" />
        {/* Oops X eyes */}
        <path d="M68 86l10 10M78 86l-10 10" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
        <path d="M102 86l10 10M112 86l-10 10" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
        <path d="M80 108c5-5 15-5 20 0" stroke="#111111" strokeWidth="4" strokeLinecap="round" />
        <circle cx="136" cy="34" r="9" fill="#C9EC4A" stroke="#111111" strokeWidth="3.5" />
      </g>
    </svg>
  );
}
