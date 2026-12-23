import { useMemo, useState } from 'react';
import {
  Sparkles,
  Camera,
  Stethoscope,
  Sprout,
  Droplets,
  Scissors,
  Leaf,
  CloudSun,
  ArrowRight,
  Info,
  Wind,
  Clock,
  LayoutGrid,
  CheckCircle2,
  Flame,
  Search,
  Sun,
  CalendarCheck2,
} from 'lucide-react';
import type {
  CareTask,
  GardenSpace,
  JournalEntry,
  PlantRecord,
  UserPlant,
  UserProfile,
  WeatherContext,
} from '../types/urbanroot';
import { calculateGreenScore, getCurrentIndianSeason } from '../utils/gardenStore';
import { generateDailyGardenBriefing } from '../utils/plantBlueprint';
import type { TranslationPack } from '../data/translations';
import { URBAN_STARTER_KITS, type StarterKit } from '../data/genzPacks';
import { VERIFIED_PLANTS } from '../data/plants';
import { BalconyHeroIllustration } from './BalconyHeroBanner';
import { BotanicalDivider, LeafCornerAccent } from './BotanicalDecor';
import { PlantIllustration } from './PlantIllustration';

export type AppSection =
  | 'dashboard'
  | 'discover'
  | 'recommender'
  | 'spacePlanner'
  | 'identify'
  | 'plantDoctor'
  | 'careCalendar'
  | 'myGarden'
  | 'community'
  | 'learn'
  | 'settings';

