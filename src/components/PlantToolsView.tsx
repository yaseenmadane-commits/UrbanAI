import { useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Camera,
  Stethoscope,
  Upload,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  ArrowUpRight,
} from 'lucide-react';
import type {
  LanguageCode,
  PlantRecord,
  UserPlant,
  WeatherContext,
} from '../types/urbanroot';
import { VERIFIED_PLANTS } from '../data/plants';
import { DOCTOR_SCENARIOS, PLANT_ID_SCENARIOS } from '../data/genzPacks';
import { safeFetchJson } from '../utils/apiClient';
import { PlantIllustration } from './PlantIllustration';

interface IdentifyResult {
  imageClarity?: string;
  needsBetterPhoto?: boolean;
  photoRequestPrompt?: string;
  suitabilityReminder?: string;
  candidates?: Array<{
    commonName: string;
    scientificName: string;
    catalogId?: string | null;
    confidenceLabel: string;
    confidencePercent: number;
    visualClues: string[];
    shortOverview: string;
  }>;
}

interface DoctorResult {
  clarityAssessment?: string;
  additionalInfoNeeded?: string;
  possibleCauses?: Array<{
    causeTitle: string;
    likelihood: string;
    explanation: string;
  }>;
  safeFirstChecks?: string[];
  gentleCareSteps?: string[];
  safetyNote?: string;
  whenToSeekExpert?: string;
}

