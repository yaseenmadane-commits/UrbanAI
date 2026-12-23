import type {
  GardenSpace,
  IndianSeason,
  PlantCategory,
  PlantRecord,
  UserPlant,
  WeatherContext,
} from '../types/urbanroot';
import { VERIFIED_PLANTS } from '../data/plants';
import { getCurrentIndianSeason, todayIso } from './gardenStore';

export interface SoilLayerComponent {
  name: string;
  pct: number;
  role: string;
  color: string;
}

export interface PlantingBlueprint {
  soilRecipe: SoilLayerComponent[];
  soilPhRange: string;
  drainageRule: string;
  sunlightMin: number;
  sunlightMax: number;
  idealWindow: string;
  idealAspect: string;
  spaceLightFit: string;
  baseWaterDays: number;
  adjustedWaterDays: number;
  moistureTriggerCm: number;
  waterVolumeGuide: string;
  waterLimitRule: string;
  weatherActionToday: string;
  milestones: Array<{
    phase: string;
    window: string;
    action: string;
  }>;
  dailyChecklist: string[];
}

export type DailyUpdateUrgency = 'action_now' | 'check_today' | 'rain_skip' | 'on_track';

export interface DailyPlantBrief {
  userPlant: UserPlant;
  species?: PlantRecord;
  space?: GardenSpace;
  daysSinceWatered: number;
  adjustedIntervalDays: number;
  daysUntilNextWater: number;
  urgency: DailyUpdateUrgency;
  headline: string;
  moistureLimitTip: string;
  dailyCareCue: string;
  hydrationMeterPct: number;
}

function daysBetweenIso(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00`);
  const to = new Date(`${toIso}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return 0;
  return Math.max(0, Math.round((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24)));
}

export function deriveSoilRecipe(plant: PlantRecord): {
  layers: SoilLayerComponent[];
  phRange: string;
  drainageRule: string;
} {
  const text = `${plant.soilMix} ${plant.drainageCaution} ${plant.shortSummary}`.toLowerCase();
  const isSucculent =
    plant.waterNeed === 'low' ||
    text.includes('succulent') ||
    text.includes('cactus') ||
    text.includes('aloe') ||
    text.includes('perlite') ||
    text.includes('50% sand');
  const isMoistureHerb =
    plant.waterNeed === 'high' ||
    plant.category === 'vegetable' ||
    plant.category === 'herb';
  const isAcidLoving =
    plant.category === 'flower' ||
    text.includes('jasmine') ||
    text.includes('hibiscus') ||
    text.includes('rose') ||
    text.includes('citrus');

  if (isSucculent) {
    return {
      layers: [
        { name: 'Coarse River Sand / Perlite', pct: 45, role: 'Fast drainage & air pockets', color: '#B7AFA3' },
        { name: 'Garden Loam / Red Soil', pct: 35, role: 'Mineral root anchorage', color: '#8C5B3E' },
        { name: 'Vermicompost', pct: 20, role: 'Gentle slow nutrients', color: '#3F5D34' },
      ],
      phRange: '6.2 – 7.5',
      drainageRule: 'Use unglazed clay/terracotta with wide drainage holes; empty saucer within 10 mins.',
    };
  }

  if (isMoistureHerb) {
    return {
      layers: [
        { name: 'Garden Loam / Red Soil', pct: 40, role: 'Root structure & trace minerals', color: '#8C5B3E' },
        { name: 'Vermicompost / Cow Dung', pct: 30, role: 'Steady leaf & fruit nutrition', color: '#3F5D34' },
        { name: 'Cocopeat', pct: 20, role: 'Even moisture buffer', color: '#A66E38' },
        { name: 'River Sand / Perlite', pct: 10, role: 'Prevents root compaction', color: '#B7AFA3' },
      ],
      phRange: plant.category === 'vegetable' ? '6.0 – 6.8' : '6.0 – 7.2',
      drainageRule: 'Keep bottom 2 holes clear with a thin terracotta shard; mulch top 1 cm in peak summer.',
    };
  }

  return {
    layers: [
      { name: 'Garden Loam / Red Soil', pct: 45, role: 'Firm base for woody/perennial roots', color: '#8C5B3E' },
      { name: 'Vermicompost / Leaf Mould', pct: 30, role: isAcidLoving ? 'Buds & acidic humus' : 'Steady growth', color: '#3F5D34' },
      { name: 'Cocopeat', pct: 15, role: 'Light aeration', color: '#A66E38' },
      { name: 'Coarse Sand / Pumice', pct: 10, role: 'Monsoon drainage safety', color: '#B7AFA3' },
    ],
    phRange: isAcidLoving ? '5.5 – 6.5' : '6.0 – 7.0',
    drainageRule: plant.drainageCaution || 'Verify free drainage after every deep soak.',
  };
}

