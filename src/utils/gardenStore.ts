import type {
  CareTask,
  GardenSpace,
  IndianSeason,
  JournalEntry,
  UserPlant,
  UserProfile,
} from '../types/urbanroot';
import { VERIFIED_PLANTS } from '../data/plants';

export function todayIso(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentIndianSeason(): IndianSeason {
  const month = new Date().getMonth() + 1; // 1-12
  if (month >= 3 && month <= 5) return 'summer';
  if (month >= 6 && month <= 9) return 'monsoon';
  return 'winter';
}

export interface GreenScoreBreakdown {
  total: number;
  spaceUseScore: number;
  diversityScore: number;
  careConsistencyScore: number;
  survivalScore: number;
  label: string;
}

export function calculateGreenScore(
  spaces: GardenSpace[],
  userPlants: UserPlant[],
  tasks: CareTask[]
): GreenScoreBreakdown {
  const activePlants = userPlants.filter((p) => p.status !== 'removed');
  const spaceUseScore = Math.min(25, spaces.length * 10 + (activePlants.length > 0 ? 5 : 0));

  const uniqueSpecies = new Set(activePlants.map((p) => p.plantId));
  const categories = new Set(
    activePlants
      .map((p) => (VERIFIED_PLANTS.find((vp) => vp.id === p.plantId) ?? p.customSpecies)?.category)
      .filter(Boolean)
  );
  const diversityScore = Math.min(25, uniqueSpecies.size * 3 + categories.size * 4);

  const activeTasks = tasks.filter((t) => !t.dismissed);
  const completedCount = activeTasks.filter((t) => t.completed).length;
  const careConsistencyScore =
    activeTasks.length === 0
      ? 15
      : Math.round((completedCount / activeTasks.length) * 25);

  const healthyCount = activePlants.filter((p) => p.status === 'healthy').length;
  const survivalScore =
    activePlants.length === 0
      ? 0
      : Math.round((healthyCount / activePlants.length) * 25);

  const total = Math.min(
    100,
    spaceUseScore + diversityScore + careConsistencyScore + survivalScore
  );

  const label =
    total >= 80
      ? 'Thriving & consistent'
      : total >= 55
        ? 'Growing steadily'
        : 'Getting started';

  return {
    total,
    spaceUseScore,
    diversityScore,
    careConsistencyScore,
    survivalScore,
    label,
  };
}

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Urban Grower',
  city: 'Bengaluru',
  region: 'Karnataka',
  experience: 'beginner',
  goals: ['Fresh Herbs & Kitchen', 'Balcony Flowers & Pollinators'],
  maintenanceMinutesPerWeek: 45,
  hasPetsOrChildren: false,
  language: 'en',
  weatherAlertsEnabled: true,
  quietHours: '9:30 PM – 7:00 AM',
  plantTheme: 'canopy',
};

export const DEFAULT_SPACES: GardenSpace[] = [
  {
    id: 'sp-balcony',
    name: 'East Balcony',
    type: 'balcony',
    dimensionsText: '2.4 m × 1.1 m',
    areaSqM: 2.6,
    orientation: 'East',
    sunlight: 'partial_sun',
    sunlightHoursKnown: true,
    estimatedHours: 4,
    waterAccess: 'high',
    ventilation: 'Good',
    verticalSpaceAvailable: true,
    notes: 'Receives morning direct sun from 7:30 AM to 11:30 AM; sheltered from harsh afternoon glare.',
    layoutSlots: [
      {
        id: 'slot-1',
        zone: 'Railing',
        plantId: 'periwinkle',
        potSize: '8-inch railing planter',
        note: 'Outward facing railing for morning sun',
      },
      {
        id: 'slot-2',
        zone: 'Floor Corner',
        plantId: 'tulsi',
        potSize: '10-inch terracotta pot',
        note: 'Brightest corner with good air circulation',
      },
      {
        id: 'slot-3',
        zone: 'Shelf / Stand',
        plantId: 'mint',
        potSize: '12-inch shallow trough',
        note: 'Middle tier shelf with morning sun & midday shade',
      },
      {
        id: 'slot-4',
        zone: 'Wall / Vertical',
        plantId: 'money_plant',
        potSize: '8-inch hanging pot',
        note: 'Shaded upper wall bracket away from direct midday rays',
      },
    ],
  },
  {
    id: 'sp-window',
    name: 'Living Room Window Corner',
    type: 'indoor',
    dimensionsText: '1.2 m × 0.8 m',
    areaSqM: 1.0,
    orientation: 'North',
    sunlight: 'bright_indirect',
    sunlightHoursKnown: true,
    estimatedHours: 1.5,
    waterAccess: 'moderate',
    ventilation: 'Moderate',
    verticalSpaceAvailable: false,
    notes: 'Bright reflected sky light all day with no direct sunbeams.',
    layoutSlots: [
      {
        id: 'slot-5',
        zone: 'Floor Corner',
        plantId: 'snake_plant',
        potSize: '8-inch ceramic pot',
        note: 'Low-maintenance corner accent',
      },
    ],
  },
];

