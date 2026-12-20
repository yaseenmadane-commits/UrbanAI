import type { SpaceType, SunlightLevel } from '../types/urbanroot';

export interface StarterKit {
  id: string;
  title: string;
  vibeLine: string;
  livingContext: string;
  estimatedBudgetInr: string;
  spaceType: SpaceType;
  sunlight: SunlightLevel;
  goalText: string;
  plantIds: string[];
  accentBg: string;
}

export const URBAN_STARTER_KITS: StarterKit[] = [
  {
    id: 'kit-pg-desk',
    title: 'Hostel & PG Desk Survivors',
    vibeLine: 'Zero-drama foliage that forgives exam weeks & weekend trips home.',
    livingContext: 'Indoor desk · Bright indirect or low light',
    estimatedBudgetInr: '₹250–₹450',
    spaceType: 'indoor',
    sunlight: 'bright_indirect',
    goalText: 'Low-Maintenance Indoor Foliage',
    plantIds: ['snake_plant', 'money_plant', 'aloe_vera'],
    accentBg: 'bg-[#ECFCCB]',
  },
  {
    id: 'kit-chai-sill',
    title: 'Chai, Chutney & Maggi Sill',
    vibeLine: 'Snip fresh tulsi, pudina & green chillies two steps from your kettle.',
    livingContext: 'Sunny balcony or kitchen window · 3–5h sun',
    estimatedBudgetInr: '₹200–₹400',
    spaceType: 'balcony',
    sunlight: 'partial_sun',
    goalText: 'Flowers & Fresh Herbs',
    plantIds: ['mint', 'tulsi', 'coriander', 'green_chilli'],
    accentBg: 'bg-[#DCFCE7]',
  },
  {
    id: 'kit-bloom-corner',
    title: 'Golden Hour Bloom Corner',
    vibeLine: 'Non-stop colour & fragrance that pulls butterflies to high-rise railings.',
    livingContext: 'Sunny balcony railing · 4–6h direct sun',
    estimatedBudgetInr: '₹350–₹600',
    spaceType: 'balcony',
    sunlight: 'full_sun',
    goalText: 'Pollinator-Friendly Flowers',
    plantIds: ['periwinkle', 'marigold', 'mogra', 'hibiscus'],
    accentBg: 'bg-[#FEF3C7]',
  },
  {
    id: 'kit-terrace-harvest',
    title: 'Weekend Terrace Harvest',
    vibeLine: 'Grow your own salad tomatoes, kadi patta & chillies in deep grow bags.',
    livingContext: 'Open terrace · 6+ hrs full sun',
    estimatedBudgetInr: '₹500–₹900',
    spaceType: 'terrace',
    sunlight: 'full_sun',
    goalText: 'Kitchen Vegetables & Chillies',
    plantIds: ['cherry_tomato', 'curry_leaf', 'green_chilli'],
    accentBg: 'bg-[#FEE2E2]',
  },
];

export const PLANT_ID_SCENARIOS = [
  {
    label: 'Aromatic serrated leaf',
    notes: 'Soft green opposite leaves with slightly purple stem, serrated leaf margin, strong clove-basil aroma, about 35 cm tall.',
  },
  {
    label: 'Glossy heart vine',
    notes: 'Trailing indoor vine with waxy heart-shaped green and yellow-marbled leaves, aerial root nodes along the stem.',
  },
  {
    label: 'Compound feathered leaves',
    notes: 'Pinnate leaves with 9–15 small asymmetrical curved leaflets, glossy dark green, slight citrusy scent when crushed.',
  },
];

export const DOCTOR_SCENARIOS = [
  {
    label: 'Soft yellow aloe tip',
    symptoms: 'Lower outer aloe leaf feels squishy and yellowish near the base; kept indoors by a north window.',
    careHistory: 'Watered twice a week in a ceramic pot with a saucer underneath.',
  },
  {
    label: 'White fuzz on hibiscus',
    symptoms: 'Sticky white cottony clusters under young hibiscus shoots and curling flower buds.',
    careHistory: 'Sheltered balcony corner with low breeze; watered daily.',
  },
  {
    label: 'Brown crispy pothos edges',
    symptoms: 'Dry brown leaf margins and occasional yellowing oldest leaf on trailing money plant.',
    careHistory: 'Sitting near bright window in AC room; watered whenever remembered.',
  },
];
