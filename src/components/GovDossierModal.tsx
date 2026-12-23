import {
  X,
  ExternalLink,
  ShieldCheck,
  Sun,
  Droplets,
  Sprout,
  Bug,
  AlertTriangle,
  Plus,
  Loader2,
  Check,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type {
  GardenSpace,
  GbifSpeciesDetail,
  GovDossierResponse,
  PlantCategory,
  PlantRecord,
} from '../types/urbanroot';

interface GovDossierModalProps {
  loading: boolean;
  error: string | null;
  targetTitle: string;
  targetScientificName: string;
  result: GovDossierResponse | null;
  gbifDetail?: GbifSpeciesDetail | null;
  spaces: GardenSpace[];
  activeSpaceId: string;
  onClose: () => void;
  onAddPlantFromDossier?: (plant: PlantRecord, spaceId: string) => void;
}

export function GovDossierModal({
  loading,
  error,
  targetTitle,
  targetScientificName,
  result,
  gbifDetail,
  spaces,
  activeSpaceId,
  onClose,
  onAddPlantFromDossier,
}: GovDossierModalProps) {
  const [selectedSpaceId, setSelectedSpaceId] = useState(
    spaces.find((s) => s.id === activeSpaceId)?.id ?? spaces[0]?.id ?? ''
  );
  const [saved, setSaved] = useState(false);
  const [hiddenPhotos, setHiddenPhotos] = useState<Record<string, boolean>>({});

  const d = result?.dossier;

  const inferCategory = (raw?: string): PlantCategory => {
    const s = (raw ?? '').toLowerCase();
    if (s.includes('fruit')) return 'fruit';
    if (s.includes('veg')) return 'vegetable';
    if (s.includes('herb') || s.includes('spice') || s.includes('medicinal')) return 'herb';
    if (s.includes('flower')) return 'flower';
    if (s.includes('climb') || s.includes('vine')) return 'climber';
    return 'ornamental';
  };

  const inferWaterIntervalDays = (waterText?: string): { interval: number; level: PlantRecord['waterNeed'] } => {
    const t = (waterText ?? '').toLowerCase();
    if (t.includes('daily') || t.includes('moist') || t.includes('frequent')) {
      return { interval: 1, level: 'high' };
    }
    if (t.includes('drought') || t.includes('dry') || t.includes('week') || t.includes('succulent')) {
      return { interval: 6, level: 'low' };
    }
    return { interval: 3, level: 'moderate' };
  };

  const inferSunHours = (sunText?: string): { min: number; max: number } => {
    const t = (sunText ?? '').toLowerCase();
    if (t.includes('shade') || t.includes('indirect') || t.includes('indoor')) {
      return { min: 1, max: 3 };
    }
    if (t.includes('partial')) {
      return { min: 3, max: 5 };
    }
    return { min: 5, max: 8 };
  };

  const handleSave = () => {
    if (!d || !onAddPlantFromDossier || !selectedSpaceId) return;
    const cat = inferCategory(d.category);
    const waterMeta = inferWaterIntervalDays(d.waterAndIrrigation);
    const sunMeta = inferSunHours(d.sunlightGuidance);
    const illKey: PlantRecord['illustrationKey'] =
      cat === 'fruit'
        ? 'generic_fruit'
        : cat === 'vegetable'
          ? 'generic_veg'
          : cat === 'flower'
            ? 'generic_flower'
            : cat === 'climber'
              ? 'generic_climber'
              : 'generic_herb';

    const synthetic: PlantRecord = {
      id: `live-${(d.scientificName || d.commonName).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      commonName: d.commonName || targetTitle,
      localNames: { kn: d.regionalNames || '-', hi: d.regionalNames || '-' },
      scientificName: d.scientificName || targetScientificName,
      family: d.family || 'Plantae',
      category: cat,
      shortSummary: d.summary,
      suitableSpaces: ['balcony', 'terrace', 'garden'],
      sunlight: sunMeta.min >= 5 ? ['full_sun'] : sunMeta.min >= 3 ? ['partial_sun'] : ['bright_indirect'],
      sunlightHoursText: d.sunlightGuidance || `${sunMeta.min}–${sunMeta.max} hrs natural light`,
      minSunHours: sunMeta.min,
      maxSunHours: sunMeta.max,
      waterNeed: waterMeta.level,
      maintenance: 'moderate',
      seasons: ['year_round'],
      potSizeInches: d.potSizeAndSpacing || '10–14 inch container (check root depth)',
      soilMix: d.soilAndPh || 'Well-draining compost blend',
      drainageCaution: 'Ensure unobstructed drainage holes.',
      matureSpreadCm: 60,
      verticalSuitable: cat === 'climber',
      wateringGuidance: d.waterAndIrrigation || 'Inspect soil moisture before watering.',
      feedingGuidance: d.feedingSchedule || 'Light organic compost as recommended.',
      pruningGuidance: d.pruningAndHarvest || 'Prune dead foliage neatly.',
      propagation: d.propagation || 'See official guide.',
      defaultWaterIntervalDays: waterMeta.interval,
      benefits: { practical: d.usesAndBenefits },
      pollinatorFriendly: true,
      petSafe: true,
      precautions: d.precautionsAndToxicity || 'Check toxicity before placing near pets/children.',
      evidenceStatus: 'Partially verified',
      sourceName: 'Live ICAR / IIHR / TNAU / GBIF Grounded Lookup',
      sourceLinks: (result?.sources ?? []).slice(0, 3).map((s) => ({ label: s.title, url: s.url })),
      recommendedVarieties: d.recommendedVarieties,
      commonPests: d.pestsAndSafeIpm,
      dateChecked: new Date().toISOString().slice(0, 10),
      validatedRegions: ['India (check regional climate notes)'],
      regionalNotes: d.climateAndSeason || '',
      accentColor: '#176437',
      illustrationKey: illKey,
    };

    onAddPlantFromDossier(synthetic, selectedSpaceId);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gov-dossier-title"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto plant-card rounded-3xl shadow-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--plant-border-soft)] pb-4">
          <div>
            <p className="text-[11px] font-semibold text-[var(--plant-primary)] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Live Official Plant Dossier (ICAR · IIHR · TNAU · KVK · GBIF)
            </p>
            <h2 id="gov-dossier-title" className="text-2xl font-bold text-[var(--plant-ink)] mt-1">
              {d?.commonName || targetTitle}
            </h2>
            {(d?.scientificName || targetScientificName) && (
              <p className="text-sm italic text-[var(--plant-muted)]">
                {d?.scientificName || targetScientificName}
                {d?.family ? ` · Family ${d.family}` : ''}
                {d?.regionalNames ? ` · ${d.regionalNames}` : ''}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dossier"
            className="w-9 h-9 rounded-full border border-[var(--plant-border)] flex items-center justify-center text-[var(--plant-muted)] hover:text-[var(--plant-ink)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {gbifDetail && (
          <div className="space-y-3 pb-4 border-b border-[var(--plant-border-soft)]">
            {gbifDetail.photos.filter((p) => !hiddenPhotos[p.url]).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {gbifDetail.photos
                  .filter((p) => !hiddenPhotos[p.url])
                  .map((photo) => (
                    <a
                      key={photo.url}
                      href={photo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative h-24 rounded-xl overflow-hidden border border-[var(--plant-border-soft)] bg-[var(--plant-surface-tint)] block"
                    >
                      <img
                        src={photo.url}
                        alt={gbifDetail.canonicalName}
                        loading="lazy"
                        onError={() =>
                          setHiddenPhotos((prev) => ({ ...prev, [photo.url]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl plant-card-soft space-y-1">
                <p className="font-semibold text-[var(--plant-primary)]">
                  Global Taxonomy (Live GBIF #{gbifDetail.key})
                </p>
                <p className="text-[var(--plant-ink)]">
                  {[
                    gbifDetail.kingdom,
                    gbifDetail.phylum,
                    gbifDetail.className,
                    gbifDetail.order,
                    gbifDetail.family,
                    gbifDetail.genus,
                  ]
                    .filter(Boolean)
                    .join(' → ')}
                </p>
                <p className="text-[var(--plant-muted)] font-mono tabular-nums">
                  {gbifDetail.occurrenceCount.toLocaleString()} documented global observations
                </p>
                <a
                  href={gbifDetail.gbifUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--plant-primary)] font-semibold hover:underline"
                >
                  Open Live GBIF Record <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-3 rounded-xl plant-card-soft space-y-1">
                <p className="font-semibold text-[var(--plant-ink)]">
                  Global Names & Distribution
                </p>
                {gbifDetail.vernacularNames.length > 0 && (
                  <p className="text-[var(--plant-muted)] line-clamp-2">
                    <span className="font-medium text-[var(--plant-ink)]">Names:</span>{' '}
                    {gbifDetail.vernacularNames.slice(0, 8).join(', ')}
                  </p>
                )}
                {gbifDetail.synonyms.length > 0 && (
                  <p className="text-[var(--plant-muted)] line-clamp-1 italic">
                    <span className="not-italic font-medium text-[var(--plant-ink)]">Synonyms:</span>{' '}
                    {gbifDetail.synonyms.slice(0, 4).join(', ')}
                  </p>
                )}
                {gbifDetail.distributions.length > 0 && (
                  <p className="text-[var(--plant-muted)] line-clamp-1">
                    <span className="font-medium text-[var(--plant-ink)]">Regions:</span>{' '}
                    {gbifDetail.distributions.slice(0, 6).join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-[var(--plant-primary)] animate-spin mx-auto" />
            <p className="text-sm font-medium text-[var(--plant-ink)]">
              Searching ICAR, ICAR–IIHR, TNAU Agritech, KVK & GBIF for every verified detail…
            </p>
            <p className="text-xs text-[var(--plant-muted)]">
              Compiling varieties, soil mix, sunlight, watering, pests & source citations.
            </p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            {error}
          </div>
        ) : d ? (
          <div className="space-y-5 text-sm">
            {/* At-a-glance Soil, Sunlight & Water Limit Specs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[var(--plant-surface-tint)] border border-[var(--plant-border-soft)]">
                <p className="text-[11px] font-semibold text-[var(--plant-primary)]">Soil & pH</p>
                <p className="text-[var(--plant-ink)] mt-0.5 line-clamp-2">
                  {d.soilAndPh || 'Well-draining compost blend'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--plant-surface-tint)] border border-[var(--plant-border-soft)]">
                <p className="text-[11px] font-semibold text-[#B45309]">Sunlight Target</p>
                <p className="text-[var(--plant-ink)] mt-0.5 line-clamp-2">
                  {d.sunlightGuidance || d.climateAndSeason || 'Verify sunlight requirements'}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[var(--plant-surface-tint)] border border-[var(--plant-border-soft)]">
                <p className="text-[11px] font-semibold text-[#0284C7]">Water Limit</p>
                <p className="text-[var(--plant-ink)] mt-0.5 line-clamp-2">
                  {d.waterAndIrrigation || 'Check soil dryness before watering'}
                </p>
              </div>
            </div>

            <p className="text-[var(--plant-ink)] leading-relaxed">{d.summary}</p>

            {d.recommendedVarieties && d.recommendedVarieties.length > 0 && (
              <div className="p-3.5 rounded-xl plant-card-soft space-y-1.5">
                <p className="text-xs font-semibold text-[var(--plant-primary)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Recommended Indian Cultivars / Varieties
                </p>
                <p className="text-xs text-[var(--plant-ink)]">
                  {d.recommendedVarieties.join(' · ')}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-xl plant-card-soft space-y-1">
                <p className="font-semibold text-[var(--plant-ink)] flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-[#D97706]" /> Climate, Season & Sunlight
                </p>
                <p className="text-[var(--plant-muted)] leading-relaxed">
                  {d.climateAndSeason || 'Not specified in indexed references.'}
                </p>
                {d.sunlightGuidance && (
                  <p className="text-[var(--plant-ink)]">{d.sunlightGuidance}</p>
                )}
              </div>

              <div className="p-3.5 rounded-xl plant-card-soft space-y-1">
                <p className="font-semibold text-[var(--plant-ink)] flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-[#0284C7]" /> Water & Irrigation
                </p>
                <p className="text-[var(--plant-muted)] leading-relaxed">
                  {d.waterAndIrrigation || 'Check soil moisture by touch.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl plant-card-soft space-y-1">
                <p className="font-semibold text-[var(--plant-ink)] flex items-center gap-1.5">
                  <Sprout className="w-3.5 h-3.5 text-[var(--plant-primary)]" /> Soil, pH, Pot Size & Spacing
                </p>
                <p className="text-[var(--plant-muted)] leading-relaxed">{d.soilAndPh}</p>
                {d.potSizeAndSpacing && (
                  <p className="text-[var(--plant-ink)]">{d.potSizeAndSpacing}</p>
                )}
                {d.suitableSpaces && (
                  <p className="text-[var(--plant-muted)]">Spaces: {d.suitableSpaces}</p>
                )}
              </div>

              <div className="p-3.5 rounded-xl plant-card-soft space-y-1">
                <p className="font-semibold text-[var(--plant-ink)] flex items-center gap-1.5">
                  <Bug className="w-3.5 h-3.5 text-[#B45309]" /> Pests, Diseases & Safe IPM
                </p>
                <p className="text-[var(--plant-muted)] leading-relaxed">
                  {d.pestsAndSafeIpm || 'Monitor leaves regularly for aphids, mites, and fungal spots.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              {d.propagation && (
                <div className="p-3 rounded-xl border border-[var(--plant-border-soft)]">
                  <p className="font-semibold text-[var(--plant-ink)] mb-1">Propagation</p>
                  <p className="text-[var(--plant-muted)] leading-relaxed">{d.propagation}</p>
                </div>
              )}
              {d.feedingSchedule && (
                <div className="p-3 rounded-xl border border-[var(--plant-border-soft)]">
                  <p className="font-semibold text-[var(--plant-ink)] mb-1">Feeding & Manure</p>
                  <p className="text-[var(--plant-muted)] leading-relaxed">{d.feedingSchedule}</p>
                </div>
              )}
              {d.pruningAndHarvest && (
                <div className="p-3 rounded-xl border border-[var(--plant-border-soft)]">
                  <p className="font-semibold text-[var(--plant-ink)] mb-1">Pruning & Harvest</p>
                  <p className="text-[var(--plant-muted)] leading-relaxed">{d.pruningAndHarvest}</p>
                </div>
              )}
            </div>

            {d.usesAndBenefits && (
              <div className="text-xs space-y-1">
                <p className="font-semibold text-[var(--plant-ink)]">Documented Uses</p>
                <p className="text-[var(--plant-muted)] leading-relaxed">{d.usesAndBenefits}</p>
              </div>
            )}

            {(d.precautionsAndToxicity || d.whatIsNotConfirmed) && (
              <div className="p-3.5 rounded-xl bg-[#FDF8EF] border border-[#F0DFC2] text-xs text-[#5C3D12] space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                  Safety Precautions & Evidence Gaps
                </p>
                {d.precautionsAndToxicity && <p>{d.precautionsAndToxicity}</p>}
                {d.whatIsNotConfirmed && (
                  <p className="italic">Not confirmed on official pages: {d.whatIsNotConfirmed}</p>
                )}
              </div>
            )}

            {result && result.sources.length > 0 && (
              <div className="pt-3 border-t border-[var(--plant-border-soft)] space-y-2 text-xs">
                <p className="font-semibold text-[var(--plant-primary)]">
                  Official Grounded Source Citations ({result.sources.length})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {result.sources.map((src) => (
                    <a
                      key={src.url}
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[var(--plant-primary)] hover:underline truncate"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{src.title}</span>
                      {src.isOfficialDomain && (
                        <span className="text-[10px] font-semibold text-[#15803D] shrink-0">
                          (Official)
                        </span>
                      )}
                    </a>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--plant-muted)]">{result.disclaimer}</p>
              </div>
            )}

            {onAddPlantFromDossier && spaces.length > 0 && (
              <div className="pt-4 border-t border-[var(--plant-border-soft)] flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                <div className="flex-1">
                  <label className="block text-[11px] font-medium text-[var(--plant-muted)] mb-1">
                    Save to Growing Space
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
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-xl whitespace-nowrap"
                >
                  {saved ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {saved ? 'Added + Daily Updates Set!' : 'Start Growing + Daily Plan'}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
