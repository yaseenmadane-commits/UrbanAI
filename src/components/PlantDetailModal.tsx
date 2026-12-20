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
} from 'lucide-react';
import type {
  GardenSpace,
  GovTaxonomyResult,
  GovVerifyResult,
  PlantRecord,
} from '../types/urbanroot';
import { evaluatePlantForSpace } from '../data/plants';
import { PlantIllustration } from './PlantIllustration';

interface PlantDetailModalProps {
  plant: PlantRecord;
  spaces: GardenSpace[];
  activeSpaceId: string;
  onClose: () => void;
  onAddToGarden: (plant: PlantRecord, spaceId: string, nickname: string, potSize: string) => void;
  isCompared: boolean;
  onToggleCompare: (plantId: string) => void;
}

export function PlantDetailModal({
  plant,
  spaces,
  activeSpaceId,
  onClose,
  onAddToGarden,
  isCompared,
  onToggleCompare,
}: PlantDetailModalProps) {
  const [selectedSpaceId, setSelectedSpaceId] = useState(
    spaces.find((s) => s.id === activeSpaceId)?.id ?? spaces[0]?.id ?? ''
  );
  const [nickname, setNickname] = useState(plant.commonName.split('(')[0].trim());
  const [added, setAdded] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [taxonomy, setTaxonomy] = useState<GovTaxonomyResult | null>(null);
  const [govVerify, setGovVerify] = useState<GovVerifyResult | null>(null);

  const selectedSpace = spaces.find((s) => s.id === selectedSpaceId);
  const suitability = selectedSpace
    ? evaluatePlantForSpace(plant, selectedSpace, 'winter', [], false, 45)
    : null;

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
    onAddToGarden(plant, selectedSpaceId, nickname.trim() || plant.commonName, plant.potSizeInches);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const benefitEntries = [
    plant.benefits.culinary && `Culinary: ${plant.benefits.culinary}`,
    plant.benefits.ornamental && `Ornamental: ${plant.benefits.ornamental}`,
    plant.benefits.ecological && `Ecological: ${plant.benefits.ecological}`,
    plant.benefits.cultural && `Cultural: ${plant.benefits.cultural}`,
    plant.benefits.practical && `Practical: ${plant.benefits.practical}`,
  ].filter(Boolean) as string[];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plant-detail-title"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white border border-[#DCE6DC] rounded-3xl shadow-2xl">
        {/* Top Hero Image Header with floating Back & Compare buttons (matches Plant Details in picture) */}
        <div className="relative h-56 bg-[#EEF5EE] border-b border-[#E2ECE2]">
          <PlantIllustration illustrationKey={plant.illustrationKey} className="w-full h-full" />
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#132217] flex items-center justify-center shadow-sm transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(plant.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full shadow-sm transition-colors ${
                isCompared
                  ? 'bg-[#176437] text-white'
                  : 'bg-white/90 hover:bg-white text-[#132217]'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              {isCompared ? 'Compared' : 'Compare'}
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Title & Unboxed Care Metadata */}
          <div>
            <h2 id="plant-detail-title" className="text-2xl font-bold text-[#132217]">
              {plant.commonName}
            </h2>
            <p className="text-sm italic text-[#4A5D50] mt-0.5">{plant.scientificName}</p>
            <p className="text-xs text-[#2F4736] mt-2">
              <span className="capitalize font-medium">{plant.maintenance} Care</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{plant.sunlight[0].replace('_', ' ')}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{plant.petSafe ? 'Pet-friendly' : 'Keep away from pets'}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{plant.localNames.kn} / {plant.localNames.hi}</span>
            </p>
          </div>

          {/* Evidence & Fit Summary + Live Official Verification */}
          <div className="rounded-xl bg-[#F3F8F4] border border-[#DCE8DE] p-3.5 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-[var(--plant-primary)] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                {plant.evidenceStatus} · {plant.sourceName} (Checked {plant.dateChecked})
              </p>
              <button
                type="button"
                onClick={handleLiveVerify}
                disabled={verifyLoading}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold bg-white border border-[var(--plant-border)] text-[var(--plant-primary)] hover:border-[var(--plant-primary)] rounded-lg disabled:opacity-60 whitespace-nowrap"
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
                <span className="text-[#4A5D50]">Official portals:</span>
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

            {suitability && selectedSpace && (
              <p className="text-[#1E2E23]">
                Fit for <span className="font-semibold">{selectedSpace.name}</span>: {suitability.matchTier} ({suitability.score}%) — {suitability.reasons[0] ?? suitability.cautions[0]}
              </p>
            )}

            {verifyError && (
              <p className="text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-2.5 py-1.5">
                {verifyError}
              </p>
            )}

            {taxonomy && taxonomy.found && (
              <div className="pt-2 border-t border-[#DCE8DE] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#1E2E23]">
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
              <div className="pt-2 border-t border-[#DCE8DE] space-y-2 text-[11px] text-[#1E2E23]">
                <p className="font-semibold text-[var(--plant-primary)]">
                  Live Grounded Summary (ICAR · IIHR · TNAU · GBIF)
                </p>
                <p className="leading-relaxed whitespace-pre-line">{govVerify.summary}</p>
                {govVerify.sources.length > 0 && (
                  <div className="space-y-1">
                    <p className="font-medium text-[#4A5D50]">Matched public sources:</p>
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
                <p className="text-[10px] text-[#4A5D50]">{govVerify.disclaimer}</p>
              </div>
            )}
          </div>

          {/* About This Plant */}
          <section className="space-y-1.5">
            <h3 className="text-base font-semibold text-[#132217]">About This Plant</h3>
            <p className="text-sm text-[#35473A] leading-relaxed">{plant.shortSummary}</p>
          </section>

          {/* Benefits with Green Checkmarks (matches picture) */}
          <section className="space-y-2">
            <h3 className="text-base font-semibold text-[#132217]">Benefits</h3>
            <ul className="space-y-2">
              {benefitEntries.map((line, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#243829]">
                  <CheckCircle2 className="w-4 h-4 text-[#176437] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Care Guide Rows (Sunlight / Water / Soil) */}
          <section className="space-y-2.5 pt-2 border-t border-[#E8EFE8]">
            <h3 className="text-base font-semibold text-[#132217]">Care Guide</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-3">
                <Sun className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <p className="text-[#243829]">
                  <span className="font-semibold text-[#132217]">Sunlight:</span> {plant.sunlightHoursText}
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Droplets className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                <p className="text-[#243829]">
                  <span className="font-semibold text-[#132217]">Water:</span> {plant.wateringGuidance}
                </p>
              </div>
              <div className="flex items-start gap-3">
                <Sprout className="w-4 h-4 text-[#176437] shrink-0 mt-0.5" />
                <p className="text-[#243829]">
                  <span className="font-semibold text-[#132217]">Soil & Pot:</span> {plant.soilMix} · {plant.potSizeInches}
                </p>
              </div>
              {plant.recommendedVarieties && plant.recommendedVarieties.length > 0 && (
                <div className="pt-2 text-xs text-[#243829]">
                  <span className="font-semibold text-[#132217]">Recommended Indian Varieties:</span>{' '}
                  {plant.recommendedVarieties.join(' · ')}
                </div>
              )}
              {plant.commonPests && (
                <div className="text-xs text-[#243829]">
                  <span className="font-semibold text-[#132217]">Common Pests & Safe IPM:</span>{' '}
                  {plant.commonPests}
                </div>
              )}
              <div className="text-xs text-[#243829]">
                <span className="font-semibold text-[#132217]">Propagation & Feeding:</span>{' '}
                {plant.propagation} — {plant.feedingGuidance}
              </div>
            </div>
          </section>

          {/* Precautions */}
          <div className="p-3.5 rounded-xl bg-[#FDF8EF] border border-[#F0DFC2] text-xs text-[#5C3D12] space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
              Precautions & Regional Notes
            </p>
            <p>{plant.precautions}</p>
            <p>{plant.regionalNotes}</p>
          </div>

          {/* Add to My Garden Footer */}
          <div className="pt-3 border-t border-[#E8EFE8] flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1">
              <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Nickname</label>
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Space</label>
              <select
                value={selectedSpaceId}
                onChange={(e) => setSelectedSpaceId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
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
              onClick={handleAdd}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {added ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {added ? 'Added to Garden' : 'Add to My Garden'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