export function inferWaterLimitSpec(
  plant: PlantRecord,
  weather: WeatherContext | null,
  space?: GardenSpace
): {
  baseDays: number;
  adjustedDays: number;
  moistureTriggerCm: number;
  waterVolumeGuide: string;
  waterLimitRule: string;
  weatherActionToday: string;
} {
  const baseDays = Math.max(1, plant.defaultWaterIntervalDays || 2);
  let adjustedDays = baseDays;

  const isOutdoor = !space || space.type === 'balcony' || space.type === 'terrace' || space.type === 'garden';
  const temp = weather?.temperatureC ?? 28;
  const humidity = weather?.humidityPct ?? 55;
  const rain = weather?.precipitationMm ?? 0;

  let weatherActionToday = 'Normal schedule active — confirm soil dryness with a finger check before watering.';

  if (rain >= 3 && isOutdoor) {
    adjustedDays = baseDays + 2;
    weatherActionToday = `Rain active (${rain} mm) in ${weather?.city ?? 'your area'} — skip outdoor watering today to prevent root rot.`;
  } else if (temp >= 34 && humidity < 45) {
    adjustedDays = Math.max(1, baseDays - 1);
    weatherActionToday = `Hot dry air (${temp}°C, ${humidity}% RH) — check moisture early morning or after 5:30 PM.`;
  } else if (humidity >= 80) {
    adjustedDays = baseDays + 1;
    weatherActionToday = `High humidity (${humidity}%) slows evaporation — wait an extra day unless topsoil is dry.`;
  }

  const potText = plant.potSizeInches.toLowerCase();
  let waterVolumeGuide = '200 – 350 ml slow pour until first drops exit bottom holes';
  if (potText.includes('6') || potText.includes('shallow') || potText.includes('4')) {
    waterVolumeGuide = '100 – 180 ml gentle pour around root zone (avoid soaking leaves)';
  } else if (potText.includes('14') || potText.includes('16') || potText.includes('18') || potText.includes('grow bag')) {
    waterVolumeGuide = '450 – 750 ml deep soak so bottom third roots hydrate evenly';
  } else if (plant.waterNeed === 'low') {
    waterVolumeGuide = '120 – 220 ml light drench only after soil dries deeply';
  }

  const moistureTriggerCm = plant.waterNeed === 'low' ? 5 : plant.waterNeed === 'high' ? 2 : 3;

  const waterLimitRule =
    plant.waterNeed === 'low'
      ? `Strict Limit: max once every ${adjustedDays}–${adjustedDays + 3} days. Never water while soil at ${moistureTriggerCm} cm depth feels cool or damp.`
      : plant.waterNeed === 'high'
        ? `Limit & Guardrail: target every ${adjustedDays} day(s) when top ${moistureTriggerCm} cm dries; never leave pot standing in saucer water past 15 mins.`
        : `Limit & Guardrail: do not water sooner than every ${adjustedDays} days unless top ${moistureTriggerCm} cm is completely dry and pot feels light.`;

  return {
    baseDays,
    adjustedDays,
    moistureTriggerCm,
    waterVolumeGuide,
    waterLimitRule,
    weatherActionToday,
  };
}

