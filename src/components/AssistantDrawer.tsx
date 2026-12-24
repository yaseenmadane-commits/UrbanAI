import { useState } from 'react';
import { X, Send, Loader2, ShieldCheck } from 'lucide-react';
import type {
  GardenSpace,
  LanguageCode,
  UserPlant,
  UserProfile,
} from '../types/urbanroot';
import { VERIFIED_PLANTS } from '../data/plants';
import { safeFetchJson } from '../utils/apiClient';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface AssistantDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  spaces: GardenSpace[];
  userPlants: UserPlant[];
  language: LanguageCode;
}

const QUICK_PROMPTS = [
  'I travel 10 days a month — which plants from my catalog survive?',
  'Can I grow cherry tomatoes on a north-facing PG window?',
  'My Aloe Vera lower tip feels soft — what should I check first?',
];

export function AssistantDrawer({
  open,
  onClose,
  profile,
  spaces,
  userPlants,
  language,
}: AssistantDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: `Welcome to UrbanRoot Garden Assistant. Ask me about your saved ${spaces.map((s) => s.name).join(' or ') || 'garden'} spaces, plant care checks, or container sizes. I ground every factual answer in UrbanRoot’s verified plant records and tell you when light or space details are missing.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await safeFetchJson<{ answer: string }>('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: nextMessages,
          gardenContext: {
            city: profile.city,
            experience: profile.experience,
            spaces: spaces.map((s) => ({
              name: s.name,
              type: s.type,
              dimensions: s.dimensionsText,
              sunlight: s.sunlight,
              estimatedHours: s.estimatedHours,
              waterAccess: s.waterAccess,
            })),
            savedPlants: userPlants.map((up) => {
              const species =
                VERIFIED_PLANTS.find((vp) => vp.id === up.plantId) ?? up.customSpecies;
              return {
                nickname: up.nickname,
                speciesId: up.plantId,
                commonName: species?.commonName,
                scientificName: species?.scientificName,
                status: up.status,
                potSize: up.potSize,
              };
            }),
          },
          knowledgeBaseSummary: VERIFIED_PLANTS.map((p) => ({
            id: p.id,
            commonName: p.commonName,
            scientificName: p.scientificName,
            sunlightHoursText: p.sunlightHoursText,
            potSizeInches: p.potSizeInches,
            wateringGuidance: p.wateringGuidance,
            precautions: p.precautions,
            evidenceStatus: p.evidenceStatus,
            sourceName: p.sourceName,
          })),
          language,
        }),
      });
      if (!res.ok || !res.data) throw new Error(res.error || 'Assistant request failed.');
      setMessages((prev) => [...prev, { role: 'assistant', text: res.data!.answer }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-white h-full border-l border-[#DCE4DC] flex flex-col shadow-2xl">
        <div className="px-5 py-4 border-b border-[#E5ECE5] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#132217]">UrbanRoot Garden Assistant</h2>
            <p className="text-[11px] text-[#15653A] flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Grounded in verified records & your saved spaces
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garden assistant"
            className="p-2 rounded-lg text-[#4A5D50] hover:bg-[#F1F5F2]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#15653A] text-white ml-8'
                  : 'bg-[#F4F8F4] text-[#132217] border border-[#DCE4DC] mr-6'
              }`}
            >
              {m.text}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#4A5D50]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#15653A]" />
              Checking verified plant records...
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-[#E5ECE5] space-y-3 bg-[#FAFBF9]">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-white border border-[#DCE4DC] text-[#1E2E23] hover:border-[#15653A]"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about watering, light, pots, or plant care..."
              className="flex-1 px-3 py-2 text-sm border border-[#D5DFD5] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#15653A]/25"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="px-3.5 py-2 bg-[#15653A] hover:bg-[#11522F] disabled:opacity-50 text-white rounded-lg"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
