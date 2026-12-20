import type { PlantRecord } from '../types/urbanroot';

interface PlantIllustrationProps {
  illustrationKey: PlantRecord['illustrationKey'];
  className?: string;
}

export function PlantIllustration({ illustrationKey, className = 'w-full h-full' }: PlantIllustrationProps) {
  switch (illustrationKey) {
    case 'tulsi':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EFF6F0" />
          <path d="M54 104 L62 84 H98 L106 104 Z" fill="#C47451" />
          <rect x="50" y="79" width="60" height="7" rx="2" fill="#B56544" />
          <path d="M80 79 V32" stroke="#2D6A4F" strokeWidth="3" strokeLinecap="round" />
          <path d="M80 62 C64 56 54 46 58 38 C68 38 76 48 80 62 Z" fill="#2D8A56" />
          <path d="M80 62 C96 56 106 46 102 38 C92 38 84 48 80 62 Z" fill="#226F44" />
          <path d="M80 46 C66 41 60 32 64 25 C72 26 77 34 80 46 Z" fill="#40916C" />
          <path d="M80 46 C94 41 100 32 96 25 C88 26 83 34 80 46 Z" fill="#2D8A56" />
          <circle cx="80" cy="24" r="3.5" fill="#744253" />
          <circle cx="76" cy="18" r="2.5" fill="#8C5368" />
          <circle cx="84" cy="18" r="2.5" fill="#8C5368" />
          <circle cx="80" cy="13" r="2.5" fill="#A66B80" />
        </svg>
      );
    case 'periwinkle':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F9EFF4" />
          <path d="M58 106 L65 86 H95 L102 106 Z" fill="#B86B4B" />
          <path d="M80 86 V48 M80 72 L60 52 M80 68 L102 48" stroke="#2D6A4F" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="66" cy="64" rx="10" ry="5" transform="rotate(-25 66 64)" fill="#2D8A56" />
          <ellipse cx="94" cy="64" rx="10" ry="5" transform="rotate(25 94 64)" fill="#226F44" />
          {/* Flowers */}
          {[
            { cx: 80, cy: 36 },
            { cx: 56, cy: 48 },
            { cx: 104, cy: 46 },
          ].map((f, idx) => (
            <g key={idx} transform={`translate(${f.cx}, ${f.cy})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-9"
                  rx="5.5"
                  ry="8"
                  transform={`rotate(${deg})`}
                  fill="#D64C88"
                />
              ))}
              <circle cx="0" cy="0" r="3" fill="#FDE047" />
            </g>
          ))}
        </svg>
      );
    case 'mint':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EDF7F1" />
          <rect x="34" y="80" width="92" height="24" rx="4" fill="#9A5B40" />
          <rect x="30" y="76" width="100" height="6" rx="2" fill="#B26D4F" />
          {[50, 70, 90, 110].map((x, idx) => (
            <g key={x}>
              <path d={`M${x} 76 Q${x - 3} 54 ${x + (idx % 2 ? 4 : -4)} 36`} stroke="#1E6B43" strokeWidth="2.2" fill="none" />
              <ellipse cx={x - 7} cy="56" rx="8" ry="5" transform={`rotate(-25 ${x - 7} 56)`} fill="#2B935B" />
              <ellipse cx={x + 7} cy="48" rx="8" ry="5" transform={`rotate(25 ${x + 7} 48)`} fill="#38A86C" />
              <ellipse cx={x} cy="34" rx="6" ry="7" fill="#4BB87E" />
            </g>
          ))}
        </svg>
      );
    case 'curry_leaf':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EEF5EE" />
          <path d="M56 106 L62 82 H98 L104 106 Z" fill="#7D4E38" />
          <path d="M80 82 V28" stroke="#5C4033" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M80 56 L46 38 M80 46 L114 30" stroke="#2D6A4F" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <ellipse cx={72 - i * 8} cy={52 - i * 4} rx="6" ry="3.2" transform={`rotate(-30 ${72 - i * 8} ${52 - i * 4})`} fill="#1F7A4C" />
              <ellipse cx={88 + i * 8} cy={42 - i * 4} rx="6" ry="3.2" transform={`rotate(30 ${88 + i * 8} ${42 - i * 4})`} fill="#278E5A" />
            </g>
          ))}
          <ellipse cx="80" cy="24" rx="5" ry="9" fill="#2D8A56" />
        </svg>
      );
    case 'money_plant':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F0F6F2" />
          <path d="M58 62 H102 L94 94 H66 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M62 62 C52 78 44 92 48 106 M98 62 C110 78 118 92 112 106 M80 62 V32" stroke="#2E7D4B" strokeWidth="2.4" fill="none" />
          <path d="M80 34 C70 24 64 38 78 46 C92 38 86 24 80 34 Z" fill="#46A76C" />
          <path d="M50 76 C38 72 38 86 50 90 C60 84 60 72 50 76 Z" fill="#3B935E" />
          <path d="M110 78 C122 74 122 88 110 92 C100 86 100 74 110 78 Z" fill="#2E7D4B" />
          <path d="M66 50 C54 44 52 56 64 60 C72 56 72 46 66 50 Z" fill="#52B788" />
        </svg>
      );
    case 'aloe_vera':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EFF7F2" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#C87552" />
          <path d="M80 84 L62 34 L75 84 Z" fill="#3B8D63" />
          <path d="M80 84 L98 34 L85 84 Z" fill="#2E7A53" />
          <path d="M80 84 L80 22 L88 84 Z" fill="#48A474" />
          <path d="M74 84 L48 52 L66 84 Z" fill="#55B482" />
          <path d="M86 84 L112 52 L94 84 Z" fill="#3B8D63" />
        </svg>
      );
    case 'marigold':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#FDF6EC" />
          <path d="M56 106 L64 84 H96 L104 106 Z" fill="#B56544" />
          <path d="M80 84 V44 M80 68 L58 54 M80 66 L102 52" stroke="#2D6A4F" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="64" cy="70" rx="11" ry="4" transform="rotate(-20 64 70)" fill="#2D8A56" />
          <ellipse cx="96" cy="70" rx="11" ry="4" transform="rotate(20 96 70)" fill="#2D8A56" />
          <circle cx="80" cy="36" r="16" fill="#F59E0B" />
          <circle cx="80" cy="36" r="10" fill="#D97706" />
          <circle cx="56" cy="48" r="11" fill="#FBBF24" />
          <circle cx="104" cy="48" r="11" fill="#F59E0B" />
        </svg>
      );
    case 'cherry_tomato':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F8F3EF" />
          <path d="M54 106 L60 82 H100 L106 106 Z" fill="#334155" />
          <line x1="74" y1="82" x2="74" y2="18" stroke="#A16207" strokeWidth="2.5" />
          <path d="M80 82 C82 62 76 42 82 24" stroke="#2D6A4F" strokeWidth="2.8" fill="none" />
          <ellipse cx="62" cy="54" rx="12" ry="5" transform="rotate(-18 62 54)" fill="#2D8A56" />
          <ellipse cx="98" cy="40" rx="12" ry="5" transform="rotate(18 98 40)" fill="#2D8A56" />
          <circle cx="94" cy="58" r="7" fill="#DC2626" />
          <circle cx="104" cy="66" r="6" fill="#EF4444" />
          <circle cx="64" cy="38" r="6.5" fill="#DC2626" />
          <circle cx="94" cy="56" r="2" fill="#FCA5A5" />
        </svg>
      );
    case 'neem':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EEF6EF" />
          <path d="M58 106 L64 84 H96 L102 106 Z" fill="#784B36" />
          <path d="M80 84 V44 M80 60 L62 46 M80 56 L98 44" stroke="#6B4423" strokeWidth="4" strokeLinecap="round" />
          <circle cx="80" cy="34" r="20" fill="#2D6A4F" />
          <circle cx="62" cy="42" r="14" fill="#40916C" />
          <circle cx="98" cy="42" r="14" fill="#226F44" />
          <circle cx="80" cy="24" r="12" fill="#52B788" />
        </svg>
      );
    case 'snake_plant':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F0F5F2" />
          <rect x="60" y="78" width="40" height="28" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M68 78 L64 26 L75 78 Z" fill="#1E6B43" stroke="#EAB308" strokeWidth="1" />
          <path d="M77 78 L80 18 L86 78 Z" fill="#2D8A56" stroke="#EAB308" strokeWidth="1" />
          <path d="M86 78 L95 30 L94 78 Z" fill="#226F44" stroke="#EAB308" strokeWidth="1" />
        </svg>
      );
    case 'coriander':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EEF8F1" />
          <rect x="36" y="82" width="88" height="22" rx="4" fill="#B56544" />
          {[52, 68, 84, 100].map((x) => (
            <g key={x}>
              <path d={`M${x} 82 Q${x} 60 ${x + 2} 44`} stroke="#2D8A56" strokeWidth="1.8" fill="none" />
              <circle cx={x - 4} cy="48" r="5" fill="#40916C" />
              <circle cx={x + 5} cy="44" r="5" fill="#52B788" />
              <circle cx={x} cy="38" r="4.5" fill="#38A86C" />
            </g>
          ))}
        </svg>
      );
    case 'mogra':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F1F7F3" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#A15D42" />
          <path d="M80 84 C74 62 90 44 80 26" stroke="#2D6A4F" strokeWidth="2.8" fill="none" />
          <ellipse cx="64" cy="64" rx="11" ry="6" transform="rotate(-25 64 64)" fill="#1F7A4C" />
          <ellipse cx="96" cy="56" rx="11" ry="6" transform="rotate(25 96 56)" fill="#2D8A56" />
          {[
            { cx: 78, cy: 32 },
            { cx: 60, cy: 44 },
            { cx: 98, cy: 40 },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.cx},${b.cy})`}>
              <circle cx="0" cy="-5" r="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.8" />
              <circle cx="5" cy="1" r="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.8" />
              <circle cx="-5" cy="1" r="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="2.2" fill="#EAB308" />
            </g>
          ))}
        </svg>
      );
    case 'hibiscus':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#FDF2F2" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#9A5B40" />
          <path d="M80 84 V44 M80 66 L60 52" stroke="#2D6A4F" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="62" cy="66" rx="12" ry="6" transform="rotate(-20 62 66)" fill="#1F7A4C" />
          <ellipse cx="98" cy="66" rx="12" ry="6" transform="rotate(20 98 66)" fill="#2D8A56" />
          <g transform="translate(82,38)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse key={deg} cx="0" cy="-10" rx="8" ry="11" transform={`rotate(${deg})`} fill="#DC2626" />
            ))}
            <line x1="0" y1="0" x2="10" y2="-10" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="11" cy="-11" r="2.5" fill="#FACC15" />
          </g>
        </svg>
      );
    case 'green_chilli':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EFF7F0" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#B56544" />
          <path d="M80 84 V36 M80 58 L60 44 M80 54 L100 42" stroke="#2D6A4F" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="64" cy="48" rx="10" ry="4.5" transform="rotate(-20 64 48)" fill="#2D8A56" />
          <ellipse cx="96" cy="46" rx="10" ry="4.5" transform="rotate(20 96 46)" fill="#2D8A56" />
          <path d="M68 54 Q66 70 72 74" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M92 52 Q94 68 88 73" stroke="#15803D" strokeWidth="4" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'lemon':
    case 'generic_fruit':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#FDF8E8" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#9A5B40" />
          <path d="M80 84 V40 M80 62 L60 48 M80 56 L102 44" stroke="#2D6A4F" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="54" rx="12" ry="6" transform="rotate(-22 60 54)" fill="#1F7A4C" />
          <ellipse cx="100" cy="48" rx="12" ry="6" transform="rotate(22 100 48)" fill="#2D8A56" />
          <ellipse cx="80" cy="34" rx="11" ry="6" fill="#40916C" />
          <ellipse cx="64" cy="64" rx="7" ry="8.5" fill="#FACC15" />
          <ellipse cx="96" cy="58" rx="7" ry="8.5" fill="#EAB308" />
          <circle cx="84" cy="42" r="6" fill="#FDE047" />
        </svg>
      );
    case 'rose':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#FDF1F2" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#A15D42" />
          <path d="M80 84 V44 M80 66 L58 52 M80 64 L102 50" stroke="#2D6A4F" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="62" cy="68" rx="11" ry="5" transform="rotate(-20 62 68)" fill="#1F7A4C" />
          <ellipse cx="98" cy="66" rx="11" ry="5" transform="rotate(20 98 66)" fill="#2D8A56" />
          <circle cx="80" cy="34" r="13" fill="#E11D48" />
          <circle cx="80" cy="34" r="8" fill="#BE123C" />
          <circle cx="80" cy="34" r="4" fill="#FB7185" />
          <circle cx="56" cy="46" r="8" fill="#F43F5E" />
          <circle cx="104" cy="46" r="8" fill="#E11D48" />
        </svg>
      );
    case 'brinjal':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F4F0F8" />
          <path d="M54 106 L60 82 H100 L106 106 Z" fill="#334155" />
          <path d="M80 82 V38 M80 58 L58 44 M80 54 L102 42" stroke="#2D6A4F" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="48" rx="13" ry="6" transform="rotate(-18 60 48)" fill="#2D8A56" />
          <ellipse cx="100" cy="46" rx="13" ry="6" transform="rotate(18 100 46)" fill="#226F44" />
          <ellipse cx="70" cy="66" rx="7" ry="12" transform="rotate(10 70 66)" fill="#6B21A8" />
          <ellipse cx="94" cy="64" rx="7.5" ry="12" transform="rotate(-10 94 64)" fill="#7E22CE" />
        </svg>
      );
    case 'okra':
    case 'generic_veg':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EFF7EE" />
          <path d="M54 106 L60 82 H100 L106 106 Z" fill="#7D4E38" />
          <path d="M80 82 V32 M80 60 L58 46 M80 56 L102 42" stroke="#1F7A4C" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="60" cy="54" rx="12" ry="6" transform="rotate(-24 60 54)" fill="#2D8A56" />
          <ellipse cx="100" cy="52" rx="12" ry="6" transform="rotate(24 100 52)" fill="#40916C" />
          <path d="M74 44 L66 28" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
          <path d="M86 44 L94 26" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'spinach':
    case 'generic_herb':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EDF7F0" />
          <rect x="34" y="82" width="92" height="22" rx="4" fill="#9A5B40" />
          {[54, 72, 90, 106].map((x, idx) => (
            <g key={x}>
              <path d={`M${x} 82 Q${x - 2} 62 ${x + (idx % 2 ? 3 : -3)} 46`} stroke="#1E6B43" strokeWidth="2.2" fill="none" />
              <ellipse cx={x} cy="42" rx="10" ry="13" fill={idx % 2 ? '#2B935B' : '#1F7A4C'} />
            </g>
          ))}
        </svg>
      );
    case 'generic_flower':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#F8F1F8" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#B56544" />
          <path d="M80 84 V44" stroke="#2D6A4F" strokeWidth="3" />
          <ellipse cx="64" cy="64" rx="11" ry="5" transform="rotate(-22 64 64)" fill="#2D8A56" />
          <ellipse cx="96" cy="64" rx="11" ry="5" transform="rotate(22 96 64)" fill="#226F44" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse key={deg} cx="80" cy="28" rx="6" ry="10" transform={`rotate(${deg} 80 38)`} fill="#A855F7" />
          ))}
          <circle cx="80" cy="38" r="4.5" fill="#FDE047" />
        </svg>
      );
    case 'generic_climber':
      return (
        <svg viewBox="0 0 160 120" className={className} aria-hidden="true">
          <rect width="160" height="120" fill="#EEF6F2" />
          <path d="M56 106 L62 84 H98 L104 106 Z" fill="#8C5A3C" />
          <path d="M80 84 C68 62 94 46 78 24" stroke="#1F7A4C" strokeWidth="2.8" fill="none" />
          <ellipse cx="68" cy="62" rx="10" ry="6" transform="rotate(-20 68 62)" fill="#2D8A56" />
          <ellipse cx="92" cy="48" rx="10" ry="6" transform="rotate(25 92 48)" fill="#40916C" />
          <ellipse cx="74" cy="32" rx="9" ry="5" transform="rotate(-15 74 32)" fill="#52B788" />
          <circle cx="94" cy="38" r="4.5" fill="#3B82F6" />
        </svg>
      );
  }
}
