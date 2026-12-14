import React from 'react';

export function CompassIllustration() {
  return (
    <svg viewBox="0 0 96 80" className="h-20 w-24" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="70" rx="28" ry="6" fill="#EDE9FE" />
      <circle cx="48" cy="38" r="24" fill="url(#compGrad)" />
      <circle cx="48" cy="38" r="18" fill="#F5F3FF" />
      <circle cx="48" cy="38" r="15" stroke="#DDD6FE" strokeWidth="1.5" />
      <path d="M55 31L50 42L41 45L46 34L55 31Z" fill="url(#needleGrad)" />
      <circle cx="48" cy="38" r="2.5" fill="#4C1D95" />
      <rect x="44" y="9" width="8" height="5" rx="2" fill="#6D28D9" />
      <defs>
        <linearGradient id="compGrad" x1="24" y1="14" x2="72" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
        <linearGradient id="needleGrad" x1="41" y1="31" x2="55" y2="45" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#3B0764" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function LaptopIllustration() {
  return (
    <svg viewBox="0 0 96 80" className="h-20 w-24" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="70" rx="32" ry="6" fill="#EDE9FE" />
      <rect x="22" y="18" width="52" height="34" rx="5" fill="#EDE9FE" stroke="#C4B5FD" strokeWidth="1.5" />
      <rect x="26" y="22" width="44" height="26" rx="3" fill="url(#lapScreen)" />
      <path d="M40 31L34 35L40 39M56 31L62 35L56 39M50 29L46 41" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 54H82L76 63H20L14 54Z" fill="#DDD6FE" />
      <rect x="40" y="56" width="16" height="2.5" rx="1.25" fill="#8B5CF6" />
      <defs>
        <linearGradient id="lapScreen" x1="26" y1="22" x2="70" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4338CA" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function ResumeIllustration() {
  return (
    <svg viewBox="0 0 96 80" className="h-20 w-24" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="70" rx="28" ry="6" fill="#EDE9FE" />
      <rect x="25" y="12" width="42" height="52" rx="6" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.5" />
      <circle cx="37" cy="25" r="5" fill="#8B5CF6" />
      <rect x="46" y="21" width="15" height="3" rx="1.5" fill="#7C3AED" />
      <rect x="46" y="27" width="11" height="2.5" rx="1.25" fill="#C4B5FD" />
      <rect x="32" y="36" width="28" height="3" rx="1.5" fill="#DDD6FE" />
      <rect x="32" y="43" width="24" height="3" rx="1.5" fill="#DDD6FE" />
      <rect x="32" y="50" width="18" height="3" rx="1.5" fill="#DDD6FE" />
      <circle cx="65" cy="52" r="10" fill="url(#checkGrad)" />
      <path d="M60.5 52L63.5 55L69.5 49" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <defs>
        <linearGradient id="checkGrad" x1="55" y1="42" x2="75" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function RocketIllustration() {
  return (
    <svg viewBox="0 0 96 80" className="h-20 w-24" fill="none" aria-hidden="true">
      <ellipse cx="48" cy="70" rx="28" ry="6" fill="#EDE9FE" />
      <g transform="rotate(25 48 38)">
        <path d="M48 12C57 22 60 36 56 50H40C36 36 39 22 48 12Z" fill="url(#rockBody)" />
        <path d="M40 38L31 48L40 48V38Z" fill="#7C3AED" />
        <path d="M56 38L65 48L56 48V38Z" fill="#7C3AED" />
        <circle cx="48" cy="30" r="5" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2" />
        <path d="M44 50L48 61L52 50H44Z" fill="#A78BFA" />
      </g>
      <defs>
        <linearGradient id="rockBody" x1="40" y1="12" x2="58" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#5B21B6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function TrophyIllustration() {
  return (
    <svg viewBox="0 0 110 100" className="h-24 w-28 shrink-0" fill="none" aria-hidden="true">
      <ellipse cx="55" cy="90" rx="34" ry="7" fill="#DDD6FE" />
      <rect x="33" y="74" width="44" height="12" rx="4" fill="#5B21B6" />
      <rect x="49" y="56" width="12" height="18" fill="#D97706" />
      <path d="M32 20H78V38C78 51 67.5 60 55 60C42.5 60 32 51 32 38V20Z" fill="url(#trophyGold)" />
      <path d="M32 24H22C22 36 26 42 32 42" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <path d="M78 24H88C88 36 84 42 78 42" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <circle cx="24" cy="18" r="2.5" fill="#8B5CF6" />
      <circle cx="88" cy="16" r="2" fill="#A78BFA" />
      <rect x="84" y="48" width="5" height="5" rx="1" transform="rotate(20 84 48)" fill="#7C3AED" />
      <defs>
        <linearGradient id="trophyGold" x1="32" y1="20" x2="78" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FDE047" />
          <stop offset="0.55" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function InterviewChairIllustration() {
  return (
    <svg viewBox="0 0 140 160" className="h-44 w-36 shrink-0" fill="none" aria-hidden="true">
      {/* Floating Speech Star Bubble */}
      <rect x="64" y="10" width="44" height="32" rx="10" fill="url(#bubbleGrad)" />
      <path d="M74 42L68 50L82 42" fill="#7C3AED" />
      <path
        d="M86 19L88.3 23.8L93.5 24.5L89.7 28.2L90.6 33.4L86 30.9L81.4 33.4L82.3 28.2L78.5 24.5L83.7 23.8L86 19Z"
        fill="#F5F3FF"
      />

      {/* Chair Backrest */}
      <rect x="44" y="54" width="48" height="52" rx="12" fill="url(#chairBack)" />
      <rect x="52" y="62" width="32" height="36" rx="8" fill="#8B5CF6" fillOpacity="0.45" />

      {/* Armrests */}
      <path d="M36 86H46V106H36C33 106 31 104 31 101V91C31 88 33 86 36 86Z" fill="#6D28D9" />
      <path d="M90 86H100C103 86 105 88 105 91V101C105 104 103 106 100 106H90V86Z" fill="#6D28D9" />

      {/* Seat Cushion */}
      <rect x="36" y="102" width="64" height="14" rx="7" fill="url(#chairSeat)" />

      {/* Stem & Base */}
      <rect x="64" y="116" width="8" height="22" fill="#4C1D95" />
      <path d="M68 134L42 146M68 134L94 146M68 134V149" stroke="#5B21B6" strokeWidth="5" strokeLinecap="round" />
      <circle cx="42" cy="148" r="4" fill="#A78BFA" />
      <circle cx="94" cy="148" r="4" fill="#A78BFA" />
      <circle cx="68" cy="151" r="4" fill="#A78BFA" />

      <defs>
        <linearGradient id="bubbleGrad" x1="64" y1="10" x2="108" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id="chairBack" x1="44" y1="54" x2="92" y2="106" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id="chairSeat" x1="36" y1="102" x2="100" y2="116" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C4B5FD" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function CalendarEmptyIllustration() {
  return (
    <svg viewBox="0 0 120 96" className="mx-auto h-24 w-28" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="84" rx="38" ry="7" fill="#EDE9FE" />
      <rect x="26" y="18" width="56" height="54" rx="10" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.5" />
      <path d="M26 28C26 22.4772 30.4772 18 36 18H72C77.5228 18 82 22.4772 82 28V34H26V28Z" fill="url(#calHead)" />
      <rect x="38" y="12" width="5" height="10" rx="2.5" fill="#5B21B6" />
      <rect x="65" y="12" width="5" height="10" rx="2.5" fill="#5B21B6" />
      <rect x="35" y="42" width="9" height="7" rx="2" fill="#DDD6FE" />
      <rect x="49" y="42" width="9" height="7" rx="2" fill="#DDD6FE" />
      <rect x="63" y="42" width="9" height="7" rx="2" fill="#DDD6FE" />
      <rect x="35" y="54" width="9" height="7" rx="2" fill="#DDD6FE" />
      <rect x="49" y="54" width="9" height="7" rx="2" fill="#DDD6FE" />
      <circle cx="80" cy="58" r="15" fill="url(#clockGrad)" stroke="white" strokeWidth="2.5" />
      <circle cx="80" cy="58" r="10.5" fill="#F5F3FF" />
      <path d="M80 52V58L84.5 60.5" stroke="#5B21B6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 34L20 31M13 43H19M15 52L20 50" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" />
      <defs>
        <linearGradient id="calHead" x1="26" y1="18" x2="82" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#5B21B6" />
        </linearGradient>
        <linearGradient id="clockGrad" x1="65" y1="43" x2="95" y2="73" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function WalletEmptyIllustration() {
  return (
    <svg viewBox="0 0 120 96" className="mx-auto h-24 w-28" fill="none" aria-hidden="true">
      <ellipse cx="60" cy="84" rx="36" ry="7" fill="#EDE9FE" />
      <rect x="26" y="28" width="64" height="44" rx="10" fill="url(#walGrad)" />
      <path d="M32 22L78 16C82 15.5 85 18 85 22V28H30L32 22Z" fill="#C4B5FD" />
      <rect x="68" y="42" width="26" height="16" rx="5" fill="#4C1D95" />
      <circle cx="76" cy="50" r="3" fill="#EDE9FE" />
      <circle cx="20" cy="36" r="8" fill="#DDD6FE" />
      <path d="M20 32V40M17 34.5H23" stroke="#6D28D9" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M98 26L100 30L104 32L100 34L98 38L96 34L92 32L96 30L98 26Z" fill="#A78BFA" />
      <defs>
        <linearGradient id="walGrad" x1="26" y1="28" x2="90" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A78BFA" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
    </svg>
  );
}
