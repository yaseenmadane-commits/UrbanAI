import { useMemo, useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Loader2,
  ArrowUpRight,
  Home,
  Sun,
  LayoutGrid,
  Sprout,
  Plus,
} from 'lucide-react';
import type {
  GardenSpace,
  IndianSeason,
  LanguageCode,
  PlantRecord,
  SpaceType,
  SunlightLevel,
  WaterAccess,
} from '../types/urbanroot';
import { VERIFIED_PLANTS, evaluatePlantForSpace } from '../data/plants';
import { getCurrentIndianSeason } from '../utils/gardenStore';
import { safeFetchJson } from '../utils/apiClient';
import { PlantIllustration } from './PlantIllustration';

import type { StarterKit } from '../data/genzPacks';
import { URBAN_STARTER_KITS } from '../data/genzPacks';

interface RecommenderViewProps {
  spaces: GardenSpace[];
  city: string;
  language: LanguageCode;
  maintenanceMinutesDefault?: number;
  hasPetsDefault?: boolean;
  activeStarterKit?: StarterKit | null;
  onOpenPlant: (plant: PlantRecord) => void;
}

interface AiRecommendResponse {
  summary?: string;
  honestyCheck?: string;
  followUpQuestions?: string[];
  comboSuggestion?: {
    title?: string;
    plantIds?: string[];
    whyItWorks?: string;
  };
  plantNotes?: Array<{
    plantId: string;
    tailoredReason: string;
    firstWeekTip: string;
  }>;
}

