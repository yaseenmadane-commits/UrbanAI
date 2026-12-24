import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import {
  Plus,
  LayoutGrid,
  Upload,
  Loader2,
  Trash2,
  AlertTriangle,
  Check,
  CheckCircle2,
  Camera,
  FileText,
  Sprout,
} from 'lucide-react';
import type {
  GardenSpace,
  LanguageCode,
  SpaceLayoutSlot,
  SpaceType,
  SunlightLevel,
  WaterAccess,
} from '../types/urbanroot';
import { VERIFIED_PLANTS } from '../data/plants';
import { safeFetchJson } from '../utils/apiClient';
import { PlantIllustration } from './PlantIllustration';
import { BalconyHeroIllustration } from './BalconyHeroBanner';

interface SpacePlannerViewProps {
  spaces: GardenSpace[];
  language: LanguageCode;
  onAddSpace: (space: GardenSpace) => void;
  onUpdateSpace: (space: GardenSpace) => void;
  onDeleteSpace?: (spaceId: string) => void;
}

interface AiSpacePlan {
  layoutSummary?: string;
  verticalGardenAssessment?: string;
  recommendedPotSizes?: string;
  estimatedCapacityNote?: string;
  measurementDisclaimer?: string;
  suggestedZones?: Array<{
    zone: string;
    plantId: string;
    potSize: string;
    placementReason: string;
  }>;
}

const ZONES: SpaceLayoutSlot['zone'][] = [
  'Railing',
  'Wall / Vertical',
  'Floor Corner',
  'Shelf / Stand',
];