export const DEFAULT_USER_PLANTS: UserPlant[] = [
  {
    id: 'up-1',
    plantId: 'tulsi',
    nickname: 'Balcony Tulsi',
    spaceId: 'sp-balcony',
    dateAdded: todayIso(-45),
    status: 'healthy',
    potSize: '10-inch terracotta',
    notes: 'Pinching flower spikes weekly; lush new leaf growth.',
    lastWatered: todayIso(-1),
  },
  {
    id: 'up-2',
    plantId: 'periwinkle',
    nickname: 'Pink Sadabahar',
    spaceId: 'sp-balcony',
    dateAdded: todayIso(-38),
    status: 'healthy',
    potSize: '8-inch railing planter',
    notes: 'Blooming steadily in morning sun.',
    lastWatered: todayIso(-2),
  },
  {
    id: 'up-3',
    plantId: 'mint',
    nickname: 'Kitchen Pudina Box',
    spaceId: 'sp-balcony',
    dateAdded: todayIso(-30),
    status: 'healthy',
    potSize: '12-inch trough',
    notes: 'Propagated from fresh kitchen stems; harvested twice.',
    lastWatered: todayIso(-1),
  },
  {
    id: 'up-4',
    plantId: 'money_plant',
    nickname: 'Trailing Pothos',
    spaceId: 'sp-balcony',
    dateAdded: todayIso(-24),
    status: 'healthy',
    potSize: '8-inch hanging basket',
    notes: 'Variegated leaves holding colour in bright shade.',
    lastWatered: todayIso(-4),
  },
  {
    id: 'up-5',
    plantId: 'aloe_vera',
    nickname: 'Window Aloe',
    spaceId: 'sp-window',
    dateAdded: todayIso(-18),
    status: 'needs_attention',
    potSize: '8-inch terracotta',
    notes: 'Lower tip slightly soft — checking soil dryness before watering again.',
    lastWatered: todayIso(-6),
  },
  {
    id: 'up-6',
    plantId: 'snake_plant',
    nickname: 'Corner Sansevieria',
    spaceId: 'sp-window',
    dateAdded: todayIso(-14),
    status: 'healthy',
    potSize: '8-inch ceramic',
    notes: 'Steady upright growth; watered every 12 days.',
    lastWatered: todayIso(-8),
  },
];

export const DEFAULT_CARE_TASKS: CareTask[] = [
  {
    id: 't-1',
    userPlantId: 'up-1',
    plantName: 'Balcony Tulsi',
    spaceName: 'East Balcony',
    title: 'Check topsoil moisture & pinch any early flower spikes',
    type: 'water',
    dueDate: todayIso(0),
    completed: false,
    reason: 'Morning sun dries 10-inch terracotta within 24–48 hrs.',
    conditionCheckPrompt: 'Water only if top 2–3 cm of soil feels dry to the touch.',
  },
  {
    id: 't-2',
    userPlantId: 'up-3',
    plantName: 'Kitchen Pudina Box',
    spaceName: 'East Balcony',
    title: 'Check moisture & snip top 2 leaf pairs for kitchen use',
    type: 'prune',
    dueDate: todayIso(0),
    completed: true,
    reason: 'Shallow trough dries faster than deep pots; regular tip pruning keeps foliage bushy.',
    conditionCheckPrompt: 'Ensure cocopeat mix is evenly moist, not soggy.',
  },
  {
    id: 't-3',
    userPlantId: 'up-5',
    plantName: 'Window Aloe',
    spaceName: 'Living Room Window Corner',
    title: 'Inspect lower leaf softness & verify drainage tray is dry',
    type: 'check',
    dueDate: todayIso(0),
    completed: false,
    reason: 'Status flagged Needs Attention; succulents indoors need dry intervals between waterings.',
    conditionCheckPrompt: 'Skip watering unless the entire pot feels light and dry 5 cm deep.',
  },
  {
    id: 't-4',
    userPlantId: 'up-2',
    plantName: 'Pink Sadabahar',
    spaceName: 'East Balcony',
    title: 'Add 2 tbsp vermicompost top-dressing',
    type: 'feed',
    dueDate: todayIso(2),
    completed: false,
    reason: 'Monthly light organic feed supports steady blooming.',
    conditionCheckPrompt: 'Loosen top 1 cm of soil gently before adding compost.',
  },
];

export const DEFAULT_JOURNAL: JournalEntry[] = [
  {
    id: 'j-1',
    userPlantId: 'up-1',
    plantNickname: 'Balcony Tulsi',
    date: todayIso(-2),
    eventType: 'care',
    note: 'Pinched 4 manjari flower tips and loosened topsoil; new side shoots visible along main stem.',
  },
  {
    id: 'j-2',
    userPlantId: 'up-3',
    plantNickname: 'Kitchen Pudina Box',
    date: todayIso(-5),
    eventType: 'milestone',
    note: 'Second fresh harvest for chutney — stems thicker after moving to morning sun shelf.',
  },
  {
    id: 'j-3',
    userPlantId: 'up-5',
    plantNickname: 'Window Aloe',
    date: todayIso(-9),
    eventType: 'issue',
    note: 'Noticed mild yellowing on one outer tip; moved closer to window for brighter indirect light and paused watering.',
  },
];
