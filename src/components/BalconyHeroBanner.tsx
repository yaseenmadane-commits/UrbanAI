interface BalconyHeroBannerProps {
  className?: string;
}

export function BalconyHeroIllustration({ className = 'w-full h-full' }: BalconyHeroBannerProps) {
  return (
    <svg viewBox="0 0 640 220" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E4F5E9" />
          <stop offset="50%" stopColor="#D8F0E0" />
          <stop offset="100%" stopColor="#C8E6CE" />
        </linearGradient>
        <radialGradient id="sunGlow" cx="84%" cy="18%" r="48%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#D9F99D" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#D9F99D" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="220" fill="url(#skyGrad)" />
      <rect width="640" height="220" fill="url(#sunGlow)" />

      {/* Soft city skyline silhouette */}
      <g fill="#A8C7B2" opacity="0.5">
        <rect x="40" y="68" width="38" height="100" rx="3" />
        <rect x="86" y="48" width="44" height="120" rx="3" />
        <rect x="140" y="80" width="32" height="88" rx="3" />
        <rect x="438" y="54" width="46" height="114" rx="3" />
        <rect x="494" y="72" width="36" height="96" rx="3" />
        <rect x="540" y="42" width="48" height="126" rx="3" />
      </g>

      {/* Distant lush tree canopy */}
      <circle cx="210" cy="138" r="46" fill="#82BC8F" opacity="0.6" />
      <circle cx="275" cy="128" r="54" fill="#63A876" opacity="0.68" />
      <circle cx="348" cy="134" r="46" fill="#82BC8F" opacity="0.6" />
      <circle cx="412" cy="140" r="40" fill="#63A876" opacity="0.62" />

      {/* Balcony warm tiled floor & dark forest railing */}
      <rect x="0" y="166" width="640" height="54" fill="#C48A5A" opacity="0.32" />
      <rect x="0" y="162" width="640" height="6" fill="#183D26" />
      <line x1="0" y1="126" x2="640" y2="126" stroke="#183D26" strokeWidth="4" />
      {[30, 95, 160, 225, 290, 355, 420, 485, 550, 610].map((x) => (
        <line key={x} x1={x} y1="126" x2={x} y2="164" stroke="#183D26" strokeWidth="3" />
      ))}

      {/* Hanging trailing pothos vines from upper right pergola */}
      <g fill="none" stroke="#1D6A3B" strokeWidth="2" opacity="0.72">
        <path d="M518 -6 C512 22, 524 44, 514 78" />
        <path d="M558 -6 C564 26, 550 56, 562 92" />
        <path d="M598 -6 C590 18, 602 36, 594 64" />
      </g>
      <g fill="#2E9358" opacity="0.88">
        <ellipse cx="510" cy="18" rx="8" ry="5" transform="rotate(-25 510 18)" />
        <ellipse cx="523" cy="34" rx="8" ry="5" transform="rotate(28 523 34)" />
        <ellipse cx="511" cy="54" rx="7.5" ry="4.8" transform="rotate(-20 511 54)" />
        <ellipse cx="554" cy="24" rx="8" ry="5" transform="rotate(-25 554 24)" />
        <ellipse cx="566" cy="46" rx="8" ry="5" transform="rotate(20 566 46)" />
        <ellipse cx="555" cy="70" rx="7" ry="4.5" transform="rotate(-30 555 70)" />
        <ellipse cx="592" cy="16" rx="7.5" ry="4.5" transform="rotate(-22 592 16)" />
        <ellipse cx="603" cy="36" rx="7.5" ry="4.5" transform="rotate(26 603 36)" />
      </g>
      <g fill="#65A30D" opacity="0.75">
        <ellipse cx="516" cy="72" rx="6" ry="3.8" transform="rotate(15 516 72)" />
        <ellipse cx="564" cy="88" rx="6" ry="3.8" transform="rotate(22 564 88)" />
        <ellipse cx="595" cy="56" rx="6" ry="3.8" transform="rotate(-18 595 56)" />
      </g>

      {/* Terracotta & ceramic pots along balcony */}
      {/* Pot 1: Tall foliage */}
      <path d="M52 198 L58 164 H88 L94 198 Z" fill="#C46D45" />
      <rect x="49" y="160" width="48" height="6" rx="2" fill="#AD5B37" />
      <ellipse cx="73" cy="146" rx="22" ry="26" fill="#1E7141" />
      <ellipse cx="61" cy="138" rx="13" ry="19" fill="#2E9358" />

      {/* Pot 2: Pink flowering periwinkle */}
      <path d="M126 198 L131 170 H159 L164 198 Z" fill="#B8623D" />
      <circle cx="145" cy="156" r="19" fill="#237A48" />
      <circle cx="137" cy="146" r="5" fill="#EC4899" />
      <circle cx="151" cy="149" r="5" fill="#F472B6" />
      <circle cx="145" cy="158" r="4.5" fill="#EC4899" />

      {/* Pot 3: Railing planter */}
      <rect x="210" y="116" width="86" height="22" rx="4" fill="#A85735" />
      <circle cx="228" cy="112" r="13" fill="#2E9358" />
      <circle cx="252" cy="107" r="16" fill="#1E7141" />
      <circle cx="277" cy="112" r="13" fill="#38A86C" />
      <circle cx="252" cy="102" r="4.2" fill="#F59E0B" />
      <circle cx="232" cy="106" r="3.6" fill="#FBBF24" />

      {/* Pot 4: Lush Tulsi */}
      <path d="M350 200 L357 166 H393 L400 200 Z" fill="#C46D45" />
      <rect x="346" y="162" width="58" height="6" rx="2" fill="#AD5B37" />
      <circle cx="375" cy="144" r="24" fill="#176437" />
      <circle cx="362" cy="136" r="13" fill="#38A86C" />
      <circle cx="387" cy="138" r="12" fill="#2D8A56" />
      <circle cx="375" cy="126" r="9" fill="#4ADE80" opacity="0.45" />

      {/* Pot 5: Railing planter right */}
      <rect x="456" y="116" width="90" height="22" rx="4" fill="#A85735" />
      <circle cx="474" cy="112" r="13" fill="#2D8A56" />
      <circle cx="501" cy="107" r="16" fill="#38A86C" />
      <circle cx="527" cy="112" r="13" fill="#1E7141" />
      <circle cx="481" cy="106" r="4" fill="#EC4899" />
      <circle cx="521" cy="106" r="4" fill="#F472B6" />

      {/* Pot 6: Tall corner snake/aloe plant */}
      <path d="M560 200 L566 162 H600 L606 200 Z" fill="#8C4A30" />
      <path d="M583 162 L564 110 L578 162 Z" fill="#2D8A56" />
      <path d="M583 162 L602 110 L588 162 Z" fill="#1E6B40" />
      <path d="M583 162 L583 96 L591 162 Z" fill="#40A86F" />
    </svg>
  );
}