export function IdentifyPlantView({
  language,
  onOpenPlant,
}: {
  language: LanguageCode;
  onOpenPlant: (plant: PlantRecord) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [base64, setBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IdentifyResult | null>(null);

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      const [meta, b64] = dataUrl.split(',');
      const mimeMatch = meta.match(/data:(.*);base64/);
      setBase64(b64 ?? null);
      setMimeType(mimeMatch?.[1] ?? file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleIdentify = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await safeFetchJson<IdentifyResult>('/api/ai/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64 ?? undefined,
          mimeType: mimeType ?? undefined,
          notes,
          knownCatalogSummary: VERIFIED_PLANTS.map((p) => ({
            id: p.id,
            commonName: p.commonName,
            scientificName: p.scientificName,
          })),
          language,
        }),
      });
      if (!res.ok || !res.data) throw new Error(res.error || 'Identification failed.');
      setResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to identify plant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#132217]">Plant Identification</h1>
        <p className="text-sm text-[#4A5D50] mt-1">
          Frame a clear leaf, flower, or stem photo to receive ranked species candidates. Recognition alone does not confirm care suitability.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Viewfinder Card (matches Plant Identification screen in picture) */}
        <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-4">
          <label className="relative block rounded-2xl overflow-hidden border border-[#CFE0CF] cursor-pointer bg-[#193A25]">
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            <div className="relative h-64">
              {preview ? (
                <img
                  src={preview}
                  alt="Plant to identify"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/90">
                  <Upload className="w-8 h-8 text-[#86EFAC] mb-2" />
                  <p className="text-sm font-semibold">Tap to capture or upload leaf photo</p>
                  <p className="text-xs text-white/70 mt-1">
                    Natural daylight with leaf veins or flowers visible works best
                  </p>
                </div>
              )}

              {/* Corner Viewfinder Brackets */}
              <span className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-white/85 rounded-tl-sm" />
              <span className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-white/85 rounded-tr-sm" />
              <span className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-white/85 rounded-bl-sm" />
              <span className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-white/85 rounded-br-sm" />

              {loading && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent py-3 text-center text-xs font-medium text-white">
                  Analyzing...
                </div>
              )}
            </div>
          </label>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">
              Visual clues (optional — scent, stem shape, flower colour)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Compound pinnate leaves with serrated edges..."
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {PLANT_ID_SCENARIOS.map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => setNotes(sc.notes)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[#D5DFD5] bg-[#FAFBF9] hover:border-[#176437] text-[#1E2E23]"
                >
                  Try: {sc.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleIdentify}
            disabled={loading || (!base64 && !notes.trim())}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#176437] to-[#268447] hover:from-[#12512C] hover:to-[#1E6D3B] disabled:opacity-50 rounded-xl transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            {loading ? 'Analyzing...' : 'Identify Plant'}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {error}
            </div>
          )}
        </div>

        {/* Result Sheet (matches Neem / Azadirachta indica / 95% Match card in picture) */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#132217]">Identification Candidates</h2>

          {!result ? (
            <div className="py-14 text-center text-sm text-[#4A5D50] border border-dashed border-[#DCE6DC] rounded-xl">
              Upload a plant photo or enter botanical clues to see top species candidates.
            </div>
          ) : (
            <div className="space-y-4">
              {result.imageClarity && (
                <p className="text-xs text-[#4A5D50]">
                  <span className="font-semibold text-[#132217]">Image clarity:</span> {result.imageClarity}
                </p>
              )}

              {result.needsBetterPhoto && result.photoRequestPrompt && (
                <div className="p-3.5 rounded-xl bg-[#FDF8EF] border border-[#F0DFC2] text-xs text-[#5C3D12] flex gap-2">
                  <HelpCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <span>{result.photoRequestPrompt}</span>
                </div>
              )}

              <div className="space-y-3">
                {result.candidates?.map((cand, idx) => {
                  const matchedCatalog = cand.catalogId
                    ? VERIFIED_PLANTS.find((p) => p.id === cand.catalogId)
                    : undefined;

                  return (
                    <div
                      key={idx}
                      className="border border-[#DCE6DC] rounded-2xl p-4 bg-[#FAFBF9] space-y-3"
                    >
                      <div className="flex items-start gap-3.5">
                        {matchedCatalog && (
                          <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E2ECE2] shrink-0 bg-white">
                            <PlantIllustration illustrationKey={matchedCatalog.illustrationKey} />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-base font-bold text-[#132217]">{cand.commonName}</h3>
                              <p className="text-xs italic text-[#4A5D50]">{cand.scientificName}</p>
                            </div>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold font-mono tabular-nums text-[#176437]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {Math.round(cand.confidencePercent)}% Match
                            </span>
                          </div>
                          <p className="text-xs text-[#243829] mt-1.5 leading-relaxed">
                            {cand.shortOverview}
                          </p>
                        </div>
                      </div>

                      {cand.visualClues?.length > 0 && (
                        <ul className="text-xs text-[#4A5D50] list-disc pl-5 space-y-0.5">
                          {cand.visualClues.map((clue, i) => (
                            <li key={i}>{clue}</li>
                          ))}
                        </ul>
                      )}

                      {matchedCatalog && (
                        <button
                          type="button"
                          onClick={() => onOpenPlant(matchedCatalog)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl"
                        >
                          Learn More <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {result.suitabilityReminder && (
                <p className="text-xs text-[#4A5D50] border-t border-[#E8EFE8] pt-3">
                  {result.suitabilityReminder}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PlantDoctorView({
  userPlants,
  weather,
  language,
}: {
  userPlants: UserPlant[];
  weather: WeatherContext | null;
  language: LanguageCode;
}) {
  const [selectedPlantId, setSelectedPlantId] = useState<string>(userPlants[0]?.id ?? 'other');
  const [symptoms, setSymptoms] = useState('');
  const [careHistory, setCareHistory] = useState(
    'Watered every 2 days; container has bottom drainage holes.'
  );
  const [preview, setPreview] = useState<string | null>(null);
  const [base64, setBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DoctorResult | null>(null);

  const activeUserPlants = userPlants.filter((p) => p.status !== 'removed');
  const effectiveSelectedId =
    selectedPlantId === 'other' || activeUserPlants.some((p) => p.id === selectedPlantId)
      ? selectedPlantId
      : (activeUserPlants[0]?.id ?? 'other');

  const selectedPlant = activeUserPlants.find((p) => p.id === effectiveSelectedId);
  const species = selectedPlant
    ? (VERIFIED_PLANTS.find((v) => v.id === selectedPlant.plantId) ?? selectedPlant.customSpecies)
    : undefined;

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setPreview(dataUrl);
      const [meta, b64] = dataUrl.split(',');
      const mimeMatch = meta.match(/data:(.*);base64/);
      setBase64(b64 ?? null);
      setMimeType(mimeMatch?.[1] ?? file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleAssess = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await safeFetchJson<DoctorResult>('/api/ai/plant-doctor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64 ?? undefined,
          mimeType: mimeType ?? undefined,
          plantName: selectedPlant
            ? `${selectedPlant.nickname}${species ? ` (${species.commonName})` : ''}`
            : 'Garden Plant',
          symptoms,
          careHistory,
          weatherSummary: weather
            ? `${weather.city}: ${weather.temperatureC}°C, ${weather.humidityPct}% RH, ${weather.conditionLabel}`
            : undefined,
          language,
        }),
      });
      if (!res.ok || !res.data) throw new Error(res.error || 'Health check failed.');
      setResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to assess symptoms.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#132217]">Plant Doctor</h1>
        <p className="text-sm text-[#4A5D50] mt-1">
          Reviews leaf photos, care history, and local weather to suggest cautious possible causes and safe first checks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">
              Select Saved Plant
            </label>
            <select
              value={effectiveSelectedId}
              onChange={(e) => setSelectedPlantId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
            >
              {activeUserPlants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nickname} ({p.potSize})
                </option>
              ))}
              <option value="other">Another plant not saved yet</option>
            </select>
          </div>

          <label className="relative block rounded-2xl overflow-hidden border border-dashed border-[#C2D4C2] hover:border-[#176437] cursor-pointer bg-[#FAFBF9]">
            <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            {preview ? (
              <img
                src={preview}
                alt="Plant symptom upload"
                className="w-full h-48 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="py-8 px-4 text-center space-y-1.5">
                <Upload className="w-6 h-6 text-[#176437] mx-auto" />
                <p className="text-xs font-semibold text-[#132217]">
                  Upload close-up leaf or soil photo (optional)
                </p>
                <p className="text-[11px] text-[#4A5D50]">
                  Include both leaf topside and underside when spots or pests appear.
                </p>
              </div>
            )}
          </label>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">
              Observed Symptoms
            </label>
            <textarea
              rows={3}
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="e.g., Brown spots with yellow halos on older leaves, damp soil..."
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {DOCTOR_SCENARIOS.map((sc) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => {
                    setSymptoms(sc.symptoms);
                    setCareHistory(sc.careHistory);
                  }}
                  className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[#D5DFD5] bg-[#FAFBF9] hover:border-[#176437] text-[#1E2E23]"
                >
                  Try: {sc.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">
              Watering, Light & Soil History
            </label>
            <textarea
              rows={2}
              value={careHistory}
              onChange={(e) => setCareHistory(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
            />
          </div>

          <button
            type="button"
            onClick={handleAssess}
            disabled={loading || (!symptoms.trim() && !base64)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#176437] to-[#268447] hover:from-[#12512C] hover:to-[#1E6D3B] disabled:opacity-50 rounded-xl"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Stethoscope className="w-4 h-4" />}
            {loading ? 'Assessing Symptoms...' : 'Assess Possible Causes'}
          </button>

          {error && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {error}
            </div>
          )}
        </div>

        {/* Result Card matching Plant Doctor screen in picture */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E8EFE8] pb-3">
            <h2 className="text-base font-semibold text-[#132217]">Possible Causes & Safe Solution Steps</h2>
            <span className="text-[11px] text-[#4A5D50]">Cautious guidance · Not a lab diagnosis</span>
          </div>

          {!result ? (
            <div className="py-14 text-center text-sm text-[#4A5D50] border border-dashed border-[#DCE6DC] rounded-xl">
              Describe symptoms or upload a photo on the left to see possible causes and safe checks.
            </div>
          ) : (
            <div className="space-y-4">
              {result.possibleCauses && result.possibleCauses.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-[#4A5D50]">Possible Issue / Causes:</p>
                  {result.possibleCauses.map((cause, idx) => (
                    <div key={idx} className="p-4 rounded-xl border border-[#E2ECE2] bg-[#FAFBF9]">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-[#176437]">{cause.causeTitle}</h3>
                        <span className="text-xs font-semibold text-[#B45309]">{cause.likelihood}</span>
                      </div>
                      <p className="text-xs text-[#243829] mt-1 leading-relaxed">{cause.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              {result.safeFirstChecks && result.safeFirstChecks.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#132217]">Safe First Physical Checks</h3>
                  <ul className="space-y-1.5 text-sm text-[#243829]">
                    {result.safeFirstChecks.map((check, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#176437] shrink-0 mt-0.5" />
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.gentleCareSteps && result.gentleCareSteps.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-[#132217]">Solution Steps (Safety-Labelled)</h3>
                  <ul className="space-y-1.5 text-sm text-[#243829]">
                    {result.gentleCareSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#176437] shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.additionalInfoNeeded && (
                <div className="p-3 rounded-xl bg-[#FDF8EF] border border-[#F0DFC2] text-xs text-[#5C3D12] flex gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <span>{result.additionalInfoNeeded}</span>
                </div>
              )}

              {(result.safetyNote || result.whenToSeekExpert) && (
                <div className="p-4 rounded-xl bg-[#F3F8F4] border border-[#DCE8DE] text-xs text-[#1E2E23] space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#176437]" />
                    Treatment Safety & Expert Escalation
                  </p>
                  {result.safetyNote && <p>{result.safetyNote}</p>}
                  {result.whenToSeekExpert && <p className="text-[#4A5D50]">{result.whenToSeekExpert}</p>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
