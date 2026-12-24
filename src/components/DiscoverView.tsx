import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Scale,
  X,
  ShieldCheck,
  ArrowUpRight,
  Globe,
  ExternalLink,
  Loader2,
  BookOpen,
} from 'lucide-react';
import type {
  GardenSpace,
  GbifSearchItem,
  GbifSearchResponse,
  GbifSpeciesDetail,
  GovDossierResponse,
  PlantCategory,
  PlantRecord,
  SpaceType,
  SunlightLevel,
  UserProfile,
} from '../types/urbanroot';
import { VERIFIED_PLANTS, evaluatePlantForSpace } from '../data/plants';
import { getCurrentIndianSeason } from '../utils/gardenStore';
import {
  fetchLiveSpeciesDetail,
  fetchLiveSpeciesSearch,
  safeFetchJson,
} from '../utils/apiClient';
import { PlantIllustration } from './PlantIllustration';
import { GovDossierModal } from './GovDossierModal';

interface DiscoverViewProps {
  profile: UserProfile;
  spaces: GardenSpace[];
  activeSpaceId: string;
  onSelectSpace: (spaceId: string) => void;
  onOpenPlant: (plant: PlantRecord) => void;
  compareIds: string[];
  onToggleCompare: (plantId: string) => void;
  onClearCompare: () => void;
  onAddPlantFromDossier?: (plant: PlantRecord, spaceId: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | PlantCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'herb', label: 'Herbs & Spices' },
  { id: 'vegetable', label: 'Vegetables' },
  { id: 'fruit', label: 'Fruits' },
  { id: 'flower', label: 'Flowers' },
  { id: 'ornamental', label: 'Ornamentals & Trees' },
  { id: 'climber', label: 'Climbers' },
];

const QUICK_REGISTRY_SEARCHES = [
  'Mangifera indica',
  'Moringa oleifera',
  'Piper nigrum',
  'Santalum album',
  'Saraca asoca',
  'Vetiveria zizanioides',
  'Momordica charantia',
  'Citrus limon',
  'Syzygium cumini',
  'Tinospora cordifolia',
];