export function RecommenderView({
  spaces,
  city,
  language,
  maintenanceMinutesDefault,
  hasPetsDefault,
  activeStarterKit,
  onOpenPlant,
}: RecommenderViewProps) {
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(
    activeStarterKit ? 'custom' : (spaces[0]?.id ?? 'custom')
  );
  const initialSpace = spaces[0];

  const [spaceType, setSpaceType] = useState<SpaceType>(
    activeStarterKit?.spaceType ?? initialSpace?.type ?? 'balcony'
  );
  const [sunlight, setSunlight] = useState<SunlightLevel>(
    activeStarterKit?.sunlight ?? initialSpace?.sunlight ?? 'partial_sun'
  );
  const [sunlightKnown, setSunlightKnown] = useState<boolean>(
    initialSpace?.sunlightHoursKnown ?? true
  );
  const [waterAccess, setWaterAccess] = useState<WaterAccess>(
    initialSpace?.waterAccess ?? 'high'
  );
  const [season, setSeason] = useState<IndianSeason>(() => getCurrentIndianSeason());
  const [goal, setGoal] = useState<string>(
    activeStarterKit?.goalText ?? 'Flowers & Fresh Herbs'
  );
  const [maintenanceMinutes, setMaintenanceMinutes] = useState<number>(
    maintenanceMinutesDefault ?? 45
  );
  const [hasPets, setHasPets] = useState<boolean>(hasPetsDefault ?? false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiRecommendResponse | null>(null);

  const handleSpaceSwitch = (id: string) => {
    setSelectedSpaceId(id);
    const sp = spaces.find((s) => s.id === id);
    if (sp) {
      setSpaceType(sp.type);
      setSunlight(sp.sunlight);
      setSunlightKnown(sp.sunlightHoursKnown);
      setWaterAccess(sp.waterAccess);
    }
  };

  const virtualSpace: GardenSpace = useMemo(() => {
    const existing = spaces.find((s) => s.id === selectedSpaceId);
    return {
      id: existing?.id ?? 'custom',
      name: existing?.name ?? `Custom ${spaceType}`,
      type: spaceType,
      dimensionsText: existing?.dimensionsText ?? '2 m × 1 m',
      areaSqM: existing?.areaSqM ?? 2,
      orientation: existing?.orientation ?? 'Unknown',
      sunlight,
      sunlightHoursKnown: sunlightKnown,
      estimatedHours:
        sunlight === 'full_sun' ? 6 : sunlight === 'partial_sun' ? 4 : sunlight === 'bright_indirect' ? 1.5 : 0.5,
      waterAccess,
      ventilation: existing?.ventilation ?? 'Good',
      verticalSpaceAvailable: existing?.verticalSpaceAvailable ?? true,
      notes: existing?.notes ?? '',
      layoutSlots: existing?.layoutSlots ?? [],
    };
  }, [spaces, selectedSpaceId, spaceType, sunlight, sunlightKnown, waterAccess]);

  const rankedMatches = useMemo(() => {
    return VERIFIED_PLANTS.map((plant) =>
      evaluatePlantForSpace(plant, virtualSpace, season, [goal], hasPets, maintenanceMinutes)
    ).sort((a, b) => b.score - a.score);
  }, [virtualSpace, season, goal, hasPets, maintenanceMinutes]);

  const goodMatches = rankedMatches.filter((m) => m.matchTier === 'Good Match');
  const possibleMatches = rankedMatches.filter((m) => m.matchTier === 'Possible Match');
  const unsuitableMatches = rankedMatches.filter((m) => m.matchTier === 'Not Suitable');

  const handleRunAiRecommender = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const topCandidates = rankedMatches.slice(0, 6).map((m) => ({
        id: m.plant.id,
        commonName: m.plant.commonName,
        scientificName: m.plant.scientificName,
        matchTier: m.matchTier,
        deterministicScore: m.score,
        reasons: m.reasons,
        cautions: m.cautions,
        evidenceStatus: m.plant.evidenceStatus,
        sourceName: m.plant.sourceName,
        potSizeInches: m.plant.potSizeInches,
        sunlightHoursText: m.plant.sunlightHoursText,
      }));

      const result = await safeFetchJson<AiRecommendResponse>('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          space: virtualSpace,
          season,
          city,
          goals: [goal],
          maintenanceMinutes,
          hasPetsOrChildren: hasPets,
          shortlistedPlants: topCandidates,
          language,
        }),
      });

      if (!result.ok || !result.data) {
        throw new Error(result.error || 'Failed to generate AI recommendation briefing.');
      }
      setAiResult(result.data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI recommender.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#132217]">Find Your Perfect Plant</h1>
        <p className="text-sm text-[#4A5D50] mt-1">
          Tell us about your space — verified horticultural rules filter candidates first, and evidence-backed AI explains trade-offs honestly.
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {URBAN_STARTER_KITS.map((kit) => (
            <button
              key={kit.id}
              type="button"
              onClick={() => {
                setSelectedSpaceId('custom');
                setSpaceType(kit.spaceType);
                setSunlight(kit.sunlight);
                setGoal(kit.goalText);
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#D4E2D4] bg-white hover:border-[#176437] text-[#132217] transition-colors"
            >
              {kit.title}
            </button>
          ))}
        </div>
      </div>

      {/* Picture-accurate stacked selector layout alongside Top Picks on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-3.5">
          {/* Row 1: Space */}
          <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2ECE2] bg-[#FAFBF9]">
            <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] text-[#176437] flex items-center justify-center shrink-0">
              <Home className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-medium text-[#4A5D50]">
                Where do you want to grow?
              </label>
              <select
                value={spaceType}
                onChange={(e) => {
                  setSelectedSpaceId('custom');
                  setSpaceType(e.target.value as SpaceType);
                }}
                className="w-full text-sm font-semibold text-[#132217] bg-transparent focus:outline-none"
              >
                <option value="balcony">Balcony</option>
                <option value="terrace">Terrace / Rooftop</option>
                <option value="indoor">Indoor Corner</option>
                <option value="windowsill">Windowsill</option>
                <option value="garden">Ground Garden</option>
              </select>
            </div>
          </div>

          {/* Row 2: Sunlight */}
          <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2ECE2] bg-[#FAFBF9]">
            <div className="w-9 h-9 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
              <Sun className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-medium text-[#4A5D50]">
                Sunlight Available?
              </label>
              <select
                value={sunlight}
                onChange={(e) => setSunlight(e.target.value as SunlightLevel)}
                className="w-full text-sm font-semibold text-[#132217] bg-transparent focus:outline-none"
              >
                <option value="partial_sun">3–5 hours daily (Partial Sun)</option>
                <option value="full_sun">5–6+ hours daily (Full Sun)</option>
                <option value="bright_indirect">Bright Indirect Light</option>
                <option value="low_light">Low Indoor Light</option>
              </select>
            </div>
          </div>

          {/* Row 3: Available Space / Saved Space */}
          <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2ECE2] bg-[#FAFBF9]">
            <div className="w-9 h-9 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-medium text-[#4A5D50]">
                Available Space / Saved Profile
              </label>
              <select
                value={selectedSpaceId}
                onChange={(e) => handleSpaceSwitch(e.target.value)}
                className="w-full text-sm font-semibold text-[#132217] bg-transparent focus:outline-none"
              >
                {spaces.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.dimensionsText})
                  </option>
                ))}
                <option value="custom">Small (Pot / Table)</option>
              </select>
            </div>
          </div>

          {/* Row 4: Goal */}
          <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2ECE2] bg-[#FAFBF9]">
            <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
              <Sprout className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <label className="block text-[11px] font-medium text-[#4A5D50]">Your Goal?</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full text-sm font-semibold text-[#132217] bg-transparent focus:outline-none"
              >
                <option value="Flowers & Fresh Herbs">Flowers & Fresh Herbs</option>
                <option value="Kitchen Vegetables & Chillies">Kitchen Vegetables & Chillies</option>
                <option value="Pollinator-Friendly Flowers">Pollinator-Friendly Flowers</option>
                <option value="Low-Maintenance Indoor Foliage">Low-Maintenance Indoor Foliage</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <div>
              <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Season</label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as IndianSeason)}
                className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-lg bg-white"
              >
                <option value="winter">Winter / Post-Monsoon</option>
                <option value="summer">Summer</option>
                <option value="monsoon">Monsoon</option>
                <option value="year_round">Year-round</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Water Access</label>
              <select
                value={waterAccess}
                onChange={(e) => setWaterAccess(e.target.value as WaterAccess)}
                className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-lg bg-white"
              >
                <option value="high">Tap nearby</option>
                <option value="moderate">Moderate</option>
                <option value="low">Limited</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5 pt-1 text-xs text-[#1E2E23]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!sunlightKnown}
                onChange={(e) => setSunlightKnown(!e.target.checked)}
                className="rounded accent-[#176437]"
              />
              Unsure of exact daily sun hours
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hasPets}
                onChange={(e) => setHasPets(e.target.checked)}
                className="rounded accent-[#176437]"
              />
              Pets or young children share space
            </label>
            <div className="pt-1">
              <div className="flex justify-between text-[11px] text-[#4A5D50]">
                <span>Weekly care budget</span>
                <span className="font-mono tabular-nums">{maintenanceMinutes} min</span>
              </div>
              <input
                type="range"
                min={15}
                max={120}
                step={15}
                value={maintenanceMinutes}
                onChange={(e) => setMaintenanceMinutes(Number(e.target.value))}
                className="w-full accent-[#176437]"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunAiRecommender}
            disabled={aiLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#176437] to-[#268447] hover:from-[#12512C] hover:to-[#1E6D3B] disabled:opacity-60 rounded-xl transition-colors"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {aiLoading ? 'Evaluating space...' : 'Get Recommendations'}
          </button>

          {aiError && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {aiError}
            </div>
          )}
        </div>

        {/* Right Column: Top Picks for You & Ranked Suitability */}
        <div className="lg:col-span-7 space-y-5">
          {aiResult && (
            <section className="bg-white border border-[#176437]/40 rounded-2xl p-5 space-y-3">
              <h2 className="text-base font-semibold text-[#132217]">
                AI Briefing for {virtualSpace.name}
              </h2>
              <p className="text-sm text-[#1E2E23] leading-relaxed">{aiResult.summary}</p>
              {aiResult.honestyCheck && (
                <div className="p-3 rounded-xl bg-[#F2F8F3] border border-[#D4E6D7] text-xs text-[#1E2E23]">
                  <span className="font-semibold text-[#176437]">Honesty Check: </span>
                  {aiResult.honestyCheck}
                </div>
              )}
              {aiResult.followUpQuestions && aiResult.followUpQuestions.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-[#B45309] space-y-0.5">
                  {aiResult.followUpQuestions.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              )}
              {aiResult.comboSuggestion?.title && (
                <p className="text-xs text-[#176437] pt-2 border-t border-[#E8EFE8]">
                  <span className="font-semibold">Combo Idea — {aiResult.comboSuggestion.title}:</span>{' '}
                  {aiResult.comboSuggestion.whyItWorks}
                </p>
              )}
            </section>
          )}

          {[
            { title: 'Top Picks for You (Good Matches)', items: goodMatches, icon: CheckCircle2, tone: 'text-[#176437]' },
            { title: 'Possible Matches (Check Constraints)', items: possibleMatches, icon: HelpCircle, tone: 'text-[#B45309]' },
            { title: 'Not Suitable for Current Conditions', items: unsuitableMatches, icon: AlertCircle, tone: 'text-[#B91C1C]' },
          ].map((group) => {
            if (group.items.length === 0) return null;
            const GroupIcon = group.icon;
            return (
              <section key={group.title} className="space-y-3">
                <h2 className={`text-base font-semibold flex items-center gap-2 ${group.tone}`}>
                  <GroupIcon className="w-4 h-4" />
                  {group.title} ({group.items.length})
                </h2>

                <div className="space-y-3">
                  {group.items.map((match) => {
                    const aiNote = aiResult?.plantNotes?.find((n) => n.plantId === match.plant.id);
                    return (
                      <div
                        key={match.plant.id}
                        className="bg-white border border-[#DCE6DC] rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-start"
                      >
                        <div className="w-full sm:w-28 h-28 rounded-xl overflow-hidden border border-[#E6ECE6] shrink-0 bg-[#F4F8F4]">
                          <PlantIllustration illustrationKey={match.plant.illustrationKey} />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base font-semibold text-[#132217]">
                                {match.plant.commonName}
                              </h3>
                              <p className="text-xs text-[#4A5D50]">
                                <span className="capitalize">{match.plant.maintenance} Care</span>
                                <span className="mx-1.5" aria-hidden="true">·</span>
                                <span>{match.plant.sunlightHoursText}</span>
                              </p>
                            </div>
                            <span className="text-xs font-mono tabular-nums font-bold text-[#176437] shrink-0">
                              {match.score}% fit
                            </span>
                          </div>

                          <p className="text-xs text-[#243829] leading-relaxed">
                            {match.reasons[0] ?? match.cautions[0] ?? match.plant.shortSummary}
                          </p>
                          {match.cautions.length > 0 && match.reasons.length > 0 && (
                            <p className="text-xs text-[#B45309]">Note: {match.cautions[0]}</p>
                          )}
                          {aiNote && (
                            <p className="text-xs text-[#176437]">AI Tip: {aiNote.firstWeekTip}</p>
                          )}

                          <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[11px] text-[#4A5D50] inline-flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#176437]" />
                              {match.plant.evidenceStatus} · {match.plant.sourceName}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenPlant(match.plant)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-lg transition-colors whitespace-nowrap"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add to My Garden
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
