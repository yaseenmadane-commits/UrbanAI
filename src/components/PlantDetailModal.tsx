import { useState } from 'react';
import {
  ArrowLeft,
  Sun,
  Droplets,
  Sprout,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Check,
  Scale,
  CheckCircle2,
  ExternalLink,
  Search,
  Loader2,
  CalendarClock,
  Layers,
  CloudSun,
} from 'lucide-react';
import type {
  GardenSpace,
  GovTaxonomyResult,
  GovVerifyResult,
  PlantRecord,
  UserProfile,
  WeatherContext,
} from '../types/urbanroot';
import { evaluatePlantForSpace } from '../data/plants';
import { getCurrentIndianSeason } from '../utils/gardenStore';
import { buildPlantingBlueprint } from '../utils/plantBlueprint';
import { PlantIllustration } from './PlantIllustration';

interface PlantDetailModalProps {
  plant: PlantRecord;
  spaces: GardenSpace[];
  activeSpaceId: string;
  profile?: UserProfile;
  weather?: WeatherContext | null;
  onClose: () => void;
  onAddToGarden: (plant: PlantRecord, spaceId: string, nickname: string, potSize: string) => void;
  isCompared: boolean;
  onToggleCompare: (plantId: string) => void;
}

type BlueprintTab = 'blueprint' | 'timeline' | 'evidence';