export function DiscoverView({
  profile,
  spaces,
  activeSpaceId,
  onSelectSpace,
  onOpenPlant,
  compareIds,
  onToggleCompare,
  onClearCompare,
  onAddPlantFromDossier,
}: DiscoverViewProps) {
  const [sourceMode, setSourceMode] = useState<'curated' | 'registry'>('registry');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | PlantCategory>('all');
  const [spaceFilter, setSpaceFilter] = useState<'all' | SpaceType>('all');
  const [sunFilter, setSunFilter] = useState<'all' | SunlightLevel>('all');
  const [showCompareDrawer, setShowCompareDrawer] = useState(false);

  // Live GBIF Plantae Registry Explorer state
  const [regQuery, setRegQuery] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regResponse, setRegResponse] = useState<GbifSearchResponse | null>(null);

  // Live Official Govt. Dossier + GBIF Full Global Detail Modal state
  const [dossierOpen, setDossierOpen] = useState(false);
  const [dossierLoading, setDossierLoading] = useState(false);
  const [dossierError, setDossierError] = useState<string | null>(null);
  const [dossierTarget, setDossierTarget] = useState({ title: '', scientificName: '' });
  const [dossierResult, setDossierResult] = useState<GovDossierResponse | null>(null);
  const [gbifDetail, setGbifDetail] = useState<GbifSpeciesDetail | null>(null);

  const activeSpace = spaces.find((s) => s.id === activeSpaceId) ?? spaces[0];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_PLANTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (spaceFilter !== 'all' && !p.suitableSpaces.includes(spaceFilter)) return false;
      if (sunFilter !== 'all' && !p.sunlight.includes(sunFilter)) return false;
      if (!q) return true;
      return (
        p.commonName.toLowerCase().includes(q) ||
        p.scientificName.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
        p.localNames.kn.toLowerCase().includes(q) ||
        p.localNames.hi.toLowerCase().includes(q) ||
        (p.recommendedVarieties ?? []).some((v) => v.toLowerCase().includes(q)) ||
        p.shortSummary.toLowerCase().includes(q)
      );
    });
  }, [query, category, spaceFilter, sunFilter]);

  const comparedPlants = VERIFIED_PLANTS.filter((p) => compareIds.includes(p.id));

  const currentSeason = getCurrentIndianSeason();

  const runRegistrySearch = async (overrideQuery?: string, offset = 0) => {
    const q = (overrideQuery ?? regQuery).trim();
    if (overrideQuery !== undefined) setRegQuery(overrideQuery);
    setRegLoading(true);
    setRegError(null);
    try {
      const data = await fetchLiveSpeciesSearch(q, offset);
      setRegResponse(data);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Unable to reach GBIF registry.');
    } finally {
      setRegLoading(false);
    }
  };

  useEffect(() => {
    void runRegistrySearch('', 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openLiveDossier = async (plantName: string, scientificName = '', speciesKey?: number) => {
    setDossierTarget({ title: plantName, scientificName });
    setDossierOpen(true);
    setDossierLoading(true);
    setDossierError(null);
    setDossierResult(null);
    setGbifDetail(null);

    try {
      const [detailData, govRes] = await Promise.all([
        speciesKey ? fetchLiveSpeciesDetail(speciesKey).catch(() => null) : Promise.resolve(null),
        safeFetchJson<GovDossierResponse>('/api/ai/gov-dossier', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plantName,
            scientificName,
            language: profile.language,
          }),
        }),
      ]);

      if (detailData) {
        setGbifDetail(detailData);
      }

      if (govRes.ok && govRes.data) {
        setDossierResult(govRes.data);
      } else if (detailData) {
        // Gracefully construct baseline global dossier from live GBIF data when AI grounding endpoint is busy/unavailable
        const displayName = detailData.vernacularNames[0]?.split('(')[0]?.trim() || plantName;
        setDossierResult({
          dossier: {
            commonName: displayName,
            scientificName: detailData.canonicalName || scientificName || plantName,
            family: detailData.family || 'Plantae',
            regionalNames: detailData.vernacularNames.slice(0, 4).join(', ') || undefined,
            summary: `Verified global botanical record from GBIF (${detailData.occurrenceCount.toLocaleString()} documented observations). Live AI agronomic dossier was temporarily unavailable (${govRes.error ?? 'service busy'}), so global taxonomy, vernacular names, distribution regions, and specimen photos are displayed below along with direct official portal search links.`,
            climateAndSeason:
              detailData.distributions.length > 0
                ? `Documented regions: ${detailData.distributions.slice(0, 5).join(', ')}.`
                : 'Verify regional Indian climate tolerance on ICAR/TNAU portals.',
            sunlightGuidance: 'Match light levels to the plant’s native canopy layer and check container drainage.',
            waterAndIrrigation: 'Check topsoil dryness 2–3 cm deep before watering; avoid stagnant saucers.',
            soilAndPh: 'Use a well-draining loam, compost, and coarse sand/perlite container blend.',
            whatIsNotConfirmed: govRes.error || 'Cultivar-level Indian container trials require live AI grounding.',
          },
          sources: [
            {
              url: detailData.gbifUrl,
              title: `GBIF Species Record #${detailData.key}`,
              isOfficialDomain: true,
            },
            {
              url: `https://icar.org.in`,
              title: 'ICAR — Indian Council of Agricultural Research',
              isOfficialDomain: true,
            },
            {
              url: `https://agritech.tnau.ac.in`,
              title: 'TNAU Agritech Portal',
              isOfficialDomain: true,
            },
          ],
          fetchedAt: detailData.fetchedAt,
          disclaimer:
            'Displaying live GBIF global registry metadata. Re-open later for full AI-grounded ICAR/IIHR/TNAU cultivation synthesis.',
        });
      } else {
        throw new Error(govRes.error || 'Could not compile official plant dossier.');
      }
    } catch (err) {
      setDossierError(
        err instanceof Error ? err.message : 'Unable to fetch full official plant dossier.'
      );
    } finally {
      setDossierLoading(false);
    }
  };

  const handleOpenRegistryItem = (item: GbifSearchItem) => {
    const label = item.commonNames[0] || item.canonicalName;
    void openLiveDossier(label, item.canonicalName, item.speciesKey);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--plant-ink)]">
            Global Online Plant Database
          </h1>
          <p className="text-sm text-[var(--plant-muted)] mt-1">
            Streamed live online from the open GBIF global Plantae registry (every catalogued plant species on Earth) with on-demand ICAR, IIHR, TNAU, and KVK cultivation dossiers.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 bg-[var(--plant-canvas-deep)] rounded-xl self-start shrink-0">
          <button
            type="button"
            onClick={() => {
              setSourceMode('registry');
              if (!regResponse && !regLoading) {
                void runRegistrySearch('', 0);
              }
            }}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
              sourceMode === 'registry'
                ? 'bg-[var(--plant-surface)] text-[var(--plant-primary)] shadow-sm'
                : 'text-[var(--plant-muted)]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Online All Plants
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('curated')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              sourceMode === 'curated'
                ? 'bg-[var(--plant-surface)] text-[var(--plant-primary)] shadow-sm'
                : 'text-[var(--plant-muted)]'
            }`}
          >
            Indian Starters ({VERIFIED_PLANTS.length})
          </button>
        </div>
      </div>

      {sourceMode === 'curated' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {spaces.length > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="discover-space-select" className="text-xs text-[var(--plant-muted)] whitespace-nowrap">
                  Checking fit for:
                </label>
                <select
                  id="discover-space-select"
                  value={activeSpace?.id ?? ''}
                  onChange={(e) => onSelectSpace(e.target.value)}
                  className="px-3 py-2 text-xs font-medium border border-[var(--plant-border)] rounded-lg bg-[var(--plant-surface)] text-[var(--plant-ink)]"
                >
                  {spaces.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-2">
              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCompareDrawer((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[var(--plant-primary)] text-white rounded-lg hover:bg-[var(--plant-primary-hover)] whitespace-nowrap shrink-0"
                >
                  <Scale className="w-3.5 h-3.5" />
                  Compare ({compareIds.length})
                </button>
              )}
              <span className="text-xs font-mono tabular-nums text-[var(--plant-muted)]">
                Showing {filtered.length} of {VERIFIED_PLANTS.length}
              </span>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="plant-card rounded-2xl p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-[var(--plant-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search English, Kannada, Hindi, scientific name, or cultivar (e.g., Arka)..."
                  className="w-full pl-9 pr-3 py-2 text-sm border border-[var(--plant-border)] rounded-lg bg-[var(--plant-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--plant-primary)]/25"
                />
              </div>
              <div className="md:col-span-3">
                <select
                  aria-label="Filter by space type"
                  value={spaceFilter}
                  onChange={(e) => setSpaceFilter(e.target.value as 'all' | SpaceType)}
                  className="w-full px-3 py-2 text-sm border border-[var(--plant-border)] rounded-lg bg-[var(--plant-surface)] text-[var(--plant-ink)]"
                >
                  <option value="all">All space types</option>
                  <option value="balcony">Balcony</option>
                  <option value="terrace">Terrace</option>
                  <option value="indoor">Indoor</option>
                  <option value="windowsill">Windowsill</option>
                  <option value="garden">Open Garden</option>
                </select>
              </div>
              <div className="md:col-span-3">
                <select
                  aria-label="Filter by sunlight"
                  value={sunFilter}
                  onChange={(e) => setSunFilter(e.target.value as 'all' | SunlightLevel)}
                  className="w-full px-3 py-2 text-sm border border-[var(--plant-border)] rounded-lg bg-[var(--plant-surface)] text-[var(--plant-ink)]"
                >
                  <option value="all">All light levels</option>
                  <option value="full_sun">Full sun (5–6+ hrs)</option>
                  <option value="partial_sun">Partial sun (3–5 hrs)</option>
                  <option value="bright_indirect">Bright indirect</option>
                  <option value="low_light">Low light</option>
                </select>
              </div>
            </div>

            {/* Category Segmented Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    category === cat.id
                      ? 'bg-[var(--plant-primary)] text-white'
                      : 'bg-[var(--plant-surface-tint)] text-[var(--plant-ink)] hover:bg-[var(--plant-canvas-deep)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Side-by-Side Comparison Panel */}
          {showCompareDrawer && comparedPlants.length > 0 && (
            <div className="plant-card border-[var(--plant-primary)]/40 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[var(--plant-ink)]">
                  Side-by-Side Comparison ({comparedPlants.length}/3)
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClearCompare}
                    className="text-xs text-[var(--plant-muted)] hover:text-[var(--plant-ink)]"
                  >
                    Clear all
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCompareDrawer(false)}
                    className="p-1 text-[var(--plant-muted)] hover:text-[var(--plant-ink)]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--plant-border-soft)] text-[var(--plant-muted)]">
                      <th className="py-2 pr-4 font-medium">Attribute</th>
                      {comparedPlants.map((p) => (
                        <th key={p.id} className="py-2 px-3 font-semibold text-[var(--plant-ink)] min-w-[180px]">
                          {p.commonName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--plant-border-soft)]">
                    <tr>
                      <td className="py-2.5 pr-4 text-[var(--plant-muted)]">Sunlight</td>
                      {comparedPlants.map((p) => (
                        <td key={p.id} className="py-2.5 px-3 text-[var(--plant-ink)]">{p.sunlightHoursText}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-[var(--plant-muted)]">Pot Size</td>
                      {comparedPlants.map((p) => (
                        <td key={p.id} className="py-2.5 px-3 text-[var(--plant-ink)]">{p.potSizeInches}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-[var(--plant-muted)]">Water & Effort</td>
                      {comparedPlants.map((p) => (
                        <td key={p.id} className="py-2.5 px-3 capitalize text-[var(--plant-ink)]">
                          {p.waterNeed} water · {p.maintenance} effort
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-[var(--plant-muted)]">Varieties</td>
                      {comparedPlants.map((p) => (
                        <td key={p.id} className="py-2.5 px-3 text-[var(--plant-ink)]">
                          {p.recommendedVarieties?.join(', ') || 'Local standard'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-4 text-[var(--plant-muted)]">Evidence Source</td>
                      {comparedPlants.map((p) => (
                        <td key={p.id} className="py-2.5 px-3 text-[var(--plant-primary)]">
                          {p.evidenceStatus} ({p.sourceName})
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Results Grid */}
          {filtered.length === 0 ? (
            <div className="plant-card rounded-2xl p-10 text-center space-y-3">
              <p className="text-base font-medium text-[var(--plant-ink)]">
                Not in the {VERIFIED_PLANTS.length} curated offline plants
              </p>
              <p className="text-sm text-[var(--plant-muted)]">
                Search the live GBIF + ICAR / IIHR / TNAU registry for “{query || 'your plant'}” to fetch full official details.
              </p>
              <button
                type="button"
                onClick={() => {
                  const term = query.trim() || 'India';
                  setSourceMode('registry');
                  void runRegistrySearch(term, 0);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-xl"
              >
                <Globe className="w-3.5 h-3.5" />
                Search Live Official Registry
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((plant) => {
                const match = activeSpace
                  ? evaluatePlantForSpace(
                      plant,
                      activeSpace,
                      currentSeason,
                      profile.goals,
                      profile.hasPetsOrChildren,
                      profile.maintenanceMinutesPerWeek
                    )
                  : null;
                const isCompared = compareIds.includes(plant.id);

                return (
                  <article
                    key={plant.id}
                    className="plant-card rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="h-40 bg-[var(--plant-surface-tint)] border-b border-[var(--plant-border-soft)] overflow-hidden">
                        <PlantIllustration illustrationKey={plant.illustrationKey} className="w-full h-full" />
                      </div>
                      <div className="p-5 space-y-2.5">
                        <div>
                          <p className="text-xs text-[var(--plant-muted)] truncate">
                            <span className="capitalize">{plant.category}</span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="italic">{plant.scientificName}</span>
                          </p>
                          <h3 className="text-lg font-semibold text-[var(--plant-ink)] mt-0.5">
                            {plant.commonName}
                          </h3>
                        </div>

                        <p className="text-xs text-[var(--plant-muted)] line-clamp-2 leading-relaxed">
                          {plant.shortSummary}
                        </p>

                        <div className="pt-1 text-xs text-[var(--plant-ink)] space-y-1">
                          <p>
                            <span className="text-[var(--plant-muted)]">Light:</span> {plant.sunlightHoursText}
                          </p>
                          <p className="truncate">
                            <span className="text-[var(--plant-muted)]">Pot:</span> {plant.potSizeInches}
                          </p>
                          {plant.recommendedVarieties && plant.recommendedVarieties.length > 0 && (
                            <p className="truncate">
                              <span className="text-[var(--plant-muted)]">Cultivars:</span>{' '}
                              {plant.recommendedVarieties.slice(0, 3).join(', ')}
                            </p>
                          )}
                        </div>

                        {match && activeSpace && (
                          <p
                            className={`text-xs font-medium pt-1 ${
                              match.matchTier === 'Good Match'
                                ? 'text-[var(--plant-primary)]'
                                : match.matchTier === 'Possible Match'
                                  ? 'text-[#B45309]'
                                  : 'text-[#B91C1C]'
                            }`}
                          >
                            {activeSpace.name}: {match.matchTier} ({match.score}%)
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[var(--plant-border-soft)] bg-[var(--plant-surface-tint)]/60 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--plant-muted)] truncate">
                        <ShieldCheck className="w-3.5 h-3.5 text-[var(--plant-primary)] shrink-0" />
                        {plant.evidenceStatus}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(plant.id)}
                          className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors ${
                            isCompared
                              ? 'bg-[var(--plant-primary)] text-white border-[var(--plant-primary)]'
                              : 'border-[var(--plant-border)] text-[var(--plant-ink)] hover:bg-[var(--plant-surface)]'
                          }`}
                        >
                          {isCompared ? 'Compared' : 'Compare'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenPlant(plant)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[var(--plant-primary)] hover:bg-[var(--plant-canvas-deep)] rounded-lg transition-colors whitespace-nowrap"
                        >
                          Blueprint <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* Live Official Plant Registry Explorer (GBIF + ICAR/IIHR/TNAU Dossier) */
        <section className="space-y-5">
          <div className="plant-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--plant-ink)] flex items-center gap-2">
                <Globe className="w-4 h-4 text-[var(--plant-primary)]" />
                Live Open Plantae Registry (GBIF API + ICAR / IIHR / TNAU Dossiers)
              </h2>
              <p className="text-xs text-[var(--plant-muted)] leading-relaxed">
                Search across <strong>440,000+ accepted plant species worldwide</strong> via the live open GBIF Species Search API, then click <strong>Load Full Govt. Dossier</strong> on any plant to pull cultivars, soil mix, sunlight, watering, pests, and source citations live from indexed ICAR, IIHR, TNAU, and KVK pages.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={regQuery}
                onChange={(e) => setRegQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void runRegistrySearch(regQuery, 0);
                }}
                placeholder="Search any Indian or botanical plant name (e.g., Ashoka, Jamun, Giloy, Bitter Gourd, Vetiver)..."
                className="flex-1 px-3.5 py-2.5 text-sm border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)]"
              />
              <button
                type="button"
                onClick={() => void runRegistrySearch(regQuery, 0)}
                disabled={regLoading}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] disabled:opacity-50 rounded-xl whitespace-nowrap"
              >
                {regLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                {regLoading ? 'Searching…' : 'Search All Species'}
              </button>
              {regQuery.trim() && (
                <button
                  type="button"
                  onClick={() => void openLiveDossier(regQuery.trim())}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold border border-[var(--plant-primary)] text-[var(--plant-primary)] hover:bg-[var(--plant-surface-tint)] rounded-xl whitespace-nowrap"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Build Dossier Directly
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_REGISTRY_SEARCHES.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => void runRegistrySearch(name, 0)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--plant-border)] bg-[var(--plant-surface-tint)] hover:border-[var(--plant-primary)] text-[var(--plant-ink)] italic"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {regError && (
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {regError}
            </div>
          )}

          {regLoading ? (
            <div className="plant-card rounded-2xl py-16 text-center space-y-2">
              <Loader2 className="w-7 h-7 text-[var(--plant-primary)] animate-spin mx-auto" />
              <p className="text-sm text-[var(--plant-muted)]">Querying live GBIF Plantae taxonomy registry…</p>
            </div>
          ) : regResponse ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--plant-muted)]">
                <span>
                  Scope:{' '}
                  <strong className="text-[var(--plant-ink)]">
                    {regResponse.query ? `“${regResponse.query}”` : 'All Accepted Plantae Species (Global)'}
                  </strong>{' '}
                  ·{' '}
                  <span className="font-mono tabular-nums">
                    {regResponse.totalCount.toLocaleString()}
                  </span>{' '}
                  accepted matches in {regResponse.source}
                </span>
                <span className="font-mono tabular-nums">
                  Offset {regResponse.offset}
                </span>
              </div>

              {regResponse.items.length === 0 ? (
                <div className="plant-card rounded-2xl p-8 text-center space-y-3">
                  <p className="text-sm text-[var(--plant-ink)]">
                    No exact taxonomy matches returned by GBIF for “{regResponse.query}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => void openLiveDossier(regResponse.query)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[var(--plant-primary)] rounded-xl"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Search ICAR / IIHR / TNAU Directly for “{regResponse.query}”
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {regResponse.items.map((item) => (
                    <article
                      key={item.key}
                      className="plant-card rounded-2xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[var(--plant-ink)] italic">
                            {item.canonicalName}
                          </h3>
                          <span className="text-[10px] font-semibold text-[var(--plant-primary)] shrink-0">
                            {item.taxonomicStatus}
                          </span>
                        </div>
                        {item.commonNames.length > 0 && (
                          <p className="text-xs text-[var(--plant-ink)]">
                            {item.commonNames.join(' · ')}
                          </p>
                        )}
                        <p className="text-[11px] text-[var(--plant-muted)]">
                          Family: {item.family}
                          {item.order ? ` · Order: ${item.order}` : ''}
                          {item.genus ? ` · Genus: ${item.genus}` : ''}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-[var(--plant-border-soft)] flex items-center justify-between gap-2">
                        <a
                          href={item.gbifUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--plant-muted)] hover:text-[var(--plant-primary)]"
                        >
                          GBIF #{item.speciesKey} <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleOpenRegistryItem(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] rounded-lg whitespace-nowrap"
                        >
                          <BookOpen className="w-3 h-3" />
                          Load Full Govt. Dossier
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={regLoading || regResponse.offset <= 0}
                  onClick={() =>
                    void runRegistrySearch(
                      regResponse.query,
                      Math.max(0, regResponse.offset - regResponse.limit)
                    )
                  }
                  className="px-4 py-2 text-xs font-semibold border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)] disabled:opacity-40"
                >
                  ← Previous Page
                </button>
                <button
                  type="button"
                  disabled={regLoading || regResponse.endOfRecords}
                  onClick={() =>
                    void runRegistrySearch(
                      regResponse.query,
                      regResponse.offset + regResponse.limit
                    )
                  }
                  className="px-4 py-2 text-xs font-semibold border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)] disabled:opacity-40"
                >
                  Next Page →
                </button>
              </div>
            </div>
          ) : null}
        </section>
      )}

      {dossierOpen && (
        <GovDossierModal
          loading={dossierLoading}
          error={dossierError}
          targetTitle={dossierTarget.title}
          targetScientificName={dossierTarget.scientificName}
          result={dossierResult}
          gbifDetail={gbifDetail}
          spaces={spaces}
          activeSpaceId={activeSpaceId}
          onClose={() => setDossierOpen(false)}
          onAddPlantFromDossier={onAddPlantFromDossier}
        />
      )}
    </div>
  );
}
