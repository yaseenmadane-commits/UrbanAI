export type LanguageCode = 'en' | 'kn' | 'hi';

export type SpaceType = 'balcony' | 'terrace' | 'indoor' | 'windowsill' | 'garden';
export type SunlightLevel = 'full_sun' | 'partial_sun' | 'bright_indirect' | 'low_light';
export type WaterAccess = 'low' | 'moderate' | 'high';
export type MaintenanceLevel = 'low' | 'moderate' | 'high';
export type IndianSeason = 'summer' | 'monsoon' | 'winter' | 'year_round';
export type PlantCategory = 'herb' | 'vegetable' | 'flower' | 'ornamental' | 'climber' | 'fruit';
export type EvidenceStatus = 'Verified' | 'Regionally validated' | 'Partially verified' | 'Unverified';
export type PlantStatus = 'healthy' | 'needs_attention' | 'dormant' | 'removed';

export interface PlantRecord {
  id: string;
  commonName: string;
  localNames: {
    kn: string;
    hi: string;
  };
  scientificName: string;
  family: string;
  category: PlantCategory;
  shortSummary: string;
  suitableSpaces: SpaceType[];
  sunlight: SunlightLevel[];
  sunlightHoursText: string;
  minSunHours: number;
  maxSunHours: number;
  waterNeed: WaterAccess;
  maintenance: MaintenanceLevel;
  seasons: IndianSeason[];
  potSizeInches: string;
  soilMix: string;
  drainageCaution: string;
  matureSpreadCm: number;
  verticalSuitable: boolean;
  wateringGuidance: string;
  feedingGuidance: string;
  pruningGuidance: string;
  propagation: string;
  defaultWaterIntervalDays: number;
  benefits: {
    culinary?: string;
    ornamental?: string;
    ecological?: string;
    cultural?: string;
    practical?: string;
  };
  pollinatorFriendly: boolean;
  petSafe: boolean;
  precautions: string;
  evidenceStatus: EvidenceStatus;
  sourceName: string;
  sourceLinks?: Array<{ label: string; url: string }>;
  recommendedVarieties?: string[];
  commonPests?: string;
  dateChecked: string;
  validatedRegions: string[];
  regionalNotes: string;
  accentColor: string;
  illustrationKey:
    | 'tulsi'
    | 'periwinkle'
    | 'neem'
    | 'mint'
    | 'curry_leaf'
    | 'money_plant'
    | 'aloe_vera'
    | 'marigold'
    | 'cherry_tomato'
    | 'mogra'
    | 'snake_plant'
    | 'coriander'
    | 'hibiscus'
    | 'green_chilli'
    | 'lemon'
    | 'rose'
    | 'brinjal'
    | 'okra'
    | 'spinach'
    | 'generic_fruit'
    | 'generic_veg'
    | 'generic_flower'
    | 'generic_herb'
    | 'generic_climber';
}

export interface GardenSpace {
  id: string;
  name: string;
  type: SpaceType;
  dimensionsText: string;
  areaSqM: number;
  orientation: 'North' | 'South' | 'East' | 'West' | 'Unknown';
  sunlight: SunlightLevel;
  sunlightHoursKnown: boolean;
  estimatedHours: number;
  waterAccess: WaterAccess;
  ventilation: 'Good' | 'Moderate' | 'Sheltered';
  verticalSpaceAvailable: boolean;
  notes: string;
  layoutSlots: SpaceLayoutSlot[];
}

export interface SpaceLayoutSlot {
  id: string;
  zone: 'Railing' | 'Wall / Vertical' | 'Floor Corner' | 'Shelf / Stand';
  plantId: string;
  potSize: string;
  note: string;
}

export interface UserPlant {
  id: string;
  plantId: string;
  nickname: string;
  spaceId: string;
  dateAdded: string;
  status: PlantStatus;
  potSize: string;
  notes: string;
  lastWatered?: string;
  customSpecies?: PlantRecord;
}

export interface CareTask {
  id: string;
  userPlantId: string;
  plantName: string;
  spaceName: string;
  title: string;
  type: 'water' | 'feed' | 'prune' | 'check' | 'repot';
  dueDate: string;
  completed: boolean;
  postponedTo?: string;
  dismissed?: boolean;
  reason: string;
  conditionCheckPrompt: string;
}

