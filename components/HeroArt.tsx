// The home page picture: a sunny hillside with a small shop and rising bars. Drawn in SVG (nothing to download).
export default function HeroArt() {
  return (
    <svg viewBox="0 0 360 150" className="block h-auto w-full" aria-hidden="true">
      <rect width="360" height="150" fill="#0f5132" />
      <circle cx="292" cy="44" r="26" fill="var(--gold)" />
      <circle cx="292" cy="44" r="38" fill="var(--gold)" opacity="0.18" />
      <path d="M0 118 C 60 88, 120 96, 180 110 S 300 92, 360 104 V150 H0Z" fill="#1f7a4d" />
      <path d="M0 132 C 80 116, 170 128, 240 124 S 330 118, 360 126 V150 H0Z" fill="#2c9460" />
      {/* rising bars */}
      <rect x="40" y="96" width="14" height="26" rx="3" fill="var(--gold)" />
      <rect x="60" y="82" width="14" height="40" rx="3" fill="var(--gold)" />
      <rect x="80" y="64" width="14" height="58" rx="3" fill="var(--gold)" />
      <path d="M36 88 L62 74 L84 56 L100 46" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M92 44 L101 45 L99 54" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* small shop */}
      <rect x="170" y="78" width="66" height="44" rx="3" fill="#fbf6ec" />
      <path d="M164 80 L172 62 H234 L242 80Z" fill="var(--coral)" />
      <path d="M172 80 a8 6 0 0 0 16 0 a8 6 0 0 0 16 0 a8 6 0 0 0 16 0 a8 6 0 0 0 16 0" fill="#fbf6ec" opacity="0.9" />
      <rect x="196" y="96" width="16" height="26" rx="2" fill="#0f5132" />
      <rect x="178" y="92" width="12" height="10" rx="2" fill="var(--gold)" />
      <rect x="218" y="92" width="12" height="10" rx="2" fill="var(--gold)" />
    </svg>
  );
}