function getMilestonesForCategory(plant: PlantRecord, season: IndianSeason) {
  const seasonLabel =
    season === 'monsoon'
      ? 'Monsoon airflow & drainage watch'
      : season === 'summer'
        ? 'Midday heat & mulch shield'
        : 'Morning warmth & steady bloom';

  const byCategory: Record<PlantCategory, Array<{ phase: string; window: string; action: string }>> = {
    herb: [
      { phase: 'Day 1 · Pot & Settle', window: 'Day 1', action: `Fill ${plant.potSizeInches} with airy mix, water gently to settle roots, keep in bright shade for 24h.` },
      { phase: 'Week 1 · Sun Ramp', window: 'Days 2–7', action: `Move gradually to ${plant.minSunHours}–${plant.maxSunHours}h light; only water when topsoil dries.` },
      { phase: 'Weeks 2–3 · Pinch Tips', window: 'Days 10–21', action: 'Pinch top growth nodes/flower spikes to double side shoots and prevent woody stems.' },
      { phase: 'Ongoing · Kitchen Harvest', window: 'Day 25+', action: `${plant.feedingGuidance} · Season focus: ${seasonLabel}.` },
    ],
    vegetable: [
      { phase: 'Day 1 · Deep Bed Prep', window: 'Day 1', action: `Use ${plant.potSizeInches} enriched with 30% vermicompost; verify unobstructed bottom drainage.` },
      { phase: 'Week 1–2 · Root Anchor', window: 'Days 2–14', action: 'Maintain steady moisture without waterlogging; install bamboo stake or support early.' },
      { phase: 'Weeks 3–5 · Bloom Feed', window: 'Days 15–35', action: `${plant.feedingGuidance} · Watch undersides of leaves for aphids/whiteflies.` },
      { phase: 'Weeks 6+ · Pollination & Harvest', window: 'Day 40+', action: `${plant.pruningGuidance} · Season focus: ${seasonLabel}.` },
    ],
    fruit: [
      { phase: 'Day 1 · Container Foundation', window: 'Day 1', action: `Plant graft union cleanly above soil line in ${plant.potSizeInches}; avoid burying stem collar.` },
      { phase: 'Weeks 1–2 · Root Settling', window: 'Days 2–14', action: 'Deep infrequent soakings; keep foliage dry in evening to avoid leaf spot.' },
      { phase: 'Month 1–2 · Canopy Shape', window: 'Weeks 3–8', action: `${plant.pruningGuidance} · Top-dress with compost + neem cake.` },
      { phase: 'Fruiting Cycle · Steady Moisture', window: 'Ongoing', action: `${plant.feedingGuidance} · Season focus: ${seasonLabel}.` },
    ],
    flower: [
      { phase: 'Day 1 · Root Ball Release', window: 'Day 1', action: `Gently tease nursery root ball and pot into ${plant.potSizeInches} with airy compost blend.` },
      { phase: 'Week 1 · Sun Placement', window: 'Days 2–7', action: `Position for ${plant.sunlightHoursText}; remove any damaged transit leaves.` },
      { phase: 'Weeks 2–4 · Bud Trigger', window: 'Days 10–28', action: `Deadhead spent blooms right above a 5-leaf node; ${plant.feedingGuidance}` },
      { phase: 'Ongoing · Repeat Flush', window: 'Day 30+', action: `Inspect buds weekly for thrips/mealybugs · Season focus: ${seasonLabel}.` },
    ],
    climber: [
      { phase: 'Day 1 · Trellis & Soil Setup', window: 'Day 1', action: `Anchor coir pole or railing mesh before planting in ${plant.potSizeInches} to protect young roots.` },
      { phase: 'Weeks 1–2 · Tendril Training', window: 'Days 2–14', action: 'Tie main runner loosely every 15 cm with soft cotton twine.' },
      { phase: 'Weeks 3–4 · Lateral Branching', window: 'Days 15–30', action: `${plant.pruningGuidance} · Mist aerial roots gently in dry afternoons.` },
      { phase: 'Ongoing · Canopy Control', window: 'Day 35+', action: `${plant.feedingGuidance} · Season focus: ${seasonLabel}.` },
    ],
    ornamental: [
      { phase: 'Day 1 · Drainage-First Potting', window: 'Day 1', action: `Pot into ${plant.potSizeInches} with extra sand/perlite; wait 24h before first light soak if roots were trimmed.` },
      { phase: 'Weeks 1–2 · Light Calibration', window: 'Days 2–14', action: `Match spot to ${plant.sunlightHoursText}; rotate pot 90° weekly for balanced leaves.` },
      { phase: 'Monthly · Dust Wipe & Check', window: 'Monthly', action: 'Wipe broad leaves with a damp cloth for photosynthesis and inspect for scale.' },
      { phase: 'Seasonal · Light Feed', window: 'Ongoing', action: `${plant.feedingGuidance} · Season focus: ${seasonLabel}.` },
    ],
  };

  return byCategory[plant.category] ?? byCategory.ornamental;
}