export function PlantDetailModal({
  plant,
  spaces,
  activeSpaceId,
  profile,
  weather = null,
  onClose,
  onAddToGarden,
  isCompared,
  onToggleCompare,
}: PlantDetailModalProps) {
  const [activeTab, setActiveTab] = useState<BlueprintTab>('blueprint');
  const [selectedSpaceId, setSelectedSpaceId] = useState(
    spaces.find((s) => s.id === activeSpaceId)?.id ?? spaces[0]?.id ?? ''
  );
  const [nickname, setNickname] = useState(plant.commonName.split('(')[0].trim());
  const [potSize, setPotSize] = useState(plant.potSizeInches);
  const [added, setAdded] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [taxonomy, setTaxonomy] = useState<GovTaxonomyResult | null>(null);
  const [govVerify, setGovVerify] = useState<GovVerifyResult | null>(null);

  const selectedSpace = spaces.find((s) => s.id === selectedSpaceId);
  const suitability = selectedSpace
    ? evaluatePlantForSpace(
        plant,
        selectedSpace,
        getCurrentIndianSeason(),
        profile?.goals ?? [],
        profile?.hasPetsOrChildren ?? false,
        profile?.maintenanceMinutesPerWeek ?? 45
      )
    : null;

  const blueprint = buildPlantingBlueprint(plant, weather, selectedSpace);

  const handleLiveVerify = async () => {
    setVerifyLoading(true);
    setVerifyError(null);
    try {
      const [taxRes, govRes] = await Promise.all([
        fetch(`/api/gov/taxonomy?name=${encodeURIComponent(plant.scientificName)}`),
        fetch('/api/ai/gov-verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plantName: plant.commonName,
            scientificName: plant.scientificName,
            language: profile?.language,
          }),
        }),
      ]);

      if (taxRes.ok) {
        const taxData = (await taxRes.json()) as GovTaxonomyResult;
        setTaxonomy(taxData);
      }

      const govData = (await govRes.json()) as GovVerifyResult & { error?: string };
      if (!govRes.ok) {
        throw new Error(govData.error || 'Could not reach government verification endpoint.');
      }
      setGovVerify(govData);
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : 'Unable to complete live official lookup right now.'
      );
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleAdd = () => {
    if (!selectedSpaceId) return;
    onAddToGarden(
      plant,
      selectedSpaceId,
      nickname.trim() || plant.commonName,
      potSize.trim() || plant.potSizeInches
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2400);
  };

  const benefitEntries = [
    plant.benefits.culinary && `Culinary: ${plant.benefits.culinary}`,
    plant.benefits.ornamental && `Ornamental: ${plant.benefits.ornamental}`,
    plant.benefits.ecological && `Ecological: ${plant.benefits.ecological}`,
    plant.benefits.cultural && `Cultural: ${plant.benefits.cultural}`,
    plant.benefits.practical && `Practical: ${plant.benefits.practical}`,
  ].filter(Boolean) as string[];

  const sunBarMinPct = Math.min(100, Math.max(0, (blueprint.sunlightMin / 10) * 100));
  const sunBarWidthPct = Math.min(
    100 - sunBarMinPct,
    Math.max(12, ((blueprint.sunlightMax - blueprint.sunlightMin) / 10) * 100)
  );
  const spaceSunMarkerPct = selectedSpace
    ? Math.min(98, Math.max(2, (selectedSpace.estimatedHours / 10) * 100))
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-detail-title"
    >
      <div className="relative w-full max-w-3xl max-h-[93vh] overflow-y-auto bg-[var(--plant-surface)] border border-[var(--plant-border)] rounded-3xl shadow-2xl flex flex-col">
        {/* Top Hero Image Header */}
        <div className="relative h-48 sm:h-52 bg-[var(--plant-surface-tint)] border-b border-[var(--plant-border-soft)] shrink-0">
          <PlantIllustration illustrationKey={plant.illustrationKey} className="w-full h-full" />
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-10 h-10 rounded-full bg-white/92 hover:bg-white text-[var(--plant-ink)] flex items-center justify-center shadow-sm transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(plant.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-sm transition-colors ${
                isCompared
                  ? 'bg-[var(--plant-primary)] text-white'
                  : 'bg-white/92 hover:bg-white text-[var(--plant-ink)]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              {isCompared ? 'Compared' : 'Compare'}
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Title & Clean Unboxed Care Metadata */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h2
                id="plant-detail-title"
                className="text-2xl font-bold text-[var(--plant-ink)] tracking-tight"
              >
                {plant.commonName}
              </h2>
              <p className="text-sm italic text-[var(--plant-muted)] mt-0.5">
                {plant.scientificName} · Family {plant.family}
              </p>
              <p className="text-xs text-[var(--plant-ink)] mt-2">
                <span className="capitalize font-semibold">{plant.maintenance} care</span>
                <span className="mx-2 text-[var(--plant-muted)]" aria-hidden="true">·</span>
                <span>{plant.sunlight[0].replace('_', ' ')}</span>
                <span className="mx-2 text-[var(--plant-muted)]" aria-hidden="true">·</span>
                <span>{plant.petSafe ? 'Pet-friendly' : 'Keep away from pets'}</span>
                <span className="mx-2 text-[var(--plant-muted)]" aria-hidden="true">·</span>
                <span>
                  {plant.localNames.kn} / {plant.localNames.hi}
                </span>
              </p>
            </div>

            {suitability && selectedSpace && (
              <div className="text-left sm:text-right shrink-0">
                <p className="text-[11px] font-medium text-[var(--plant-muted)]">
                  Fit for {selectedSpace.name}
                </p>
                <p
                  className={`text-sm font-bold font-mono tabular-nums ${
                    suitability.matchTier === 'Good Match'
                      ? 'text-[var(--plant-primary)]'
                      : suitability.matchTier === 'Possible Match'
                        ? 'text-[#B45309]'
                        : 'text-[#DC2626]'
                  }`}
                >
                  {suitability.score}% · {suitability.matchTier}
                </p>
              </div>
            )}
          </div>

          <p className="text-sm text-[var(--plant-muted)] leading-relaxed">{plant.shortSummary}</p>

          {/* Segmented Blueprint Navigation */}
          <div className="grid grid-cols-3 p-1 bg-[var(--plant-canvas-deep)] rounded-xl">
            {(
              [
                { id: 'blueprint', label: 'Soil, Sun & Water' },
                { id: 'timeline', label: 'Growth & Daily Plan' },
                { id: 'evidence', label: 'Sources & Fit' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[var(--plant-surface)] text-[var(--plant-primary)] shadow-sm'
                    : 'text-[var(--plant-muted)] hover:text-[var(--plant-ink)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'blueprint' && (
            <div className="space-y-4">
              {/* 1. Soil Mix & pH Recipe Visual Breakdown */}
              <section className="rounded-2xl border border-[var(--plant-border)] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--plant-ink)] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[var(--plant-primary)]" />
                    Soil Mix Recipe & Drainage Spec
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-semibold text-[var(--plant-primary)]">
                    Target pH {blueprint.soilPhRange}
                  </span>
                </div>

                {/* Proportional Soil Bar */}
                <div className="w-full h-4 rounded-lg overflow-hidden flex border border-[var(--plant-border-soft)]">
                  {blueprint.soilRecipe.map((layer) => (
                    <div
                      key={layer.name}
                      style={{ width: `${layer.pct}%`, backgroundColor: layer.color }}
                      title={`${layer.name}: ${layer.pct}%`}
                      className="h-full transition-all"
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {blueprint.soilRecipe.map((layer) => (
                    <div key={layer.name} className="flex items-start gap-2 text-xs">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0 mt-0.5"
                        style={{ backgroundColor: layer.color }}
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold text-[var(--plant-ink)]">
                          <span className="font-mono tabular-nums">{layer.pct}%</span> {layer.name}
                        </p>
                        <p className="text-[11px] text-[var(--plant-muted)]">{layer.role}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2.5 border-t border-[var(--plant-border-soft)] text-xs space-y-1 text-[var(--plant-ink)]">
                  <p>
                    <span className="font-semibold">Recommended Mix:</span> {plant.soilMix}
                  </p>
                  <p className="text-[var(--plant-muted)]">
                    <span className="font-semibold text-[var(--plant-ink)]">Pot & Drainage Rule:</span>{' '}
                    {potSize} · Spread ~<span className="font-mono tabular-nums">{plant.matureSpreadCm}</span> cm ·{' '}
                    {blueprint.drainageRule}
                  </p>
                </div>
              </section>

              {/* 2. Sunlight Window & Exposure Meter */}
              <section className="rounded-2xl border border-[var(--plant-border)] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--plant-ink)] flex items-center gap-2">
                    <Sun className="w-4 h-4 text-[#D97706]" />
                    Daily Sunlight Target
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-semibold text-[#B45309]">
                    {blueprint.sunlightMin}–{blueprint.sunlightMax} hrs / day
                  </span>
                </div>

                {/* 0-10h Sunlight Spectrum Track */}
                <div className="space-y-1.5">
                  <div className="relative h-3.5 rounded-full bg-[#F1ECE2] border border-[#E5DEC9] overflow-visible">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-[#F59E0B]"
                      style={{ left: `${sunBarMinPct}%`, width: `${sunBarWidthPct}%` }}
                      title={`Optimal ${blueprint.sunlightMin}–${blueprint.sunlightMax} hrs`}
                    />
                    {spaceSunMarkerPct !== null && selectedSpace && (
                      <div
                        className="absolute -top-1 -bottom-1 w-1 rounded-full bg-[var(--plant-primary)]"
                        style={{ left: `${spaceSunMarkerPct}%` }}
                        title={`${selectedSpace.name}: ${selectedSpace.estimatedHours}h/day`}
                      />
                    )}
                  </div>
                  <div className="flex justify-between text-[10px] font-mono tabular-nums text-[var(--plant-muted)]">
                    <span>0h Shade</span>
                    <span>3h Morning</span>
                    <span>6h Direct</span>
                    <span>10h Terrace</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                  <div>
                    <p className="font-semibold text-[var(--plant-ink)]">Best Window & Aspect</p>
                    <p className="text-[var(--plant-muted)] mt-0.5">
                      {blueprint.idealWindow} · {blueprint.idealAspect}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--plant-ink)]">Space Comparison</p>
                    <p className="text-[var(--plant-muted)] mt-0.5">{blueprint.spaceLightFit}</p>
                  </div>
                </div>
              </section>

              {/* 3. Strict Water Limit & Moisture Guardrail */}
              <section className="rounded-2xl border border-[var(--plant-border)] p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--plant-ink)] flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#0284C7]" />
                    Water Limit & Moisture Guardrail
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-semibold text-[#0369A1]">
                    Every {blueprint.adjustedWaterDays}d{' '}
                    {blueprint.adjustedWaterDays !== blueprint.baseWaterDays
                      ? `(base ${blueprint.baseWaterDays}d)`
                      : ''}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                  <div className="p-3 rounded-xl bg-[var(--plant-surface-tint)] border border-[var(--plant-border-soft)]">
                    <p className="text-[11px] text-[var(--plant-muted)]">Dry-Check Trigger</p>
                    <p className="text-sm font-bold font-mono tabular-nums text-[var(--plant-ink)] mt-0.5">
                      Top {blueprint.moistureTriggerCm} cm dry
                    </p>
                  </div>
                  <div className="sm:col-span-2 p-3 rounded-xl bg-[var(--plant-surface-tint)] border border-[var(--plant-border-soft)]">
                    <p className="text-[11px] text-[var(--plant-muted)]">Safe Pour Limit per Session</p>
                    <p className="text-xs font-semibold text-[var(--plant-ink)] mt-0.5">
                      {blueprint.waterVolumeGuide}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2 font-medium">
                  {blueprint.waterLimitRule}
                </p>

                <div className="flex items-start gap-2 text-xs text-[var(--plant-ink)] bg-[#F0F9FF] border border-[#BAE6FD] rounded-xl px-3 py-2">
                  <CloudSun className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">
                      Today in {weather?.city ?? profile?.city ?? 'your city'}:
                    </span>{' '}
                    {blueprint.weatherActionToday}
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-4">
              {/* Planting to Harvest Growth Timeline */}
              <section className="rounded-2xl border border-[var(--plant-border)] p-4 sm:p-5 space-y-3">
                <h3 className="text-sm font-bold text-[var(--plant-ink)] flex items-center gap-2">
                  <CalendarClock className="w-4 h-4 text-[var(--plant-primary)]" />
                  Planting-to-Maturity Stages
                </h3>
                <div className="divide-y divide-[var(--plant-border-soft)]">
                  {blueprint.milestones.map((m) => (
                    <div
                      key={m.phase}
                      className="py-2.5 first:pt-1 last:pb-1 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 text-xs"
                    >
                      <div className="sm:col-span-4">
                        <p className="font-semibold text-[var(--plant-ink)]">{m.phase}</p>
                        <p className="text-[11px] font-mono tabular-nums text-[var(--plant-primary)]">
                          {m.window}
                        </p>
                      </div>
                      <p className="sm:col-span-8 text-[var(--plant-muted)] leading-relaxed">
                        {m.action}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Daily Care Checklist */}
              <section className="rounded-2xl border border-[var(--plant-border)] p-4 sm:p-5 space-y-2.5">
                <h3 className="text-sm font-bold text-[var(--plant-ink)] flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-[var(--plant-primary)]" />
                  30-Second Daily Habit Checklist
                </h3>
                <ul className="space-y-2 text-xs text-[var(--plant-ink)]">
                  {blueprint.dailyChecklist.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[var(--plant-primary)] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Varieties, Feeding, Pruning, Pests */}
              <section className="rounded-2xl border border-[var(--plant-border)] p-4 sm:p-5 space-y-2 text-xs text-[var(--plant-ink)]">
                {plant.recommendedVarieties && plant.recommendedVarieties.length > 0 && (
                  <p>
                    <span className="font-semibold">Recommended Indian Varieties:</span>{' '}
                    {plant.recommendedVarieties.join(' · ')}
                  </p>
                )}
                <p>
                  <span className="font-semibold">Feeding & Fertilizer:</span> {plant.feedingGuidance}
                </p>
                <p>
                  <span className="font-semibold">Pruning & Propagation:</span> {plant.pruningGuidance}{' '}
                  ({plant.propagation})
                </p>
                {plant.commonPests && (
                  <p>
                    <span className="font-semibold">Common Pests & Safe IPM:</span> {plant.commonPests}
                  </p>
                )}
              </section>

              <div className="p-3.5 rounded-xl bg-[#FDF8EF] border border-[#F0DFC2] text-xs text-[#5C3D12] space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                  Precautions & Regional Notes
                </p>
                <p>{plant.precautions}</p>
                <p>{plant.regionalNotes}</p>
              </div>
            </div>
          )}

          {activeTab === 'evidence' && (
            <div className="space-y-4">
              {benefitEntries.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-sm font-bold text-[var(--plant-ink)]">Key Uses & Benefits</h3>
                  <ul className="space-y-2">
                    {benefitEntries.map((line, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[var(--plant-ink)]">
                        <CheckCircle2 className="w-4 h-4 text-[var(--plant-primary)] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="rounded-2xl bg-[var(--plant-surface-tint)] border border-[var(--plant-border)] p-4 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[var(--plant-primary)] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    {plant.evidenceStatus} · {plant.sourceName} (Checked {plant.dateChecked})
                  </p>
                  <button
                    type="button"
                    onClick={handleLiveVerify}
                    disabled={verifyLoading}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-white border border-[var(--plant-border)] text-[var(--plant-primary)] hover:border-[var(--plant-primary)] rounded-lg disabled:opacity-60 whitespace-nowrap"
                  >
                    {verifyLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Search className="w-3 h-3" />
                    )}
                    {verifyLoading ? 'Checking…' : 'Verify Live (GBIF / ICAR)'}
                  </button>
                </div>

                {plant.sourceLinks && plant.sourceLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                    <span className="text-[var(--plant-muted)]">Official portals:</span>
                    {plant.sourceLinks.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--plant-primary)] hover:underline"
                      >
                        {lnk.label}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}

                {verifyError && (
                  <p className="text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-2.5 py-1.5">
                    {verifyError}
                  </p>
                )}

                {taxonomy && taxonomy.found && (
                  <div className="pt-2 border-t border-[var(--plant-border-soft)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--plant-ink)]">
                    <span>
                      <span className="font-semibold">Live GBIF Match:</span>{' '}
                      <span className="italic">{taxonomy.scientificName}</span> · {taxonomy.status} · Family{' '}
                      {taxonomy.family} ({taxonomy.confidence}% match)
                    </span>
                    {taxonomy.gbifUrl && (
                      <a
                        href={taxonomy.gbifUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--plant-primary)] hover:underline"
                      >
                        GBIF #{taxonomy.usageKey} <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                {govVerify && (
                  <div className="pt-2 border-t border-[var(--plant-border-soft)] space-y-2 text-[11px] text-[var(--plant-ink)]">
                    <p className="font-semibold text-[var(--plant-primary)]">
                      Live Grounded Summary (ICAR · IIHR · TNAU · GBIF)
                    </p>
                    <p className="leading-relaxed whitespace-pre-line">{govVerify.summary}</p>
                    {govVerify.sources.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-medium text-[var(--plant-muted)]">Matched public sources:</p>
                        <div className="flex flex-col gap-1">
                          {govVerify.sources.map((src) => (
                            <a
                              key={src.url}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[var(--plant-primary)] hover:underline break-all"
                            >
                              <ExternalLink className="w-3 h-3 shrink-0" />
                              <span>{src.title}</span>
                              {src.isOfficialDomain && (
                                <span className="text-[10px] font-semibold text-[#15803D] shrink-0">
                                  (Official)
                                </span>
                              )}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    <p className="text-[10px] text-[var(--plant-muted)]">{govVerify.disclaimer}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Start Planting & Auto Daily Updates Footer */}
          <div className="pt-4 border-t border-[var(--plant-border-soft)] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--plant-muted)] mb-1">
                Plant Name
              </label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--plant-muted)] mb-1">
                Pot / Container
              </label>
              <input
                type="text"
                value={potSize}
                onChange={(e) => setPotSize(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-medium text-[var(--plant-muted)] mb-1">
                Space
              </label>
              <select
                value={selectedSpaceId}
                onChange={(e) => setSelectedSpaceId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)]"
              >
                {spaces.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleAdd}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-xl transition-colors whitespace-nowrap"
              >
                {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {added ? 'Added + Daily Plan Set!' : 'Start Planting + Daily Plan'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
