import { useEffect, useState } from 'react';
import {
  Home,
  Compass,
  Sparkles,
  LayoutGrid,
  Camera,
  Stethoscope,
  Calendar,
  Sprout,
  Users,
  BookOpen,
  Settings,
  MessageCircle,
  Menu,
  X,
  Leaf,
} from 'lucide-react';
import type {
  CareTask,
  CommunityTipPost,
  GardenSpace,
  JournalEntry,
  LanguageCode,
  PlantRecord,
  PlantStatus,
  PlantTheme,
  UserPlant,
  UserProfile,
  WeatherContext,
} from './types/urbanroot';
import { INITIAL_COMMUNITY_POSTS } from './data/nurseriesAndLearn';
import { VERIFIED_PLANTS } from './data/plants';
import { TRANSLATIONS } from './data/translations';
import {
  DEFAULT_CARE_TASKS,
  DEFAULT_JOURNAL,
  DEFAULT_PROFILE,
  DEFAULT_SPACES,
  DEFAULT_USER_PLANTS,
  todayIso,
} from './utils/gardenStore';
import { DashboardView, type AppSection } from './components/DashboardView';
import { DiscoverView } from './components/DiscoverView';
import { RecommenderView } from './components/RecommenderView';
import { SpacePlannerView } from './components/SpacePlannerView';
import { IdentifyPlantView, PlantDoctorView } from './components/PlantToolsView';
import { CareCalendarView, VirtualGardenView } from './components/CareAndGardenView';
import {
  CommunityAndNurseryView,
  LearnView,
  SettingsView,
} from './components/CommunityLearnSettingsView';
import { PlantDetailModal } from './components/PlantDetailModal';
import { AssistantDrawer } from './components/AssistantDrawer';
import { SidebarVineMotif } from './components/BotanicalDecor';
import type { StarterKit } from './data/genzPacks';

const STORAGE_KEY = 'urbanroot_state_v1';