export function buildPlantingBlueprint(
  plant: PlantRecord,
  weather: WeatherContext | null,
  space?: GardenSpace
): PlantingBlueprint {
  const soil = deriveSoilRecipe(plant);
  const water = inferWaterLimitSpec(plant, weather, space);
  const season = getCurrentIndianSeason();

  const idealWindow =
    plant.minSunHours >= 5
      ? '8:00 AM – 2:30 PM direct sky'
      : plant.minSunHours >= 3
        ? '7:30 AM – 11:30 AM gentle morning sun'
        : 'All-day bright filtered sky (no harsh noon glare)';

  const idealAspect =
    plant.minSunHours >= 5
      ? 'South or West-facing balcony / open terrace'
      : plant.minSunHours >= 3
        ? 'East-facing balcony or bright railing'
        : 'North window, shaded verandah, or indoor bright wall';

  let spaceLightFit = 'Select a growing space to compare exact sun hours.';
  if (space) {
    if (space.estimatedHours >= plant.minSunHours && space.estimatedHours <= plant.maxSunHours + 2) {
      spaceLightFit = `${space.name} (${space.estimatedHours}h/day) fits this plant's ${plant.minSunHours}–${plant.maxSunHours}h target well.`;
    } else if (space.estimatedHours < plant.minSunHours) {
      spaceLightFit = `${space.name} gets ~${space.estimatedHours}h/day — ${(plant.minSunHours - space.estimatedHours).toFixed(1)}h less than target; place on the brightest outer edge.`;
    } else {
      spaceLightFit = `${space.name} gets ~${space.estimatedHours}h/day — add afternoon shade net or set slightly inward from harsh noon sun.`;
    }
  }

  return {
    soilRecipe: soil.layers,
    soilPhRange: soil.phRange,
    drainageRule: soil.drainageRule,
    sunlightMin: plant.minSunHours,
    sunlightMax: plant.maxSunHours,
    idealWindow,
    idealAspect,
    spaceLightFit,
    baseWaterDays: water.baseDays,
    adjustedWaterDays: water.adjustedDays,
    moistureTriggerCm: water.moistureTriggerCm,
    waterVolumeGuide: water.waterVolumeGuide,
    waterLimitRule: water.waterLimitRule,
    weatherActionToday: water.weatherActionToday,
    milestones: getMilestonesForCategory(plant, season),
    dailyChecklist: [
      `Touch test soil ${water.moistureTriggerCm} cm deep before watering (${water.adjustedDays}d live cycle).`,
      `Confirm pot receives ${plant.minSunHours}–${plant.maxSunHours}h ${plant.sunlight[0].replace('_', ' ')}.`,
      `Inspect underside of 2–3 new leaves for spots or pests (${plant.commonPests ?? 'aphids, mites'}).`,
    ],
  };
}

