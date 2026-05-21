"use client";

/**
 * BNMIT SmartPark Logo
 *
 * A custom monogram combining:
 *  - A stylized "P" (Parking) with an open inner negative space
 *    suggesting a parking spot
 *  - A subtle horizontal line cutting through, hinting at a road
 *  - Geometric, editorial, premium feel
 *
 * Variants:
 *   <Logo />              → default 40px, ink color
 *   <Logo size={48} />    → custom size
 *   <Logo variant="dark" /> → for dark backgrounds
 *   <Logo showWord />      → with "SmartPark" wordmark
 */
export default function Logo({
  size = 40,
  variant = "default", // "default" | "dark" | "accent"
  showWord = false,
  className = "",
}) {
  const colors = {
    default: { mark: "#0A1628", accent: "#C8553D" },
    dark:    { mark: "#FAF8F4", accent: "#D4B074" },
    accent:  { mark: "#C8553D", accent: "#B8935A" },
  };
  const c = colors[variant] || colors.default;

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer rounded square */}
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="14"
          fill={c.mark}
        />
        {/* Inner "P" shape — geometric */}
        <path
          d="M20 16 L20 48 L26 48 L26 38 L34 38 C40.6274 38 46 32.6274 46 26 C46 19.3726 40.6274 14 34 14 L20 14 L20 16 Z M26 20 L34 20 C37.3137 20 40 22.6863 40 26 C40 29.3137 37.3137 32 34 32 L26 32 L26 20 Z"
          fill="white"
        />
        {/* Accent dot — represents a parking marker */}
        <circle cx="46" cy="46" r="4" fill={c.accent} />
        {/* Subtle road line */}
        <rect
          x="10"
          y="52"
          width="44"
          height="1"
          fill={c.accent}
          opacity="0.4"
        />
      </svg>

      {showWord && (
        <div className="flex flex-col leading-none">
          <span
            className="font-display text-lg tracking-tight"
            style={{ color: c.mark, fontWeight: 400 }}
          >
            SmartPark
          </span>
          <span
            className="text-[9px] tracking-[0.2em] uppercase mt-0.5"
            style={{ color: c.accent, fontWeight: 700 }}
          >
            BNMIT
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Compact icon-only variant for tight headers
 */
export function LogoIcon({ size = 32, variant = "default" }) {
  return <Logo size={size} variant={variant} />;
}

/**
 * Animated splash variant — used in IntroSplash
 */
export function LogoSplash({ size = 120 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer square — drawn with stroke first, then filled */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#FAF8F4"
        className="splash-mark-shape"
      />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        stroke="#FAF8F4"
        strokeWidth="1.5"
        fill="none"
        className="splash-mark-stroke"
      />
      {/* "P" */}
      <path
        d="M20 16 L20 48 L26 48 L26 38 L34 38 C40.6274 38 46 32.6274 46 26 C46 19.3726 40.6274 14 34 14 L20 14 L20 16 Z M26 20 L34 20 C37.3137 20 40 22.6863 40 26 C40 29.3137 37.3137 32 34 32 L26 32 L26 20 Z"
        fill="#0A1628"
        className="splash-mark-shape"
      />
      <circle cx="46" cy="46" r="4" fill="#C8553D" className="splash-mark-shape" />
    </svg>
  );
}
