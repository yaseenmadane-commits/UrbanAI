interface MotifProps {
  className?: string;
}

/**
 * Trailing pothos / botanical vine motif placed at the bottom of the deep forest sidebar.
 */
export function SidebarVineMotif({ className = 'w-full h-28' }: MotifProps) {
  return (
    <svg
      viewBox="0 0 240 120"
      fill="none"
      className={className}
      aria-hidden="true"
      preserveAspectRatio="xMidYMax slice"
    >
      {/* Curved main stems */}
      <path
        d="M-10 118 C32 90, 52 58, 92 42 C132 26, 168 48, 224 14"
        stroke="rgba(190, 242, 100, 0.28)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M120 128 C144 96, 174 78, 248 56"
        stroke="rgba(167, 243, 208, 0.22)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Left monstera-inspired broad leaf */}
      <path
        d="M28 96 C6 82, 6 48, 30 38 C52 46, 56 76, 28 96 Z"
        fill="rgba(34, 139, 77, 0.36)"
      />
      <path
        d="M28 94 L30 44 M29 74 L17 65 M29 63 L41 56"
        stroke="rgba(190, 242, 100, 0.26)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Center heart-shaped pothos leaves */}
      <path
        d="M78 49 C64 40, 66 20, 82 18 C96 24, 96 42, 78 49 Z"
        fill="rgba(110, 231, 183, 0.22)"
      />
      <path
        d="M116 40 C106 24, 118 8, 134 12 C142 26, 134 40, 116 40 Z"
        fill="rgba(190, 242, 100, 0.2)"
      />
      <path
        d="M162 42 C152 24, 166 10, 182 14 C190 28, 180 42, 162 42 Z"
        fill="rgba(34, 139, 77, 0.4)"
      />

      {/* Right bottom broad fern cluster */}
      <path
        d="M198 104 C178 96, 170 72, 186 58 C206 62, 214 84, 198 104 Z"
        fill="rgba(167, 243, 208, 0.16)"
      />
      <path
        d="M214 96 C206 78, 218 60, 238 62 C244 80, 232 96, 214 96 Z"
        fill="rgba(190, 242, 100, 0.18)"
      />

      {/* Subtle sprout buds */}
      <circle cx="98" cy="40" r="2.2" fill="rgba(217, 249, 157, 0.45)" />
      <circle cx="146" cy="34" r="2" fill="rgba(167, 243, 208, 0.45)" />
      <circle cx="206" cy="24" r="2.5" fill="rgba(217, 249, 157, 0.4)" />
    </svg>
  );
}

/**
 * Corner botanical leaf accent for high-emphasis hero & Green Score cards.
 */
export function LeafCornerAccent({ className = 'w-28 h-28' }: MotifProps) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <path
        d="M118 2 C80 12, 48 36, 26 78 C58 76, 94 58, 118 2 Z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M118 2 C92 38, 66 56, 26 78"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.3"
      />
      <path
        d="M122 54 C96 52, 74 62, 58 88 C82 94, 108 82, 122 54 Z"
        fill="currentColor"
        opacity="0.14"
      />
      <path
        d="M72 2 C54 14, 44 28, 42 46 C58 40, 68 24, 72 2 Z"
        fill="currentColor"
        opacity="0.12"
      />
    </svg>
  );
}

/**
 * Minimal horizontal stem divider with centered twin leaves.
 */
export function BotanicalDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 my-1" aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--plant-border)] to-[var(--plant-border)]" />
      <div className="flex items-center gap-1.5 text-[var(--plant-primary)]">
        <svg viewBox="0 0 28 14" className="w-7 h-3.5" fill="none">
          <path
            d="M14 12 C12 6, 6 2, 2 3 C3 8, 8 12, 14 12 Z"
            fill="currentColor"
            opacity="0.45"
          />
          <path
            d="M14 12 C16 6, 22 2, 26 3 C25 8, 20 12, 14 12 Z"
            fill="currentColor"
            opacity="0.7"
          />
        </svg>
        {label && (
          <span className="text-[11px] font-medium text-[var(--plant-muted)] whitespace-nowrap">
            {label}
          </span>
        )}
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[var(--plant-border)] to-[var(--plant-border)]" />
    </div>
  );
}