export function generateDailyGardenBriefing(
  userPlants: UserPlant[],
  spaces: GardenSpace[],
  weather: WeatherContext | null
): DailyPlantBrief[] {
  const today = todayIso();
  const activePlants = userPlants.filter((p) => p.status !== 'removed');

  const briefs: DailyPlantBrief[] = activePlants.map((up) => {
    const species = VERIFIED_PLANTS.find((vp) => vp.id === up.plantId) ?? up.customSpecies;
    const space = spaces.find((s) => s.id === up.spaceId);

    const lastWaterIso = up.lastWatered || up.dateAdded || today;
    const daysSinceWatered = daysBetweenIso(lastWaterIso, today);

    const fallbackSpecies: PlantRecord = species ?? {
      id: up.plantId,
      commonName: up.nickname,
      localNames: { kn: '-', hi: '-' },
      scientificName: 'Plantae',
      family: 'Plantae',
      category: 'ornamental',
      shortSummary: up.notes,
      suitableSpaces: ['balcony'],
      sunlight: ['partial_sun'],
      sunlightHoursText: '3–5 hrs morning sun',
      minSunHours: 3,
      maxSunHours: 5,
      waterNeed: 'moderate',
      maintenance: 'moderate',
      seasons: ['year_round'],
      potSizeInches: up.potSize,
      soilMix: 'Well-draining compost blend',
      drainageCaution: 'Keep drain holes clear.',
      matureSpreadCm: 45,
      verticalSuitable: false,
      wateringGuidance: 'Water only when top 3 cm of soil is dry.',
      feedingGuidance: 'Monthly vermicompost top-dress.',
      pruningGuidance: 'Trim dry leaves neatly.',
      propagation: 'Stem cuttings',
      defaultWaterIntervalDays: 3,
      benefits: {},
      pollinatorFriendly: true,
      petSafe: true,
      precautions: 'Check drainage before watering.',
      evidenceStatus: 'Partially verified',
      sourceName: 'Garden log',
      dateChecked: today,
      validatedRegions: ['India'],
      regionalNotes: '',
      accentColor: '#176437',
      illustrationKey: 'generic_herb',
    };

    const waterSpec = inferWaterLimitSpec(fallbackSpecies, weather, space);
    const daysUntilNextWater = waterSpec.adjustedDays - daysSinceWatered;

    const isOutdoor = !space || space.type === 'balcony' || space.type === 'terrace' || space.type === 'garden';
    const rainSkip = (weather?.precipitationMm ?? 0) >= 3 && isOutdoor;

    let urgency: DailyUpdateUrgency = 'on_track';
    let headline = `Hydrated · Next check in ${daysUntilNextWater}d`;

    if (up.status === 'needs_attention') {
      urgency = 'action_now';
      headline = `Flagged for attention · Inspect soil & leaves today`;
    } else if (rainSkip) {
      urgency = 'rain_skip';
      headline = `Rain active (${weather?.precipitationMm} mm) · Skip outdoor watering today`;
    } else if (daysUntilNextWater <= 0) {
      urgency = daysUntilNextWater < 0 ? 'action_now' : 'check_today';
      headline =
        daysUntilNextWater < 0
          ? `Water check overdue by ${Math.abs(daysUntilNextWater)}d (${daysSinceWatered}d since last water)`
          : `Moisture check due today (${daysSinceWatered}d since last water)`;
    }

    const hydrationMeterPct = Math.max(
      12,
      Math.min(100, Math.round(((waterSpec.adjustedDays - Math.min(daysSinceWatered, waterSpec.adjustedDays)) / waterSpec.adjustedDays) * 100))
    );

    const cueRotation = [
      `Light target: ${fallbackSpecies.sunlightHoursText}`,
      `Soil guard: trigger at ${waterSpec.moistureTriggerCm} cm dry depth`,
      fallbackSpecies.pruningGuidance,
      fallbackSpecies.feedingGuidance,
    ];
    const dayIndex = new Date().getDate() + up.nickname.length;
    const dailyCareCue = cueRotation[dayIndex % cueRotation.length] || fallbackSpecies.wateringGuidance;

    return {
      userPlant: up,
      species,
      space,
      daysSinceWatered,
      adjustedIntervalDays: waterSpec.adjustedDays,
      daysUntilNextWater,
      urgency,
      headline,
      moistureLimitTip: `${waterSpec.waterVolumeGuide} · Max limit every ${waterSpec.adjustedDays}d`,
      dailyCareCue,
      hydrationMeterPct,
    };
  });

  const priority: Record<DailyUpdateUrgency, number> = {
    action_now: 0,
    check_today: 1,
    rain_skip: 2,
    on_track: 3,
  };

  return briefs.sort((a, b) => priority[a.urgency] - priority[b.urgency]);
}
