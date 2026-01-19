/**
 * Original monogram: an "A" drawn as a skill-tree / circuit node graph.
 * Two apex nodes + a crossbar edge — recolors with the active mode palette.
 */
export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Aman Akhter"
    >
      <defs>
        <linearGradient id="amk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--glow)" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="url(#amk)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 38 L24 9 L38 38" />
        <path d="M16 28 H32" />
      </g>
      <g fill="var(--accent)">
        <circle cx="24" cy="9" r="3.4" />
        <circle cx="10" cy="38" r="2.6" />
        <circle cx="38" cy="38" r="2.6" />
        <circle cx="16" cy="28" r="2" opacity="0.8" />
        <circle cx="32" cy="28" r="2" opacity="0.8" />
      </g>
    </svg>
  );
}