export interface JournalEntry {
  id: string;
  userPlantId: string;
  plantNickname: string;
  date: string;
  eventType: 'growth' | 'care' | 'flowering' | 'issue' | 'milestone';
  note: string;
  photoDataUrl?: string;
}

export type PlantTheme = 'canopy' | 'monsoon' | 'terracotta';

export interface UserProfile {
  name: string;
  city: string;
  region: string;
  experience: 'beginner' | 'intermediate' | 'experienced';
  goals: string[];
  maintenanceMinutesPerWeek: number;
  hasPetsOrChildren: boolean;
  language: LanguageCode;
  weatherAlertsEnabled: boolean;
  quietHours: string;
  plantTheme?: PlantTheme;
}

export interface RecommendationMatch {
  plant: PlantRecord;
  matchTier: 'Good Match' | 'Possible Match' | 'Not Suitable';
  score: number;
  reasons: string[];
  cautions: string[];
  missingInfoPrompts: string[];
}

export interface WeatherContext {
  city: string;
  temperatureC: number;
  humidityPct: number;
  precipitationMm: number;
  windKmh: number;
  conditionLabel: string;
  gardeningAdvisory: string;
  source: string;
  fetchedAt: string;
  isFallback?: boolean;
}

export interface NurseryListing {
  id: string;
  name: string;
  city: string;
  area: string;
  specialties: string[];
  hours: string;
  contact: string;
  verifiedDate: string;
  note: string;
}

export interface CommunityTipPost {
  id: string;
  author: string;
  city: string;
  createdAt: string;
  title: string;
  body: string;
  spaceType: SpaceType;
  isVerifiedTip: boolean;
  sourceRef?: string;
  likes: number;
  commentsCount: number;
}

export interface LearnModule {
  id: string;
  category: 'Beginner Guide' | 'Seasonal Checklist' | 'Glossary';
  title: string;
  summary: string;
  points: string[];
  source: string;
}

export interface GovTaxonomyResult {
  found: boolean;
  query: string;
  usageKey?: number;
  scientificName?: string;
  canonicalName?: string;
  rank?: string;
  status?: string;
  confidence?: number;
  matchType?: string;
  kingdom?: string;
  order?: string;
  family?: string;
  genus?: string;
  gbifUrl?: string;
  message?: string;
  source: string;
  fetchedAt: string;
}

export interface GovVerifySource {
  url: string;
  title: string;
  isOfficialDomain: boolean;
}

export interface GovVerifyResult {
  query: string;
  summary: string;
  sources: GovVerifySource[];
  fetchedAt: string;
  disclaimer: string;
}

export interface GbifSearchItem {
  key: number;
  speciesKey: number;
  scientificName: string;
  canonicalName: string;
  authorship: string;
  commonNames: string[];
  family: string;
  order: string;
  genus: string;
  taxonomicStatus: string;
  gbifUrl: string;
}

export interface GbifSearchResponse {
  query: string;
  totalCount: number;
  offset: number;
  limit: number;
  endOfRecords: boolean;
  items: GbifSearchItem[];
  source: string;
  fetchedAt: string;
}

export interface GovPlantDossier {
  commonName: string;
  scientificName: string;
  family?: string;
  regionalNames?: string;
  category?: string;
  summary: string;
  suitableSpaces?: string;
  recommendedVarieties?: string[];
  climateAndSeason?: string;
  sunlightGuidance?: string;
  waterAndIrrigation?: string;
  soilAndPh?: string;
  potSizeAndSpacing?: string;
  propagation?: string;
  feedingSchedule?: string;
  pruningAndHarvest?: string;
  pestsAndSafeIpm?: string;
  usesAndBenefits?: string;
  precautionsAndToxicity?: string;
  whatIsNotConfirmed?: string;
}

export interface GovDossierResponse {
  dossier: GovPlantDossier;
  sources: GovVerifySource[];
  fetchedAt: string;
  disclaimer: string;
}

export interface GbifSpeciesDetail {
  key: number;
  scientificName: string;
  canonicalName: string;
  authorship: string;
  rank: string;
  taxonomicStatus: string;
  kingdom: string;
  phylum: string;
  className: string;
  order: string;
  family: string;
  genus: string;
  vernacularNames: string[];
  synonyms: string[];
  distributions: string[];
  occurrenceCount: number;
  photos: Array<{ url: string; creator?: string; country?: string }>;
  gbifUrl: string;
  source: string;
  fetchedAt: string;
}