interface DashboardViewProps {
  profile: UserProfile;
  spaces: GardenSpace[];
  userPlants: UserPlant[];
  tasks: CareTask[];
  journal: JournalEntry[];
  weather: WeatherContext | null;
  weatherLoading: boolean;
  t: TranslationPack;
  onNavigate: (section: AppSection) => void;
  onSelectStarterKit: (kit: StarterKit) => void;
  onOpenPlant: (plant: PlantRecord) => void;
  onWaterPlantToday: (userPlantId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onPostponeTask: (taskId: string) => void;
  onDismissTask: (taskId: string) => void;
}

export function DashboardView({
  profile,
  spaces,
  userPlants,
  tasks,
  journal,
  weather,
  weatherLoading,
  t,
  onNavigate,
  onSelectStarterKit,
  onOpenPlant,
  onWaterPlantToday,
  onCompleteTask,
  onPostponeTask,
  onDismissTask,
}: DashboardViewProps) {
  const [showFormula, setShowFormula] = useState(false);
  const [blueprintSearch, setBlueprintSearch] = useState('');
  const [wateredFlashId, setWateredFlashId] = useState<string | null>(null);

  const greenScore = calculateGreenScore(spaces, userPlants, tasks);
  const activePlants = userPlants.filter((p) => p.status !== 'removed');
  const openTasks = tasks.filter((task) => !task.completed && !task.dismissed).slice(0, 4);
  const completedCount = tasks.filter((tk) => tk.completed).length;
  const careStreakDays = completedCount + journal.length;
  const season = getCurrentIndianSeason();

  const dailyBriefing = useMemo(
    () => generateDailyGardenBriefing(userPlants, spaces, weather),
    [userPlants, spaces, weather]
  );

  const dueTodayCount = dailyBriefing.filter(
    (b) => b.urgency === 'action_now' || b.urgency === 'check_today'
  ).length;

  const quickBlueprintMatches = useMemo(() => {
    const q = blueprintSearch.trim().toLowerCase();
    if (!q) return VERIFIED_PLANTS.slice(0, 4);
    return VERIFIED_PLANTS.filter(
      (p) =>
        p.commonName.toLowerCase().includes(q) ||
        p.scientificName.toLowerCase().includes(q) ||
        p.localNames.hi.toLowerCase().includes(q) ||
        p.localNames.kn.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [blueprintSearch]);

  const handleQuickWater = (userPlantId: string) => {
    onWaterPlantToday(userPlantId);
    setWateredFlashId(userPlantId);
    setTimeout(() => setWateredFlashId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Top Bento Hero Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden plant-card min-h-[212px] flex flex-col justify-between">
          <div className="absolute inset-0">
            <BalconyHeroIllustration className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--plant-surface)]/95 via-[var(--plant-surface)]/84 to-transparent" />
          </div>
          <div className="relative z-10 p-6 flex flex-col justify-between h-full">
            <div>
              <p className="text-xs font-semibold text-[var(--plant-primary)]">
                {profile.city} · <span className="capitalize">{season}</span> Season ·{' '}
                <span className="font-mono tabular-nums">{activePlants.length}</span> active plants ·{' '}
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[var(--plant-ink)]">
                  <Flame className="w-3.5 h-3.5 text-[#D97706]" />
                  {careStreakDays} care check-ins
                </span>
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--plant-ink)] tracking-tight text-balance">
                {profile.name.trim()
                  ? `${t.dashboard.greetingPrefix}, ${profile.name.trim()}`
                  : t.dashboard.greetingPrefix}{' '}
                — ready to grow?
              </h1>
              <p className="mt-1.5 text-sm text-[var(--plant-muted)] max-w-lg leading-relaxed">
                Pick any plant to get exact soil mix ratios, sunlight windows, strict watering limits, and live daily updates tuned to your weather.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--plant-accent-ink)] bg-[var(--plant-accent)] hover:bg-[var(--plant-accent-hover)] rounded-xl transition-colors whitespace-nowrap shadow-sm"
              >
                <Sprout className="w-3.5 h-3.5" />
                Explore Plant Blueprints
              </button>
              <button
                type="button"
                onClick={() => onNavigate('spacePlanner')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-xl transition-colors whitespace-nowrap shadow-sm"
              >
                Analyze My Space <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Botanical Green Score Card */}
        <div className="lg:col-span-5 relative overflow-hidden rounded-3xl plant-sidebar-bg text-white p-6 flex flex-col justify-between shadow-md">
          <div className="absolute -top-2 -right-2 text-[var(--plant-accent)] pointer-events-none">
            <LeafCornerAccent className="w-32 h-32" />
          </div>
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[var(--plant-accent)] text-[var(--plant-accent-ink)] flex items-center justify-center shrink-0 shadow-sm">
              <Leaf className="w-8 h-8" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--plant-accent)]">{t.dashboard.greenScoreTitle}</p>
                <button
                  type="button"
                  onClick={() => setShowFormula((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-white/90 hover:text-white underline underline-offset-2 whitespace-nowrap"
                >
                  <Info className="w-3 h-3" />
                  {showFormula ? 'Hide math' : 'See math'}
                </button>
              </div>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-4xl font-bold font-mono tabular-nums tracking-tight">
                  {greenScore.total}
                </span>
                <span className="text-base font-medium text-[var(--plant-sidebar-muted)] font-mono">/100</span>
              </div>
              <p className="text-xs text-[var(--plant-sidebar-text)] mt-0.5">{greenScore.label}</p>
            </div>
          </div>

          {showFormula ? (
            <div className="relative z-10 mt-4 pt-3.5 border-t border-white/20 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[var(--plant-sidebar-muted)]">Space use</span>
                <span className="font-mono tabular-nums">{greenScore.spaceUseScore}/25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--plant-sidebar-muted)]">Diversity</span>
                <span className="font-mono tabular-nums">{greenScore.diversityScore}/25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--plant-sidebar-muted)]">Care routine</span>
                <span className="font-mono tabular-nums">{greenScore.careConsistencyScore}/25</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--plant-sidebar-muted)]">Survival</span>
                <span className="font-mono tabular-nums">{greenScore.survivalScore}/25</span>
              </div>
            </div>
          ) : (
            <p className="relative z-10 mt-4 pt-3 border-t border-white/15 text-[11px] text-[var(--plant-sidebar-muted)]">
              {t.dashboard.greenScoreSubtitle}
            </p>
          )}
        </div>
      </section>

      {/* Instant Planting Blueprint Launcher */}
      <section className="plant-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--plant-ink)]">
              Planting Blueprint Studio — Pick Any Plant
            </h2>
            <p className="text-xs text-[var(--plant-muted)] mt-0.5">
              Tap any plant below for full soil mix percentages, pH, sunlight window, water limit, and weekly growth plan.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full md:w-80">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--plant-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={blueprintSearch}
                onChange={(e) => setBlueprintSearch(e.target.value)}
                placeholder="Search Tulsi, Tomato, Rose, Aloe…"
                className="w-full pl-9 pr-3 py-2 text-xs border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--plant-primary)]/25"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="px-3 py-2 text-xs font-semibold text-[var(--plant-primary)] border border-[var(--plant-border)] hover:border-[var(--plant-primary)] rounded-xl whitespace-nowrap"
            >
              All 446K+ →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickBlueprintMatches.map((plant) => (
            <button
              key={plant.id}
              type="button"
              onClick={() => onOpenPlant(plant)}
              className="text-left rounded-xl plant-card-soft hover:border-[var(--plant-primary)] p-3 flex items-center gap-3 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-[var(--plant-border-soft)] bg-white shrink-0">
                <PlantIllustration illustrationKey={plant.illustrationKey} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[var(--plant-ink)] truncate">
                  {plant.commonName.split('(')[0].trim()}
                </p>
                <p className="text-[11px] text-[var(--plant-muted)] font-mono tabular-nums mt-0.5 truncate">
                  {plant.minSunHours}–{plant.maxSunHours}h sun · Water /{plant.defaultWaterIntervalDays}d
                </p>
                <p className="text-[11px] font-semibold text-[var(--plant-primary)] mt-0.5">
                  Open Blueprint →
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Today's Live Daily Updates Briefing */}
      <section className="plant-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--plant-ink)] flex items-center gap-2">
              <CalendarCheck2 className="w-4 h-4 text-[var(--plant-primary)]" />
              Today’s Daily Plant Updates
            </h2>
            <p className="text-xs text-[var(--plant-muted)] mt-0.5">
              Live hydration tracking & moisture guardrails adjusted for {weather?.city ?? profile.city} ({weather ? `${weather.temperatureC}°C, ${weather.precipitationMm} mm rain` : 'loading weather'}).
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono tabular-nums shrink-0">
            <span className="font-semibold text-[var(--plant-primary)]">
              {dueTodayCount} need check today
            </span>
            <button
              type="button"
              onClick={() => onNavigate('myGarden')}
              className="font-sans font-semibold text-[var(--plant-primary)] hover:underline whitespace-nowrap"
            >
              My Garden →
            </button>
          </div>
        </div>

        {dailyBriefing.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface-tint)]/50 space-y-2">
            <p className="text-sm font-semibold text-[var(--plant-ink)]">No active plants tracked yet</p>
            <p className="text-xs text-[var(--plant-muted)]">
              Pick any plant blueprint to start receiving live daily watering limits and care reminders.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {dailyBriefing.slice(0, 4).map((brief) => {
              const flashed = wateredFlashId === brief.userPlant.id;
              const statusTone =
                brief.urgency === 'action_now'
                  ? 'text-[#DC2626]'
                  : brief.urgency === 'check_today'
                    ? 'text-[#B45309]'
                    : brief.urgency === 'rain_skip'
                      ? 'text-[#0284C7]'
                      : 'text-[var(--plant-primary)]';

              return (
                <div
                  key={brief.userPlant.id}
                  className="rounded-xl plant-card-soft p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-[var(--plant-border-soft)] bg-white shrink-0 flex items-center justify-center">
                      {brief.species ? (
                        <PlantIllustration illustrationKey={brief.species.illustrationKey} />
                      ) : (
                        <Sprout className="w-5 h-5 text-[var(--plant-primary)]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-bold text-[var(--plant-ink)] truncate">
                          {brief.userPlant.nickname}
                        </p>
                        <span className="text-[11px] font-mono tabular-nums text-[var(--plant-muted)] shrink-0">
                          {brief.space?.name ?? 'Garden'}
                        </span>
                      </div>
                      <p className={`text-xs font-semibold ${statusTone}`}>{brief.headline}</p>
                      <p className="text-[11px] text-[var(--plant-muted)]">{brief.moistureLimitTip}</p>
                      <p className="text-[11px] text-[var(--plant-ink)]/85 pt-0.5 flex items-center gap-1">
                        <Sun className="w-3 h-3 text-[#D97706] shrink-0" />
                        <span className="truncate">{brief.dailyCareCue}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[var(--plant-border-soft)] flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="w-full h-1.5 bg-[var(--plant-canvas-deep)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--plant-primary)] rounded-full transition-all"
                          style={{ width: `${brief.hydrationMeterPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {brief.species && (
                        <button
                          type="button"
                          onClick={() => onOpenPlant(brief.species!)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-[var(--plant-ink)] border border-[var(--plant-border)] bg-white hover:border-[var(--plant-primary)] rounded-lg whitespace-nowrap"
                        >
                          Blueprint
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleQuickWater(brief.userPlant.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-lg whitespace-nowrap"
                      >
                        <Droplets className="w-3 h-3" />
                        {flashed ? 'Logged!' : 'Watered Today'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <BotanicalDivider label="Curated Setups" />

      {/* Starter Setups */}
      <section aria-labelledby="starter-kits-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="starter-kits-heading" className="text-lg font-semibold text-[var(--plant-ink)]">
              Starter Setups for Real Urban Living
            </h2>
            <p className="text-xs text-[var(--plant-muted)]">
              Pick a lifestyle kit to load tailored recommendations & honest sunlight math
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="text-xs font-semibold text-[var(--plant-primary)] hover:underline whitespace-nowrap"
          >
            All {VERIFIED_PLANTS.length} Indian Plants + Live Registry →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {URBAN_STARTER_KITS.map((kit) => {
            const plantNames = kit.plantIds
              .map((id) => VERIFIED_PLANTS.find((p) => p.id === id)?.commonName.split('(')[0].trim())
              .filter(Boolean)
              .join(' · ');

            return (
              <button
                key={kit.id}
                type="button"
                onClick={() => onSelectStarterKit(kit)}
                className="text-left plant-card hover:border-[var(--plant-primary)] rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all active:scale-[0.99]"
              >
                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono tabular-nums text-[var(--plant-muted)]">
                    {kit.estimatedBudgetInr} <span aria-hidden="true">·</span>{' '}
                    <span className="font-sans font-semibold text-[var(--plant-primary)]">
                      {kit.spaceType}
                    </span>
                  </p>
                  <h3 className="text-sm font-bold text-[var(--plant-ink)]">{kit.title}</h3>
                  <p className="text-xs text-[var(--plant-muted)] leading-relaxed">{kit.vibeLine}</p>
                </div>

                <div className="pt-2.5 border-t border-[var(--plant-border-soft)] flex items-center justify-between gap-2 text-[11px] text-[var(--plant-primary)] font-semibold">
                  <span className="truncate">{plantNames}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Action Tiles + Weather + Upcoming Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="grid grid-cols-2 gap-3.5">
            {[
              {
                id: 'recommender' as AppSection,
                label: t.nav.recommender,
                sub: 'Space-first match',
                icon: Sparkles,
                bg: 'bg-[#ECFCCB]',
                fg: 'text-[#3F6212]',
              },
              {
                id: 'identify' as AppSection,
                label: t.nav.identify,
                sub: 'Snap & check species',
                icon: Camera,
                bg: 'bg-[#E0F2FE]',
                fg: 'text-[#0369A1]',
              },
              {
                id: 'plantDoctor' as AppSection,
                label: t.nav.plantDoctor,
                sub: 'Safe symptom triage',
                icon: Stethoscope,
                bg: 'bg-[#FEF3C7]',
                fg: 'text-[#B45309]',
              },
              {
                id: 'myGarden' as AppSection,
                label: t.nav.myGarden,
                sub: 'Snapshots & journal',
                icon: Sprout,
                bg: 'bg-[#DCFCE7]',
                fg: 'text-[#15803D]',
              },
            ].map((tile) => {
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onNavigate(tile.id)}
                  className="plant-card hover:border-[var(--plant-primary)] rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-1.5 min-h-[116px] transition-all active:scale-[0.99]"
                >
                  <div className={`w-10 h-10 rounded-xl ${tile.bg} ${tile.fg} flex items-center justify-center mb-1`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-bold text-[var(--plant-ink)]">{tile.label}</span>
                  <span className="text-[11px] text-[var(--plant-muted)]">{tile.sub}</span>
                </button>
              );
            })}
          </div>

          <div className="plant-card rounded-2xl p-5 space-y-3 relative overflow-hidden">
            <div className="absolute -bottom-3 -right-3 text-[var(--plant-primary)] opacity-50 pointer-events-none">
              <LeafCornerAccent className="w-24 h-24 rotate-180" />
            </div>
            <div className="relative z-10 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--plant-ink)] flex items-center gap-2">
                <CloudSun className="w-4 h-4 text-[var(--plant-primary)]" />
                {t.dashboard.localWeather}
              </h2>
              <span className="text-[11px] font-mono tabular-nums text-[var(--plant-muted)]">
                {weather
                  ? new Date(weather.fetchedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : '--:--'}
              </span>
            </div>

            {weatherLoading ? (
              <div className="relative z-10 space-y-2">
                <div className="h-5 bg-[var(--plant-surface-tint)] rounded w-1/2" />
                <div className="h-4 bg-[var(--plant-surface-tint)] rounded w-3/4" />
              </div>
            ) : weather ? (
              <div className="relative z-10 space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[var(--plant-ink)]">{weather.city}</p>
                    <p className="text-xs text-[var(--plant-muted)]">{weather.conditionLabel}</p>
                  </div>
                  <p className="text-2xl font-bold font-mono tabular-nums text-[var(--plant-primary)]">
                    {weather.temperatureC}°C
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 py-2 border-y border-[var(--plant-border-soft)] text-xs text-[var(--plant-muted)]">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Droplets className="w-3.5 h-3.5 text-[#0284C7]" />
                    {weather.humidityPct}%
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-[var(--plant-primary)]" />
                    {weather.precipitationMm} mm
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Wind className="w-3.5 h-3.5 text-[var(--plant-muted)]" />
                    {weather.windKmh} km/h
                  </span>
                </div>

                <p className="text-xs text-[var(--plant-ink)]/85 leading-relaxed">{weather.gardeningAdvisory}</p>
                <p className="text-[11px] text-[var(--plant-muted)]">Source: {weather.source}</p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Upcoming Tasks + Growing Spaces */}
        <div className="lg:col-span-7 space-y-5">
          <div className="plant-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-[var(--plant-ink)]">{t.dashboard.upcomingTasks}</h2>
              <button
                type="button"
                onClick={() => onNavigate('careCalendar')}
                className="text-xs font-semibold text-[var(--plant-primary)] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {openTasks.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface-tint)]/50">
                <CheckCircle2 className="w-7 h-7 text-[var(--plant-primary)] mx-auto mb-2" />
                <p className="text-sm font-medium text-[var(--plant-ink)]">Zero overdue checks right now</p>
                <p className="text-xs text-[var(--plant-muted)] mt-1">
                  Open Care Calendar to review completed check-ins or schedule a custom reminder.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {openTasks.map((task) => {
                  const Icon =
                    task.type === 'water'
                      ? Droplets
                      : task.type === 'prune'
                        ? Scissors
                        : Leaf;
                  const iconTone =
                    task.type === 'water'
                      ? 'bg-[#E0F2FE] text-[#0284C7]'
                      : task.type === 'prune'
                        ? 'bg-[#FEF2F2] text-[#DC2626]'
                        : 'bg-[#DCFCE7] text-[#15803D]';

                  return (
                    <div
                      key={task.id}
                      className="rounded-xl plant-card-soft p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-full ${iconTone} flex items-center justify-center shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--plant-ink)] truncate">
                            {task.title}
                          </p>
                          <p className="text-xs text-[var(--plant-muted)] mt-0.5">
                            {task.plantName} · {task.spaceName} ·{' '}
                            <span className="font-mono tabular-nums">{task.dueDate}</span>
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onCompleteTask(task.id)}
                          className="px-3 py-1.5 text-xs font-semibold bg-[var(--plant-primary)] text-white hover:bg-[var(--plant-primary-hover)] rounded-lg whitespace-nowrap transition-colors"
                        >
                          {t.actions.markDone}
                        </button>
                        <button
                          type="button"
                          onClick={() => onPostponeTask(task.id)}
                          className="px-2.5 py-1.5 text-xs font-medium border border-[var(--plant-border)] bg-[var(--plant-surface)] text-[var(--plant-ink)] hover:bg-[var(--plant-surface-tint)] rounded-lg whitespace-nowrap transition-colors"
                        >
                          {t.actions.postpone}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDismissTask(task.id)}
                          className="px-2 py-1.5 text-xs text-[var(--plant-muted)] hover:text-[var(--plant-ink)] whitespace-nowrap"
                        >
                          {t.actions.notNeeded}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="plant-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[var(--plant-ink)]">{t.dashboard.savedSpaces}</h2>
              <button
                type="button"
                onClick={() => onNavigate('spacePlanner')}
                className="text-xs font-semibold text-[var(--plant-primary)] hover:underline"
              >
                Open Space Planner
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {spaces.map((sp) => {
                const count = activePlants.filter((p) => p.spaceId === sp.id).length;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => onNavigate('spacePlanner')}
                    className="text-left rounded-xl plant-card-soft hover:border-[var(--plant-primary)] p-4 transition-colors"
                  >
                    <p className="text-sm font-semibold text-[var(--plant-ink)]">{sp.name}</p>
                    <p className="text-xs text-[var(--plant-muted)] mt-1">
                      {sp.type} · {sp.dimensionsText} · {sp.estimatedHours}h sun
                    </p>
                    <p className="text-xs font-semibold text-[var(--plant-primary)] font-mono tabular-nums mt-2">
                      {count} active plants
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
