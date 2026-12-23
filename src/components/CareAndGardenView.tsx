import { useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  CheckCircle2,
  Plus,
  Sprout,
  BookOpen,
  Upload,
  Droplets,
  Leaf,
  Scissors,
  ChevronLeft,
  ChevronRight,
  Share2,
  Check,
  Trash2,
} from 'lucide-react';
import type {
  CareTask,
  GardenSpace,
  JournalEntry,
  PlantRecord,
  PlantStatus,
  UserPlant,
  WeatherContext,
} from '../types/urbanroot';
import { VERIFIED_PLANTS } from '../data/plants';
import { todayIso } from '../utils/gardenStore';
import { generateDailyGardenBriefing } from '../utils/plantBlueprint';
import { PlantIllustration } from './PlantIllustration';
import { BalconyHeroIllustration } from './BalconyHeroBanner';

interface WeekDayItem {
  day: string;
  num: string;
  iso: string;
  monthLabel: string;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getWeekDays(weekOffset: number): WeekDayItem[] {
  const now = new Date();
  const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + weekOffset * 7);
  const items: WeekDayItem[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    items.push({
      day: DAY_NAMES[d.getDay()],
      num: day,
      iso: `${y}-${m}-${day}`,
      monthLabel: `${MONTH_NAMES[d.getMonth()]} ${y}`,
    });
  }
  return items;
}

