import { useState } from 'react';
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
} from 'lucide-react';
import type {
  CareTask,
  GardenSpace,
  JournalEntry,
  UserPlant,
  UserProfile,
  WeatherContext,
} from '../types/urbanroot';
import { calculateGreenScore } from '../utils/gardenStore';
import type { TranslationPack } from '../data/translations';
import { URBAN_STARTER_KITS, type StarterKit } from '../data/genzPacks';
import { VERIFIED_PLANTS } from '../data/plants';
import { BalconyHeroIllustration } from './BalconyHeroBanner';
import { BotanicalDivider, LeafCornerAccent } from './BotanicalDecor';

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
  onCompleteTask,
  onPostponeTask,
  onDismissTask,
}: DashboardViewProps) {
  const [showFormula, setShowFormula] = useState(false);

  const greenScore = calculateGreenScore(spaces, userPlants, tasks);
  const activePlants = userPlants.filter((p) => p.status !== 'removed');
  const openTasks = tasks.filter((task) => !task.completed && !task.dismissed).slice(0, 4);
  const completedCount = tasks.filter((tk) => tk.completed).length;
  const careStreakDays = completedCount + journal.length;

  return (
    <div className="space-y-6">
      {/* Top Bento Hero Row: Balcony Greeting + Vibrant Green Score & Rhythm */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative rounded-3xl overflow-hidden plant-card min-h-[208px] flex flex-col justify-between">
          <div className="absolute inset-0">
            <BalconyHeroIllustration className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--plant-surface)]/95 via-[var(--plant-surface)]/82 to-transparent" />
          </div>
          <div className="relative z-10 p-6 flex flex-col justify-between h-full">
            <div>
              <p className="text-xs font-semibold text-[var(--plant-primary)]">
                {profile.city} · {spaces.length} {spaces.length === 1 ? 'space' : 'spaces'} ·{' '}
                <span className="font-mono tabular-nums">{activePlants.length}</span> plants ·{' '}
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[var(--plant-ink)]">
                  <Flame className="w-3.5 h-3.5 text-[#D97706]" />
                  {careStreakDays} care check-ins
                </span>
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--plant-ink)] tracking-tight text-balance">
                {t.dashboard.greetingPrefix}, {profile.name} — ready to grow?
              </h1>
              <p className="mt-1.5 text-sm text-[var(--plant-muted)] max-w-md leading-relaxed">
                Zero guesswork before you buy a pot. Match plants to your real balcony or PG sunlight, track growth, and check symptoms safely.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('spacePlanner')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--plant-accent-ink)] bg-[var(--plant-accent)] hover:bg-[var(--plant-accent-hover)] rounded-xl transition-colors whitespace-nowrap shadow-sm"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Analyze My Space
              </button>
              <button
                type="button"
                onClick={() => onNavigate('recommender')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-xl transition-colors whitespace-nowrap shadow-sm"
              >
                Find Plants That Survive <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Vibrant Botanical Green Score Card with Corner Foliage */}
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

      <BotanicalDivider label="Curated Setups" />

      {/* Gen-Z Urban Starter Kits ("Pick Your Living Setup") */}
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
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[var(--plant-muted)]">
                    <span>{kit.estimatedBudgetInr}</span>
                    <span className={`px-2 py-0.5 rounded-md font-sans font-semibold text-[#0F291A] ${kit.accentBg}`}>
                      {kit.spaceType}
                    </span>
                  </div>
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

      {/* Main Content Grid: 2x2 Quick Action Tiles + Weather + Upcoming Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 2x2 Quick Action Grid + Local Weather */}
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
              <div className="relative z-10 space-y-2 animate-pulse">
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

        {/* Right Column: Upcoming Tasks + Growing Spaces */}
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