export function SpacePlannerView({
  spaces,
  language,
  onAddSpace,
  onUpdateSpace,
  onDeleteSpace,
}: SpacePlannerViewProps) {
  const [selectedId, setSelectedId] = useState(spaces[0]?.id ?? '');
  const activeSpace = spaces.find((s) => s.id === selectedId) ?? spaces[0];

  const [inputMode, setInputMode] = useState<'photo' | 'describe'>('photo');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<SpaceType>('balcony');
  const [newDim, setNewDim] = useState('2.0 m × 1.0 m');
  const [newArea, setNewArea] = useState(2.0);
  const [newSun, setNewSun] = useState<SunlightLevel>('partial_sun');
  const [newHours, setNewHours] = useState(4);
  const [newWater, setNewWater] = useState<WaterAccess>('high');

  const [slotZone, setSlotZone] = useState<SpaceLayoutSlot['zone']>('Railing');
  const [slotPlantId, setSlotPlantId] = useState<string>(VERIFIED_PLANTS[0].id);
  const [slotPotSize, setSlotPotSize] = useState('8–10 inch pot');

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string | null>(null);
  const [spaceNotes, setSpaceNotes] = useState(activeSpace?.notes ?? '');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiPlan, setAiPlan] = useState<AiSpacePlan | null>(null);
  const [appliedBanner, setAppliedBanner] = useState(false);

  useEffect(() => {
    setSpaceNotes(activeSpace?.notes ?? '');
  }, [activeSpace?.id]);

  const handleCreateSpace = () => {
    if (!newName.trim()) return;
    const created: GardenSpace = {
      id: `sp-${Date.now()}`,
      name: newName.trim(),
      type: newType,
      dimensionsText: newDim,
      areaSqM: newArea,
      orientation: 'Unknown',
      sunlight: newSun,
      sunlightHoursKnown: true,
      estimatedHours: newHours,
      waterAccess: newWater,
      ventilation: 'Good',
      verticalSpaceAvailable: newType === 'balcony' || newType === 'terrace',
      notes: '',
      layoutSlots: [],
    };
    onAddSpace(created);
    setSelectedId(created.id);
    setNewName('');
    setShowNewForm(false);
  };

  const handleAddSlot = () => {
    if (!activeSpace) return;
    const newSlot: SpaceLayoutSlot = {
      id: `slot-${Date.now()}`,
      zone: slotZone,
      plantId: slotPlantId,
      potSize: slotPotSize,
      note: 'Added to space layout',
    };
    onUpdateSpace({
      ...activeSpace,
      layoutSlots: [...activeSpace.layoutSlots, newSlot],
    });
  };

  const handleRemoveSlot = (slotId: string) => {
    if (!activeSpace) return;
    onUpdateSpace({
      ...activeSpace,
      layoutSlots: activeSpace.layoutSlots.filter((s) => s.id !== slotId),
    });
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPhotoPreview(result);
      const [meta, b64] = result.split(',');
      const mimeMatch = meta.match(/data:(.*);base64/);
      setPhotoBase64(b64 ?? null);
      setPhotoMime(mimeMatch?.[1] ?? file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeSpace = async () => {
    if (!activeSpace) return;
    if (spaceNotes !== activeSpace.notes) {
      onUpdateSpace({ ...activeSpace, notes: spaceNotes });
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await safeFetchJson<AiSpacePlan>('/api/ai/analyze-space', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: photoBase64 ?? undefined,
          mimeType: photoMime ?? undefined,
          spaceDetails: { ...activeSpace, notes: spaceNotes },
          catalogSummary: VERIFIED_PLANTS.map((p) => ({
            id: p.id,
            commonName: p.commonName,
            potSizeInches: p.potSizeInches,
            sunlightHoursText: p.sunlightHoursText,
          })),
          language,
        }),
      });
      if (!res.ok || !res.data) throw new Error(res.error || 'Unable to analyze space.');
      setAiPlan(res.data);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Space analysis failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplyAiSlots = () => {
    if (!activeSpace || !aiPlan?.suggestedZones?.length) return;
    const validZones: SpaceLayoutSlot[] = aiPlan.suggestedZones
      .filter((z) => VERIFIED_PLANTS.some((p) => p.id === z.plantId))
      .map((z, idx) => ({
        id: `ai-slot-${Date.now()}-${idx}`,
        zone: (ZONES.includes(z.zone as SpaceLayoutSlot['zone'])
          ? z.zone
          : 'Floor Corner') as SpaceLayoutSlot['zone'],
        plantId: z.plantId,
        potSize: z.potSize,
        note: z.placementReason,
      }));

    if (validZones.length > 0) {
      onUpdateSpace({
        ...activeSpace,
        layoutSlots: validZones,
      });
      setAppliedBanner(true);
      setTimeout(() => setAppliedBanner(false), 2500);
    }
  };

  const estimatedMaxPots = activeSpace ? Math.max(2, Math.floor(activeSpace.areaSqM * 4)) : 4;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#132217]">Analyze My Space & Layout</h1>
          <p className="text-sm text-[#4A5D50] mt-1">
            Upload a photo or describe your space to get container, vertical layout, and zone placement guidance.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Growing Space
        </button>
      </div>

      {showNewForm && (
        <div className="bg-white border border-[#176437]/40 rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-[#132217]">Create New Growing Space</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Space Name</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., South Terrace"
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as SpaceType)}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
              >
                <option value="balcony">Balcony</option>
                <option value="terrace">Terrace</option>
                <option value="indoor">Indoor</option>
                <option value="windowsill">Windowsill</option>
                <option value="garden">Garden</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Dimensions</label>
              <input
                type="text"
                value={newDim}
                onChange={(e) => setNewDim(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Approx. Area (m²)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={newArea}
                onChange={(e) => setNewArea(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Sunlight</label>
              <select
                value={newSun}
                onChange={(e) => setNewSun(e.target.value as SunlightLevel)}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
              >
                <option value="full_sun">Full Sun</option>
                <option value="partial_sun">Partial Sun</option>
                <option value="bright_indirect">Bright Indirect</option>
                <option value="low_light">Low Light</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Direct Sun Hours</label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={newHours}
                onChange={(e) => setNewHours(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A5D50] mb-1">Water Access</label>
              <select
                value={newWater}
                onChange={(e) => setNewWater(e.target.value as WaterAccess)}
                className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
              >
                <option value="high">Tap nearby</option>
                <option value="moderate">Moderate</option>
                <option value="low">Limited</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="px-4 py-2 text-xs text-[#4A5D50]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateSpace}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#176437] rounded-xl"
            >
              Save Space
            </button>
          </div>
        </div>
      )}

      {/* Space Tabs */}
      <div className="flex flex-wrap gap-2">
        {spaces.map((sp) => (
          <button
            key={sp.id}
            type="button"
            onClick={() => {
              setSelectedId(sp.id);
              setSpaceNotes(sp.notes);
              setAiPlan(null);
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap ${
              activeSpace?.id === sp.id
                ? 'bg-[#176437] text-white border-[#176437]'
                : 'bg-white text-[#1E2E23] border-[#DCE6DC] hover:bg-[#F3F7F3]'
            }`}
          >
            {sp.name} · {sp.dimensionsText}
          </button>
        ))}
      </div>

      {activeSpace && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Analyze My Space Card (mirrors Space Analysis screen in picture) */}
          <div className="lg:col-span-5 bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFF4EF] rounded-xl">
              <button
                type="button"
                onClick={() => setInputMode('photo')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  inputMode === 'photo' ? 'bg-white text-[#176437] shadow-sm' : 'text-[#4A5D50]'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => setInputMode('describe')}
                className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  inputMode === 'describe' ? 'bg-white text-[#176437] shadow-sm' : 'text-[#4A5D50]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Describe
              </button>
            </div>

            {inputMode === 'photo' ? (
              <label className="relative block rounded-xl overflow-hidden border border-[#D4E2D4] cursor-pointer bg-[#F5F9F5]">
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                <div className="relative h-48">
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt="Uploaded growing space"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full relative">
                      <BalconyHeroIllustration className="w-full h-full opacity-75" />
                      <div className="absolute inset-0 bg-white/55 flex flex-col items-center justify-center p-4 text-center">
                        <Upload className="w-6 h-6 text-[#176437] mb-1.5" />
                        <p className="text-xs font-semibold text-[#132217]">
                          Tap to upload your balcony or room photo
                        </p>
                      </div>
                    </div>
                  )}
                  {/* Viewfinder Corner Brackets */}
                  <span className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-[#16A34A]" />
                  <span className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-[#16A34A]" />
                  <span className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-[#16A34A]" />
                  <span className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-[#16A34A]" />
                </div>
              </label>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">
                  Describe sunlight, railing, shade, and wind
                </label>
                <textarea
                  rows={5}
                  value={spaceNotes}
                  onChange={(e) => setSpaceNotes(e.target.value)}
                  onBlur={() => {
                    if (activeSpace && spaceNotes !== activeSpace.notes) {
                      onUpdateSpace({ ...activeSpace, notes: spaceNotes });
                    }
                  }}
                  placeholder="e.g., East balcony, 2.4 m long railing, morning sun until 11:30 AM..."
                  className="w-full px-3 py-2.5 text-sm border border-[#D5DFD5] rounded-xl"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleAnalyzeSpace}
              disabled={aiLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#176437] to-[#268447] hover:from-[#12512C] hover:to-[#1E6D3B] disabled:opacity-60 rounded-xl transition-colors"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LayoutGrid className="w-4 h-4" />}
              {aiLoading ? 'Analyzing Space...' : 'Analyze My Space'}
            </button>

            {aiError && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] p-3 rounded-xl">
                {aiError}
              </p>
            )}

            {aiPlan && (
              <div className="space-y-3 pt-2 border-t border-[#E8EFE8]">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#ECFDF3] text-[#176437] text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Analysis Complete!
                </div>
                <p className="text-xs text-[#1E2E23] leading-relaxed">{aiPlan.layoutSummary}</p>
                <ul className="space-y-1.5 text-xs text-[#243829]">
                  {aiPlan.verticalGardenAssessment && (
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#176437] shrink-0 mt-0.5" />
                      <span><strong>Vertical Garden:</strong> {aiPlan.verticalGardenAssessment}</span>
                    </li>
                  )}
                  {aiPlan.recommendedPotSizes && (
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#176437] shrink-0 mt-0.5" />
                      <span><strong>Recommended Pots:</strong> {aiPlan.recommendedPotSizes}</span>
                    </li>
                  )}
                </ul>
                {aiPlan.measurementDisclaimer && (
                  <div className="p-3 rounded-xl bg-[#FDF8EF] border border-[#F0DFC2] text-xs text-[#5C3D12] flex gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{aiPlan.measurementDisclaimer}</span>
                  </div>
                )}
                {aiPlan.suggestedZones && aiPlan.suggestedZones.length > 0 && (
                  <button
                    type="button"
                    onClick={handleApplyAiSlots}
                    className="w-full py-2.5 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl"
                  >
                    Apply Suggested Layout to Zone Map →
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Interactive 4-Zone Space Layout Map */}
          <div className="lg:col-span-7 bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8EFE8] pb-4">
              <div>
                <h2 className="text-lg font-semibold text-[#132217]">
                  {activeSpace.name} Zone Plan
                </h2>
                <p className="text-xs text-[#4A5D50] mt-0.5">
                  {activeSpace.type} · {activeSpace.orientation} facing ·{' '}
                  <span className="font-mono tabular-nums">{activeSpace.areaSqM} m²</span> · Capacity:{' '}
                  <span className="font-mono tabular-nums">
                    {activeSpace.layoutSlots.length}/{estimatedMaxPots}
                  </span>{' '}
                  pots
                </p>
              </div>
              {appliedBanner && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#176437]">
                  <Check className="w-3.5 h-3.5" /> Layout updated
                </span>
              )}
              {onDeleteSpace && spaces.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteSpace(activeSpace.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6B7D70] hover:text-[#B91C1C]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete Space
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ZONES.map((zone) => {
                const slots = activeSpace.layoutSlots.filter((s) => s.zone === zone);
                return (
                  <div
                    key={zone}
                    className="rounded-xl border border-[#DCE6DC] bg-[#FAFBF9] p-4 space-y-3 min-h-[150px]"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-semibold text-[#132217]">{zone}</h3>
                      <span className="text-[11px] font-mono tabular-nums text-[#4A5D50]">
                        {slots.length} placed
                      </span>
                    </div>
                    {slots.length === 0 ? (
                      <p className="text-xs text-[#6B7D70] py-4 text-center">
                        No plants assigned yet
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {slots.map((slot) => {
                          const plant = VERIFIED_PLANTS.find((p) => p.id === slot.plantId);
                          return (
                            <div
                              key={slot.id}
                              className="flex items-center gap-2.5 bg-white border border-[#E2ECE2] rounded-xl p-2.5"
                            >
                              <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#F4F8F4] flex items-center justify-center">
                                {plant ? (
                                  <PlantIllustration illustrationKey={plant.illustrationKey} />
                                ) : (
                                  <Sprout className="w-4 h-4 text-[#176437]" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-[#132217] truncate">
                                  {plant?.commonName ?? slot.plantId}
                                </p>
                                <p className="text-[11px] text-[#4A5D50] truncate">{slot.potSize}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveSlot(slot.id)}
                                aria-label="Remove plant from zone"
                                className="p-1.5 text-[#6B7D70] hover:text-[#B91C1C]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#E8EFE8] grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Zone</label>
                <select
                  value={slotZone}
                  onChange={(e) => setSlotZone(e.target.value as SpaceLayoutSlot['zone'])}
                  className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z}>{z}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Plant</label>
                <select
                  value={slotPlantId}
                  onChange={(e) => setSlotPlantId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
                >
                  {VERIFIED_PLANTS.map((p) => (
                    <option key={p.id} value={p.id}>{p.commonName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#4A5D50] mb-1">Container</label>
                <input
                  type="text"
                  value={slotPotSize}
                  onChange={(e) => setSlotPotSize(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-[#D5DFD5] rounded-xl"
                />
              </div>
              <button
                type="button"
                onClick={handleAddSlot}
                className="px-3 py-2 text-xs font-semibold text-white bg-[#176437] hover:bg-[#12512C] rounded-xl whitespace-nowrap"
              >
                Place in Zone
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