export function CareCalendarView({
  tasks,
  userPlants,
  spaces,
  onCompleteTask,
  onPostponeTask,
  onDismissTask,
  onAddTask,
}: {
  tasks: CareTask[];
  userPlants: UserPlant[];
  spaces: GardenSpace[];
  onCompleteTask: (id: string) => void;
  onPostponeTask: (id: string) => void;
  onDismissTask: (id: string) => void;
  onAddTask: (task: CareTask) => void;
}) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedIso, setSelectedIso] = useState<string>('all');
  const [filter, setFilter] = useState<'open' | 'completed' | 'all'>('all');
  const [showNew, setShowNew] = useState(false);
  const [newPlantId, setNewPlantId] = useState(userPlants[0]?.id ?? '');
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<CareTask['type']>('water');
  const [newDate, setNewDate] = useState(() => todayIso());

  const weekDays = getWeekDays(weekOffset);
  const firstMonth = weekDays[0]?.monthLabel ?? '';
  const lastMonth = weekDays[6]?.monthLabel ?? '';
  const headerMonthLabel =
    firstMonth === lastMonth ? firstMonth : `${firstMonth.split(' ')[0]} – ${lastMonth}`;
  const today = todayIso();

  const effectivePlantId = userPlants.some((p) => p.id === newPlantId)
    ? newPlantId
    : (userPlants[0]?.id ?? '');

  const filtered = tasks.filter((t) => {
    if (t.dismissed && filter !== 'all') return false;
    if (selectedIso !== 'all' && t.dueDate !== selectedIso) return false;
    if (filter === 'open') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleCreate = () => {
    if (!newTitle.trim() || !effectivePlantId) return;
    const up = userPlants.find((p) => p.id === effectivePlantId);
    const sp = spaces.find((s) => s.id === up?.spaceId);
    onAddTask({
      id: `t-${Date.now()}`,
      userPlantId: effectivePlantId,
      plantName: up?.nickname ?? 'Plant',
      spaceName: sp?.name ?? 'Garden',
      title: newTitle.trim(),
      type: newType,
      dueDate: newDate,
      completed: false,
      reason: 'User-scheduled care check.',
      conditionCheckPrompt: 'Check soil moisture and leaf condition first.',
    });
    setNewTitle('');
    setShowNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#132217]">Care Calendar</h1>
          <p className="text-sm text-[#4A5D50] mt-1">
            Tap a day or review all upcoming tasks. Every reminder explains why it was generated.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Care Task
        </button>
      </div>

      {/* Horizontal Date Scroller Card (mirrors Care Calendar screen in picture) */}
      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setWeekOffset((w) => w - 1);
              setSelectedIso('all');
            }}
            className="p-1.5 rounded-lg text-[#4A5D50] hover:bg-[#F3F7F3]"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            <h2 className="text-base font-semibold text-[#132217]">{headerMonthLabel}</h2>
            {(selectedIso !== 'all' || weekOffset !== 0) && (
              <button
                type="button"
                onClick={() => {
                  setWeekOffset(0);
                  setSelectedIso('all');
                }}
                className="text-xs font-medium text-[#176437] hover:underline"
              >
                {selectedIso !== 'all' ? 'Show all tasks' : 'Current week'}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setWeekOffset((w) => w + 1);
              setSelectedIso('all');
            }}
            className="p-1.5 rounded-lg text-[#4A5D50] hover:bg-[#F3F7F3]"
            aria-label="Next week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((d) => {
            const active = selectedIso === d.iso;
            const isToday = d.iso === today;
            const dayTaskCount = tasks.filter(
              (t) => t.dueDate === d.iso && !t.completed && !t.dismissed
            ).length;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedIso(active ? 'all' : d.iso)}
                className="flex flex-col items-center gap-1 py-2 rounded-xl hover:bg-[#F3F7F3] transition-colors"
              >
                <span className="text-[11px] font-medium text-[#4A5D50]">{d.day}</span>
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold font-mono tabular-nums transition-colors ${
                    active
                      ? 'bg-[#176437] text-white'
                      : isToday
                        ? 'bg-[#DCFCE7] text-[#176437] ring-1 ring-[#176437]/40'
                        : 'text-[#132217]'
                  }`}
                >
                  {d.num}
                </span>
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    dayTaskCount > 0 ? 'bg-[#176437]' : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      {showNew && (
        <div className="bg-white border border-[#176437]/40 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">Plant</label>
            <select
              value={effectivePlantId}
              onChange={(e) => setNewPlantId(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
            >
              {userPlants.map((p) => (
                <option key={p.id} value={p.id}>{p.nickname}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">Task Description</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Water Mint trough if topsoil dry"
              className="w-full px-3 py-2 text-xs border border-[#D5DFD5] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">Due Date</label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl font-mono"
            />
          </div>
          <div className="flex gap-2">
            <select
              aria-label="Task type"
              value={newType}
              onChange={(e) => setNewType(e.target.value as CareTask['type'])}
              className="px-2 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
            >
              <option value="water">Water</option>
              <option value="feed">Feed</option>
              <option value="prune">Prune</option>
              <option value="check">Check</option>
            </select>
            <button
              type="button"
              onClick={handleCreate}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#176437] rounded-xl"
            >
              Save
            </button>
          </div>
        </div>
      )}

      {/* Segmented Status Filter */}
      <div className="flex items-center gap-2">
        {[
          { id: 'all', label: "All / Today's Tasks" },
          { id: 'open', label: 'Upcoming' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as 'open' | 'completed' | 'all')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
              filter === tab.id
                ? 'bg-[#176437] text-white'
                : 'bg-white border border-[#DCE6DC] text-[#1E2E23]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tasks List with circular icons matching picture */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#DCE6DC] rounded-2xl p-10 text-center text-sm text-[#4A5D50]">
            No care tasks scheduled for this filter.
          </div>
        ) : (
          filtered.map((task) => {
            const Icon =
              task.type === 'water'
                ? Droplets
                : task.type === 'prune'
                  ? Scissors
                  : Leaf;
            const iconBg =
              task.type === 'water'
                ? 'bg-[#E0F2FE] text-[#0284C7]'
                : task.type === 'prune'
                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                  : 'bg-[#DCFCE7] text-[#15803D]';

            return (
              <div
                key={task.id}
                className="bg-white border border-[#DCE6DC] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className={`w-10 h-10 rounded-full ${iconBg} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        task.completed ? 'line-through text-[#6B7D70]' : 'text-[#132217]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-[#4A5D50]">
                      {task.plantName} · {task.spaceName} ·{' '}
                      <span className="font-mono tabular-nums">{task.dueDate}</span>
                    </p>
                    <p className="text-xs text-[#243829] pt-0.5">{task.conditionCheckPrompt}</p>
                  </div>
                </div>

                {!task.completed && !task.dismissed ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onCompleteTask(task.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </button>
                    <button
                      type="button"
                      onClick={() => onPostponeTask(task.id)}
                      className="px-3 py-1.5 text-xs font-medium border border-[#D5DFD5] text-[#1E2E23] rounded-xl hover:bg-[#F3F7F3]"
                    >
                      Postpone +2d
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissTask(task.id)}
                      className="px-2.5 py-1.5 text-xs text-[#5B6E60] hover:text-[#132217]"
                    >
                      Not needed
                    </button>
                  </div>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#176437] shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    {task.dismissed ? 'Skipped' : 'Completed'}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function VirtualGardenView({
  spaces,
  userPlants,
  journal,
  weather = null,
  onUpdatePlantStatus,
  onWaterPlantToday,
  onDeletePlant,
  onAddJournalEntry,
  onOpenPlant,
  onNavigateDiscover,
}: {
  spaces: GardenSpace[];
  userPlants: UserPlant[];
  journal: JournalEntry[];
  weather?: WeatherContext | null;
  onUpdatePlantStatus: (userPlantId: string, status: PlantStatus) => void;
  onWaterPlantToday?: (userPlantId: string) => void;
  onDeletePlant?: (userPlantId: string) => void;
  onAddJournalEntry: (entry: JournalEntry) => void;
  onOpenPlant: (plant: PlantRecord) => void;
  onNavigateDiscover: () => void;
}) {
  const [subTab, setSubTab] = useState<'garden' | 'tracker'>('garden');
  const [selectedSpaceFilter, setSelectedSpaceFilter] = useState<string>('all');
  const [journalPlantId, setJournalPlantId] = useState<string>(userPlants[0]?.id ?? '');
  const [eventType, setEventType] = useState<JournalEntry['eventType']>('growth');
  const [note, setNote] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [copiedSnapshot, setCopiedSnapshot] = useState(false);
  const [wateredPlantId, setWateredPlantId] = useState<string | null>(null);

  const dailyBriefingMap = new Map(
    generateDailyGardenBriefing(userPlants, spaces, weather).map((b) => [b.userPlant.id, b])
  );

  const effectiveJournalPlantId = userPlants.some((p) => p.id === journalPlantId)
    ? journalPlantId
    : (userPlants[0]?.id ?? '');

  const activePlants = userPlants.filter((p) => p.status !== 'removed');
  const healthyCount = activePlants.filter((p) => p.status === 'healthy').length;
  const progressPct =
    activePlants.length === 0 ? 0 : Math.round((healthyCount / activePlants.length) * 100);
  const totalArea = spaces.reduce((acc, s) => acc + s.areaSqM, 0);

  const visiblePlants = userPlants.filter(
    (p) => selectedSpaceFilter === 'all' || p.spaceId === selectedSpaceFilter
  );

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleLogJournal = () => {
    if (!note.trim() || !effectiveJournalPlantId) return;
    const up = userPlants.find((p) => p.id === effectiveJournalPlantId);
    onAddJournalEntry({
      id: `j-${Date.now()}`,
      userPlantId: effectiveJournalPlantId,
      plantNickname: up?.nickname ?? 'Plant',
      date: todayIso(),
      eventType,
      note: note.trim(),
      photoDataUrl: photoUrl,
    });
    setNote('');
    setPhotoUrl(undefined);
  };

  return (
    <div className="space-y-6">
      {/* Top Segmented Tabs matching My Virtual Garden screen in picture */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#132217]">My Virtual Garden</h1>
          <p className="text-sm text-[#4A5D50] mt-0.5">
            Track your active balcony & indoor plants, survival status, and dated growth timeline.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 bg-[#EBF1EB] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setSubTab('garden')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              subTab === 'garden' ? 'bg-white text-[#176437] shadow-sm' : 'text-[#4A5D50]'
            }`}
          >
            My Garden
          </button>
          <button
            type="button"
            onClick={() => setSubTab('tracker')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
              subTab === 'tracker' ? 'bg-white text-[#176437] shadow-sm' : 'text-[#4A5D50]'
            }`}
          >
            Growth Tracker
          </button>
        </div>
      </div>

      {/* Hero Summary Card matching My Green Space card in picture */}
      <section className="bg-white border border-[#DCE6DC] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 h-44 lg:h-auto relative">
          <BalconyHeroIllustration className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#132217]">My Green Space</h2>
              <p className="text-xs text-[#4A5D50] mt-0.5 font-mono tabular-nums">
                {activePlants.length} Plants · {totalArea.toFixed(1)} m² across {spaces.length} spaces
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const names = activePlants
                    .slice(0, 5)
                    .map((p) => p.nickname)
                    .join(', ');
                  const summary = `My UrbanRoot Garden: ${activePlants.length} plants across ${totalArea.toFixed(1)} m² (${progressPct}% thriving) — growing ${names}.`;
                  navigator.clipboard?.writeText(summary).catch(() => {});
                  setCopiedSnapshot(true);
                  setTimeout(() => setCopiedSnapshot(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F291A] bg-[#BEF264] hover:bg-[#A3E635] rounded-xl whitespace-nowrap"
              >
                {copiedSnapshot ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                {copiedSnapshot ? 'Snapshot Copied!' : 'Share Snapshot'}
              </button>
              <button
                type="button"
                onClick={onNavigateDiscover}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl whitespace-nowrap"
              >
                Add More Plants <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#243829]">Plant Growth Progress (Healthy Ratio)</span>
              <span className="font-bold font-mono tabular-nums text-[#176437]">{progressPct}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#E8EFE8] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#176437] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {subTab === 'garden' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSpaceFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl ${
                selectedSpaceFilter === 'all'
                  ? 'bg-[#176437] text-white'
                  : 'bg-white border border-[#DCE6DC] text-[#1E2E23]'
              }`}
            >
              All Spaces ({userPlants.length})
            </button>
            {spaces.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSelectedSpaceFilter(sp.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl ${
                  selectedSpaceFilter === sp.id
                    ? 'bg-[#176437] text-white'
                    : 'bg-white border border-[#DCE6DC] text-[#1E2E23]'
                }`}
              >
                {sp.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visiblePlants.map((up) => {
              const species = VERIFIED_PLANTS.find((p) => p.id === up.plantId) ?? up.customSpecies;
              const space = spaces.find((s) => s.id === up.spaceId);
              const brief = dailyBriefingMap.get(up.id);
              const justWatered = wateredPlantId === up.id;

              return (
                <div
                  key={up.id}
                  className="bg-white border border-[#DCE6DC] rounded-2xl p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="flex gap-3.5 items-start">
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#E6ECE6] shrink-0 bg-[#F4F8F4] flex items-center justify-center">
                      {species ? (
                        <PlantIllustration illustrationKey={species.illustrationKey} />
                      ) : (
                        <Sprout className="w-6 h-6 text-[#176437]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="text-base font-semibold text-[#132217] truncate">{up.nickname}</h3>
                      <p className="text-xs text-[#4A5D50] truncate">
                        {species?.commonName.split('(')[0].trim() ?? 'Custom Species'} · {space?.name ?? 'Garden'}
                      </p>
                      <p className="text-[11px] text-[#4A5D50] font-mono tabular-nums">
                        {up.potSize} · {species ? `${species.minSunHours}–${species.maxSunHours}h sun` : `Added ${up.dateAdded}`}
                      </p>
                    </div>
                  </div>

                  {brief && up.status !== 'removed' && (
                    <div className="p-2.5 rounded-xl bg-[#F4F9F3] border border-[#DCEADF] space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-semibold ${
                            brief.urgency === 'action_now'
                              ? 'text-[#DC2626]'
                              : brief.urgency === 'check_today'
                                ? 'text-[#B45309]'
                                : brief.urgency === 'rain_skip'
                                  ? 'text-[#0284C7]'
                                  : 'text-[#176437]'
                          }`}
                        >
                          {brief.headline}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#DCEADF] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#176437] rounded-full transition-all"
                          style={{ width: `${brief.hydrationMeterPct}%` }}
                        />
                      </div>
                      <p className="text-[#4A5D50] truncate">{brief.moistureLimitTip}</p>
                    </div>
                  )}

                  <p className="text-xs text-[#4A5D50] leading-relaxed line-clamp-2">{up.notes}</p>

                  <div className="pt-3 border-t border-[#E8EFE8] flex flex-wrap items-center justify-between gap-2">
                    <select
                      aria-label={`Status for ${up.nickname}`}
                      value={up.status}
                      onChange={(e) => onUpdatePlantStatus(up.id, e.target.value as PlantStatus)}
                      className={`px-2 py-1.5 text-xs font-semibold rounded-xl border bg-white ${
                        up.status === 'healthy'
                          ? 'border-[#BBF7D0] text-[#176437]'
                          : up.status === 'needs_attention'
                            ? 'border-[#FDE68A] text-[#B45309]'
                            : 'border-[#DCE6DC] text-[#4A5D50]'
                      }`}
                    >
                      <option value="healthy">Healthy</option>
                      <option value="needs_attention">Needs Attention</option>
                      <option value="dormant">Dormant</option>
                      <option value="removed">Removed / Replaced</option>
                    </select>

                    <div className="flex items-center gap-2">
                      {onWaterPlantToday && up.status !== 'removed' && (
                        <button
                          type="button"
                          onClick={() => {
                            onWaterPlantToday(up.id);
                            setWateredPlantId(up.id);
                            setTimeout(() => setWateredPlantId(null), 1800);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-lg whitespace-nowrap"
                        >
                          <Droplets className="w-3 h-3" />
                          {justWatered ? 'Logged!' : 'Watered'}
                        </button>
                      )}
                      {species && (
                        <button
                          type="button"
                          onClick={() => onOpenPlant(species)}
                          className="text-xs font-semibold text-[#176437] hover:underline whitespace-nowrap"
                        >
                          Blueprint
                        </button>
                      )}
                      {onDeletePlant && (
                        <button
                          type="button"
                          onClick={() => onDeletePlant(up.id)}
                          aria-label={`Remove ${up.nickname}`}
                          className="p-1.5 text-[#6B7D70] hover:text-[#B91C1C] rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#132217] flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#176437]" />
              Log Growth Observation
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">Plant</label>
                <select
                  value={effectiveJournalPlantId}
                  onChange={(e) => setJournalPlantId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
                >
                  {userPlants.map((p) => (
                    <option key={p.id} value={p.id}>{p.nickname}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">Event Type</label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as JournalEntry['eventType'])}
                  className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
                >
                  <option value="growth">Growth update</option>
                  <option value="care">Care action</option>
                  <option value="flowering">Flowering / Fruiting</option>
                  <option value="issue">Issue / Pest spotted</option>
                  <option value="milestone">Harvest milestone</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Observation Note</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Record new buds, leaf colour, soil dryness, or harvest..."
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
              />
            </div>

            <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium border border-[#D5DFD5] rounded-xl cursor-pointer hover:bg-[#F3F7F3]">
              <Upload className="w-3.5 h-3.5 text-[#176437]" />
              <span>{photoUrl ? 'Progress photo attached' : 'Attach progress photo (optional)'}</span>
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>

            <button
              type="button"
              onClick={handleLogJournal}
              disabled={!note.trim()}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#176437] hover:bg-[#12512C] disabled:opacity-50 rounded-xl"
            >
              Save Journal Entry
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-[#132217]">Dated Growth Timeline</h2>
            <div className="divide-y divide-[#E8EFE8]">
              {journal.map((entry) => (
                <div key={entry.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#4A5D50]">
                    <span className="font-semibold text-[#132217]">{entry.plantNickname}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{entry.eventType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{entry.date}</span>
                  </div>
                  <p className="text-sm text-[#1E2E23] leading-relaxed">{entry.note}</p>
                  {entry.photoDataUrl && (
                    <img
                      src={entry.photoDataUrl}
                      alt={`Progress for ${entry.plantNickname}`}
                      className="w-48 h-32 object-cover rounded-xl border border-[#DCE6DC]"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