interface PersistedState {
  profile: UserProfile;
  spaces: GardenSpace[];
  userPlants: UserPlant[];
  tasks: CareTask[];
  journal: JournalEntry[];
  communityPosts: CommunityTipPost[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const rawName = typeof parsed.profile?.name === 'string' ? parsed.profile.name.trim() : '';
      const legacyDefault = atob('eWFzZWVu');
      const sanitizedName = rawName.toLowerCase() === legacyDefault ? DEFAULT_PROFILE.name : rawName;
      return {
        profile: {
          ...DEFAULT_PROFILE,
          ...(parsed.profile ?? {}),
          name: sanitizedName || DEFAULT_PROFILE.name,
        },
        spaces: Array.isArray(parsed.spaces) && parsed.spaces.length > 0 ? parsed.spaces : DEFAULT_SPACES,
        userPlants: Array.isArray(parsed.userPlants) ? parsed.userPlants : DEFAULT_USER_PLANTS,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_CARE_TASKS,
        journal: Array.isArray(parsed.journal) ? parsed.journal : DEFAULT_JOURNAL,
        communityPosts:
          Array.isArray(parsed.communityPosts) && parsed.communityPosts.length > 0
            ? parsed.communityPosts
            : INITIAL_COMMUNITY_POSTS,
      };
    }
  } catch {
    // Fallback to defaults if storage unavailable
  }
  return {
    profile: DEFAULT_PROFILE,
    spaces: DEFAULT_SPACES,
    userPlants: DEFAULT_USER_PLANTS,
    tasks: DEFAULT_CARE_TASKS,
    journal: DEFAULT_JOURNAL,
    communityPosts: INITIAL_COMMUNITY_POSTS,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [activeSpaceId, setActiveSpaceId] = useState<string>(
    state.spaces[0]?.id ?? DEFAULT_SPACES[0].id
  );
  const [selectedPlant, setSelectedPlant] = useState<PlantRecord | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeStarterKit, setActiveStarterKit] = useState<StarterKit | null>(null);

  const [weather, setWeather] = useState<WeatherContext | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const plantTheme: PlantTheme = state.profile.plantTheme ?? 'canopy';

  useEffect(() => {
    document.documentElement.setAttribute('data-plant-theme', plantTheme);
  }, [plantTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    let cancelled = false;
    setWeatherLoading(true);
    fetch(`/api/weather?city=${encodeURIComponent(state.profile.city)}`)
      .then((r) => r.json())
      .then((data: WeatherContext) => {
        if (!cancelled) setWeather(data);
      })
      .catch(() => {
        // Handled cleanly by server fallback
      })
      .finally(() => {
        if (!cancelled) setWeatherLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [state.profile.city]);

  const t = TRANSLATIONS[state.profile.language] ?? TRANSLATIONS.en;

  const navItems: Array<{ id: AppSection; label: string; icon: typeof Home }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: Home },
    { id: 'discover', label: t.nav.discover, icon: Compass },
    { id: 'recommender', label: t.nav.recommender, icon: Sparkles },
    { id: 'spacePlanner', label: t.nav.spacePlanner, icon: LayoutGrid },
    { id: 'identify', label: t.nav.identify, icon: Camera },
    { id: 'plantDoctor', label: t.nav.plantDoctor, icon: Stethoscope },
    { id: 'careCalendar', label: t.nav.careCalendar, icon: Calendar },
    { id: 'myGarden', label: t.nav.myGarden, icon: Sprout },
    { id: 'community', label: t.nav.community, icon: Users },
    { id: 'learn', label: t.nav.learn, icon: BookOpen },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  // Bottom 5 tabs matching the picture's bottom navigation bar on mobile
  const mobileBottomTabs: Array<{ id: AppSection; label: string; icon: typeof Home }> = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'myGarden', label: 'Garden', icon: Sprout },
    { id: 'careCalendar', label: 'Calendar', icon: Calendar },
    { id: 'community', label: 'Community', icon: Users },
  ];

  const handleToggleCompare = (plantId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(plantId)) return prev.filter((id) => id !== plantId);
      if (prev.length >= 3) return [...prev.slice(1), plantId];
      return [...prev, plantId];
    });
  };

  const handleAddPlantToGarden = (
    plant: PlantRecord,
    spaceId: string,
    nickname: string,
    potSize: string
  ) => {
    const nowMs = Date.now();
    const newUserPlantId = `up-${nowMs}`;
    const spaceName = state.spaces.find((s) => s.id === spaceId)?.name ?? 'My Garden';
    const today = todayIso();
    const interval = Math.max(1, plant.defaultWaterIntervalDays || 2);

    const isCurated = VERIFIED_PLANTS.some((vp) => vp.id === plant.id);

    const nextPlant: UserPlant = {
      id: newUserPlantId,
      plantId: plant.id,
      customSpecies: isCurated ? undefined : plant,
      nickname,
      spaceId,
      dateAdded: today,
      lastWatered: today,
      status: 'healthy',
      potSize,
      notes: `Planting blueprint active (${plant.soilMix} · ${plant.sunlightHoursText}).`,
    };

    const starterCheckTask: CareTask = {
      id: `t-${nowMs}-1`,
      userPlantId: newUserPlantId,
      plantName: nickname,
      spaceName,
      title: `Day 1 potting & drainage settle check for ${nickname}`,
      type: 'check',
      dueDate: today,
      completed: false,
      reason: `Placed in ${spaceName} (${potSize}); verify unobstructed drainage holes & ${plant.minSunHours}–${plant.maxSunHours}h light.`,
      conditionCheckPrompt: plant.drainageCaution || plant.wateringGuidance,
    };

    const firstWaterTask: CareTask = {
      id: `t-${nowMs}-2`,
      userPlantId: newUserPlantId,
      plantName: nickname,
      spaceName,
      title: `Topsoil dry check & water limit check (${nickname})`,
      type: 'water',
      dueDate: todayIso(interval),
      completed: false,
      reason: `Scheduled water-limit interval is every ${interval} day(s).`,
      conditionCheckPrompt: plant.wateringGuidance,
    };

    const firstFeedTask: CareTask = {
      id: `t-${nowMs}-3`,
      userPlantId: newUserPlantId,
      plantName: nickname,
      spaceName,
      title: `First organic feed / top-dress for ${nickname}`,
      type: 'feed',
      dueDate: todayIso(14),
      completed: false,
      reason: `Two-week acclimation complete; support steady foliage & bloom.`,
      conditionCheckPrompt: plant.feedingGuidance,
    };

    const starterJournal: JournalEntry = {
      id: `j-${nowMs}`,
      userPlantId: newUserPlantId,
      plantNickname: nickname,
      date: today,
      eventType: 'milestone',
      note: `Started planting blueprint in ${spaceName} (${potSize}). Soil: ${plant.soilMix}.`,
    };

    setState((prev) => ({
      ...prev,
      userPlants: [nextPlant, ...prev.userPlants],
      tasks: [starterCheckTask, firstWaterTask, firstFeedTask, ...prev.tasks],
      journal: [starterJournal, ...prev.journal],
    }));
  };

  const handleWaterPlantToday = (userPlantId: string) => {
    const today = todayIso();
    setState((prev) => {
      const targetPlant = prev.userPlants.find((p) => p.id === userPlantId);
      if (!targetPlant) return prev;
      const newEntry: JournalEntry = {
        id: `j-w-${Date.now()}`,
        userPlantId,
        plantNickname: targetPlant.nickname,
        date: today,
        eventType: 'care',
        note: `Logged daily watering & soil dryness check for ${targetPlant.nickname}.`,
      };

      return {
        ...prev,
        userPlants: prev.userPlants.map((p) =>
          p.id === userPlantId ? { ...p, lastWatered: today } : p
        ),
        tasks: prev.tasks.map((tk) =>
          tk.userPlantId === userPlantId && !tk.completed && tk.type === 'water' && tk.dueDate <= today
            ? { ...tk, completed: true }
            : tk
        ),
        journal: [newEntry, ...prev.journal],
      };
    });
  };

  const handleCompleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) => (tk.id === taskId ? { ...tk, completed: true } : tk)),
    }));
  };

  const handlePostponeTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) => {
        if (tk.id !== taskId) return tk;
        const nextDate = new Date(tk.dueDate);
        nextDate.setDate(nextDate.getDate() + 2);
        return { ...tk, dueDate: nextDate.toISOString().slice(0, 10) };
      }),
    }));
  };

  const handleDismissTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) => (tk.id === taskId ? { ...tk, dismissed: true } : tk)),
    }));
  };

  const handleAddTask = (task: CareTask) => {
    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
  };

  const handleAddSpace = (space: GardenSpace) => {
    setState((prev) => ({ ...prev, spaces: [...prev.spaces, space] }));
    setActiveSpaceId(space.id);
  };

  const handleUpdateSpace = (updated: GardenSpace) => {
    setState((prev) => ({
      ...prev,
      spaces: prev.spaces.map((s) => (s.id === updated.id ? updated : s)),
    }));
  };

  const handleDeleteSpace = (spaceId: string) => {
    setState((prev) => {
      if (prev.spaces.length <= 1) return prev;
      const remaining = prev.spaces.filter((s) => s.id !== spaceId);
      if (activeSpaceId === spaceId && remaining[0]) {
        setActiveSpaceId(remaining[0].id);
      }
      return { ...prev, spaces: remaining };
    });
  };

  const handleUpdatePlantStatus = (userPlantId: string, status: PlantStatus) => {
    setState((prev) => ({
      ...prev,
      userPlants: prev.userPlants.map((p) => (p.id === userPlantId ? { ...p, status } : p)),
    }));
  };

  const handleDeleteUserPlant = (userPlantId: string) => {
    setState((prev) => ({
      ...prev,
      userPlants: prev.userPlants.filter((p) => p.id !== userPlantId),
      tasks: prev.tasks.filter((t) => t.userPlantId !== userPlantId),
    }));
  };

  const handleAddJournalEntry = (entry: JournalEntry) => {
    setState((prev) => ({ ...prev, journal: [entry, ...prev.journal] }));
  };

  const handleAddPost = (post: CommunityTipPost) => {
    setState((prev) => ({ ...prev, communityPosts: [post, ...prev.communityPosts] }));
  };

  const handleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId ? { ...p, likes: p.likes + 1 } : p
      ),
    }));
  };

  const handleResetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      profile: DEFAULT_PROFILE,
      spaces: DEFAULT_SPACES,
      userPlants: DEFAULT_USER_PLANTS,
      tasks: DEFAULT_CARE_TASKS,
      journal: DEFAULT_JOURNAL,
      communityPosts: INITIAL_COMMUNITY_POSTS,
    });
  };

  const activeNavLabel =
    navItems.find((item) => item.id === activeSection)?.label ?? 'UrbanRoot AI';

  const SidebarContent = (
    <div className="relative flex flex-col h-full justify-between overflow-hidden">
      <div className="relative z-10 py-5 px-3 space-y-6 overflow-y-auto flex-1">
        <div className="px-3 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[var(--plant-accent)] text-[var(--plant-accent-ink)] flex items-center justify-center shrink-0 shadow-sm">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-[var(--plant-sidebar-text)] whitespace-nowrap">
            UrbanRoot AI
          </span>
        </div>

        <nav className="space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-xl transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[var(--plant-accent)] text-[var(--plant-accent-ink)] font-semibold shadow-sm'
                    : 'text-[var(--plant-sidebar-text)]/85 hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[var(--plant-accent-ink)]' : 'text-[var(--plant-sidebar-muted)]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Compact Botanical Mood Switcher + Trailing Vine */}
      <div className="relative z-10 border-t border-white/10 bg-black/15">
        <div className="px-4 pt-3 pb-2 space-y-2">
          <p className="text-[11px] font-semibold text-[var(--plant-accent)]">{t.tagline}</p>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-white/10">
            {(
              [
                { id: 'canopy', label: 'Canopy' },
                { id: 'monsoon', label: 'Monsoon' },
                { id: 'terracotta', label: 'Clay' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    profile: { ...prev.profile, plantTheme: opt.id },
                  }))
                }
                className={`flex-1 py-1 text-[10px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                  plantTheme === opt.id
                    ? 'bg-[var(--plant-accent)] text-[var(--plant-accent-ink)]'
                    : 'text-[var(--plant-sidebar-muted)] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="pointer-events-none">
          <SidebarVineMotif className="w-full h-24 block" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen plant-canvas-bg text-[var(--plant-ink)] flex">
      {/* Desktop Left Canopy Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 plant-sidebar-bg border-r border-black/10 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Canopy Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] plant-sidebar-bg h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute top-4 right-3 z-20 p-1.5 rounded-lg text-[var(--plant-sidebar-text)] hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (3 clean zones, frosted conservatory glass) */}
        <header className="sticky top-0 z-20 bg-[var(--plant-surface)]/85 backdrop-blur-md border-b border-[var(--plant-border)] px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[var(--plant-ink)] hover:bg-[var(--plant-surface-tint)]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-bold text-[var(--plant-primary)] whitespace-nowrap hidden sm:inline">
                UrbanRoot AI
              </span>
              <span className="text-[var(--plant-muted)]/60 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="text-[var(--plant-ink)] font-semibold truncate">{activeNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <select
              aria-label="Select interface language"
              value={state.profile.language}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, language: e.target.value as LanguageCode },
                }))
              }
              className="px-2.5 py-1.5 text-xs font-semibold border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)] text-[var(--plant-ink)] whitespace-nowrap"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ</option>
              <option value="hi">हिन्दी</option>
            </select>

            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.actions.askAssistant}</span>
              <span className="sm:hidden">Ask AI</span>
            </button>
          </div>
        </header>

        {/* Active Viewport */}
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-8 pt-6 pb-24 lg:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              profile={state.profile}
              spaces={state.spaces}
              userPlants={state.userPlants}
              tasks={state.tasks}
              journal={state.journal}
              weather={weather}
              weatherLoading={weatherLoading}
              t={t}
              onNavigate={setActiveSection}
              onSelectStarterKit={(kit) => {
                setActiveStarterKit(kit);
                setActiveSection('recommender');
              }}
              onOpenPlant={setSelectedPlant}
              onWaterPlantToday={handleWaterPlantToday}
              onCompleteTask={handleCompleteTask}
              onPostponeTask={handlePostponeTask}
              onDismissTask={handleDismissTask}
            />
          )}

          {activeSection === 'discover' && (
            <DiscoverView
              profile={state.profile}
              spaces={state.spaces}
              activeSpaceId={activeSpaceId}
              onSelectSpace={setActiveSpaceId}
              onOpenPlant={setSelectedPlant}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onClearCompare={() => setCompareIds([])}
              onAddPlantFromDossier={(plant, spaceId) =>
                handleAddPlantToGarden(plant, spaceId, plant.commonName, plant.potSizeInches)
              }
            />
          )}

          {activeSection === 'recommender' && (
            <RecommenderView
              key={activeStarterKit?.id ?? 'default'}
              spaces={state.spaces}
              city={state.profile.city}
              language={state.profile.language}
              maintenanceMinutesDefault={state.profile.maintenanceMinutesPerWeek}
              hasPetsDefault={state.profile.hasPetsOrChildren}
              activeStarterKit={activeStarterKit}
              onOpenPlant={setSelectedPlant}
            />
          )}

          {activeSection === 'spacePlanner' && (
            <SpacePlannerView
              spaces={state.spaces}
              language={state.profile.language}
              onAddSpace={handleAddSpace}
              onUpdateSpace={handleUpdateSpace}
              onDeleteSpace={handleDeleteSpace}
            />
          )}

          {activeSection === 'identify' && (
            <IdentifyPlantView
              language={state.profile.language}
              onOpenPlant={setSelectedPlant}
            />
          )}

          {activeSection === 'plantDoctor' && (
            <PlantDoctorView
              userPlants={state.userPlants}
              weather={weather}
              language={state.profile.language}
            />
          )}

          {activeSection === 'careCalendar' && (
            <CareCalendarView
              tasks={state.tasks}
              userPlants={state.userPlants}
              spaces={state.spaces}
              onCompleteTask={handleCompleteTask}
              onPostponeTask={handlePostponeTask}
              onDismissTask={handleDismissTask}
              onAddTask={handleAddTask}
            />
          )}

          {activeSection === 'myGarden' && (
            <VirtualGardenView
              spaces={state.spaces}
              userPlants={state.userPlants}
              journal={state.journal}
              weather={weather}
              onUpdatePlantStatus={handleUpdatePlantStatus}
              onWaterPlantToday={handleWaterPlantToday}
              onDeletePlant={handleDeleteUserPlant}
              onAddJournalEntry={handleAddJournalEntry}
              onOpenPlant={setSelectedPlant}
              onNavigateDiscover={() => setActiveSection('discover')}
            />
          )}

          {activeSection === 'community' && (
            <CommunityAndNurseryView
              posts={state.communityPosts}
              city={state.profile.city}
              onAddPost={handleAddPost}
              onLikePost={handleLikePost}
            />
          )}

          {activeSection === 'learn' && <LearnView language={state.profile.language} />}

          {activeSection === 'settings' && (
            <SettingsView
              profile={state.profile}
              onUpdateProfile={(next) =>
                setState((prev) => ({ ...prev, profile: next }))
              }
              onResetAllData={handleResetAll}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (5 tabs styled to active botanical theme) */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--plant-surface)]/92 backdrop-blur-md border-t border-[var(--plant-border)] grid grid-cols-5 h-14"
      >
        {mobileBottomTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                active ? 'text-[var(--plant-primary)]' : 'text-[var(--plant-muted)]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Plant Profile Detail Modal */}
      {selectedPlant && (
        <PlantDetailModal
          plant={selectedPlant}
          spaces={state.spaces}
          activeSpaceId={activeSpaceId}
          profile={state.profile}
          weather={weather}
          onClose={() => setSelectedPlant(null)}
          onAddToGarden={handleAddPlantToGarden}
          isCompared={compareIds.includes(selectedPlant.id)}
          onToggleCompare={handleToggleCompare}
        />
      )}

      {/* Grounded Conversational Assistant Drawer */}
      <AssistantDrawer
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        profile={state.profile}
        spaces={state.spaces}
        userPlants={state.userPlants}
        language={state.profile.language}
      />
    </div>
  );
}
