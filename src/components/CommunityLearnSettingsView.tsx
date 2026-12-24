import { useState } from 'react';
import {
  MapPin,
  Clock,
  Phone,
  ShieldCheck,
  MessageSquare,
  Heart,
  BookOpen,
  RotateCcw,
  ExternalLink,
  Search,
  Loader2,
} from 'lucide-react';
import type {
  CommunityTipPost,
  GovVerifyResult,
  LanguageCode,
  PlantTheme,
  SpaceType,
  UserProfile,
} from '../types/urbanroot';
import { LEARN_MODULES, NURSERY_LISTINGS } from '../data/nurseriesAndLearn';
import { safeFetchJson } from '../utils/apiClient';
import { BalconyHeroIllustration } from './BalconyHeroBanner';

export function CommunityAndNurseryView({
  posts,
  city,
  onAddPost,
  onLikePost,
}: {
  posts: CommunityTipPost[];
  city: string;
  onAddPost: (post: CommunityTipPost) => void;
  onLikePost: (postId: string) => void;
}) {
  const [tab, setTab] = useState<'community' | 'nurseries'>('community');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newSpaceType, setNewSpaceType] = useState<SpaceType>('balcony');

  const handlePost = () => {
    if (!newTitle.trim() || !newBody.trim()) return;
    onAddPost({
      id: `c-${Date.now()}`,
      author: `You (${city})`,
      city,
      createdAt: 'Just now',
      title: newTitle.trim(),
      body: newBody.trim(),
      spaceType: newSpaceType,
      isVerifiedTip: false,
      likes: 0,
      commentsCount: 0,
    });
    setNewTitle('');
    setNewBody('');
  };

  const visibleNurseries = NURSERY_LISTINGS.filter(
    (n) => cityFilter === 'all' || n.city === cityFilter
  );

  return (
    <div className="space-y-6">
      {/* Header with [Community | Nursery Connect] segmented switcher matching picture */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#132217]">Community & Nursery Connect</h1>
          <p className="text-sm text-[#4A5D50] mt-1">
            Verified horticultural tips are separated from community posts; nearby nursery listings show verification dates without implying live stock.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 bg-[#EBF1EB] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('community')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'community' ? 'bg-white text-[#176437] shadow-sm' : 'text-[#4A5D50]'
            }`}
          >
            Community
          </button>
          <button
            type="button"
            onClick={() => setTab('nurseries')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              tab === 'nurseries' ? 'bg-white text-[#176437] shadow-sm' : 'text-[#4A5D50]'
            }`}
          >
            Nursery Connect
          </button>
        </div>
      </div>

      {tab === 'community' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#132217]">Share a Balcony Update</h2>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">Space Type</label>
                <select
                  value={newSpaceType}
                  onChange={(e) => setNewSpaceType(e.target.value as SpaceType)}
                  className="w-full px-3 py-2 text-xs border border-[#D5DFD5] rounded-xl bg-white"
                >
                  <option value="balcony">Balcony</option>
                  <option value="terrace">Terrace</option>
                  <option value="indoor">Indoor</option>
                  <option value="windowsill">Windowsill</option>
                  <option value="garden">Garden</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">Headline</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., My balcony garden update!"
                  className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A5D50] mb-1">Practical Details</label>
                <textarea
                  rows={3}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Share pot sizes, soil mix, and sunlight hours..."
                  className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
                />
              </div>
              <button
                type="button"
                onClick={handlePost}
                disabled={!newTitle.trim() || !newBody.trim()}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#176437] hover:bg-[#12512C] disabled:opacity-50 rounded-xl"
              >
                Post Community Update
              </button>
            </div>

            {/* Compact Nearby Nurseries Preview Card (matching picture bottom-right) */}
            <div className="bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#132217]">Nearby Nurseries</h2>
                <button
                  type="button"
                  onClick={() => setTab('nurseries')}
                  className="text-xs font-semibold text-[#176437] hover:underline"
                >
                  See All →
                </button>
              </div>
              {NURSERY_LISTINGS.slice(0, 2).map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl border border-[#E5ECE5] bg-[#FAFBF9] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#132217] truncate">{n.name}</p>
                    <p className="text-xs text-[#4A5D50] truncate">
                      {n.area} · {n.hours}
                    </p>
                  </div>
                  <Phone className="w-4 h-4 text-[#176437] shrink-0" />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {posts.map((post, idx) => (
              <article
                key={post.id}
                className={`bg-white border rounded-2xl overflow-hidden ${
                  post.isVerifiedTip ? 'border-[#176437]/45' : 'border-[#DCE6DC]'
                }`}
              >
                {idx === 0 && (
                  <div className="h-44 border-b border-[#E5ECE5]">
                    <BalconyHeroIllustration className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5D50]">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#132217]">{post.author}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.city}</span>
                      <span aria-hidden="true">·</span>
                      <span>{post.createdAt}</span>
                    </div>
                    {post.isVerifiedTip ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#176437]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified Reference
                      </span>
                    ) : (
                      <span>Community Post</span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-[#132217]">{post.title}</h3>
                  <p className="text-sm text-[#1E2E23] leading-relaxed">{post.body}</p>
                  {post.sourceRef && (
                    <p className="text-xs text-[#176437]">Source: {post.sourceRef}</p>
                  )}

                  <div className="pt-2 flex items-center gap-5 text-xs text-[#4A5D50]">
                    <button
                      type="button"
                      onClick={() => onLikePost(post.id)}
                      className="inline-flex items-center gap-1.5 hover:text-[#176437]"
                    >
                      <Heart className="w-3.5 h-3.5 text-[#DC2626]" />
                      <span className="font-mono tabular-nums">{post.likes}</span> Helpful
                    </button>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span className="font-mono tabular-nums">{post.commentsCount}</span> Replies
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {['all', 'Bengaluru', 'Pune', 'Mumbai'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCityFilter(c)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl ${
                  cityFilter === c
                    ? 'bg-[#176437] text-white'
                    : 'bg-white border border-[#DCE6DC] text-[#1E2E23]'
                }`}
              >
                {c === 'all' ? 'All Listed Cities' : c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleNurseries.map((n) => (
              <div key={n.id} className="bg-white border border-[#DCE6DC] rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-[#132217]">{n.name}</h3>
                    <p className="text-xs text-[#4A5D50] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#176437]" />
                      {n.area}, {n.city}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-[#4A5D50] shrink-0">
                    Checked {n.verifiedDate}
                  </span>
                </div>

                <p className="text-xs text-[#1E2E23]">
                  <span className="text-[#4A5D50]">Focus: </span>
                  {n.specialties.join(' · ')}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-[#4A5D50]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {n.hours}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {n.contact}
                  </span>
                </div>

                <p className="text-[11px] text-[#4A5D50] border-t border-[#E8EFE8] pt-2.5">
                  {n.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const OFFICIAL_PORTALS = [
  { name: 'ICAR Official Portal', url: 'https://icar.org.in', scope: 'National agricultural research' },
  { name: 'ICAR Indian Horticulture e-Pubs', url: 'https://epubs.icar.org.in/index.php/IndHort/article/view/87805', scope: 'Terrace gardening papers' },
  { name: 'ICAR–IIHR Bengaluru', url: 'https://www.iihr.res.in', scope: 'Arka varieties & cocoponics' },
  { name: 'TNAU Agritech Portal', url: 'https://agritech.tnau.ac.in', scope: 'Crop cultivation guides' },
  { name: 'GBIF Species Registry', url: 'https://www.gbif.org', scope: 'Open live taxonomy API' },
];

const QUICK_GOV_QUERIES = [
  'ICAR IIHR terrace garden vegetable mix cocopeat',
  'TNAU tulsi Ocimum cultivation practices',
  'ICAR IIHR chilli leaf curl management',
  'TNAU coriander container sowing season',
];

export function LearnView({ language = 'en' }: { language?: LanguageCode }) {
  const [cat, setCat] = useState<'All' | 'Beginner Guide' | 'Seasonal Checklist' | 'Glossary'>('All');
  const [govQuery, setGovQuery] = useState('');
  const [govLoading, setGovLoading] = useState(false);
  const [govError, setGovError] = useState<string | null>(null);
  const [govResult, setGovResult] = useState<GovVerifyResult | null>(null);

  const filtered = LEARN_MODULES.filter((m) => cat === 'All' || m.category === cat);

  const runGovLookup = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? govQuery).trim();
    if (!q) return;
    if (overrideQuery) setGovQuery(overrideQuery);
    setGovLoading(true);
    setGovError(null);
    try {
      const res = await safeFetchJson<GovVerifyResult>('/api/ai/gov-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, language }),
      });
      if (!res.ok || !res.data) {
        throw new Error(res.error || 'Could not reach government lookup service.');
      }
      setGovResult(res.data);
    } catch (err) {
      setGovError(err instanceof Error ? err.message : 'Unable to fetch official references.');
    } finally {
      setGovLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#132217]">Benefits & Learning Centre</h1>
        <p className="text-sm text-[#4A5D50] mt-1">
          Practical beginner guides, Indian seasonal checklists, and live reference lookup scoped to official ICAR, IIHR, TNAU, and GBIF portals.
        </p>
      </div>

      {/* Live Official Government Reference Lookup */}
      <section className="plant-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[var(--plant-ink)] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[var(--plant-primary)]" />
            Live Official Research Lookup (ICAR · IIHR · TNAU · GBIF)
          </h2>
          <p className="text-xs text-[var(--plant-muted)] leading-relaxed">
            Searches indexed public pages from Indian agricultural research institutions and open registries using live grounding, returning clickable source links. Note: ICAR, IIHR, and TNAU do not offer a public real-time REST API.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={govQuery}
            onChange={(e) => setGovQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void runGovLookup();
            }}
            placeholder="Ask about a plant, potting mix, or pest (e.g., Arka Rakshak tomato pot size)..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-[var(--plant-border)] rounded-xl bg-[var(--plant-surface)]"
          />
          <button
            type="button"
            onClick={() => void runGovLookup()}
            disabled={govLoading || !govQuery.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[var(--plant-primary)] hover:bg-[var(--plant-primary-hover)] disabled:opacity-50 rounded-xl whitespace-nowrap"
          >
            {govLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {govLoading ? 'Searching…' : 'Search Official Sites'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_GOV_QUERIES.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => void runGovLookup(preset)}
              className="px-2.5 py-1 text-[11px] font-medium rounded-lg border border-[var(--plant-border)] bg-[var(--plant-surface-tint)] hover:border-[var(--plant-primary)] text-[var(--plant-ink)]"
            >
              {preset}
            </button>
          ))}
        </div>

        {govError && (
          <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-3 py-2">
            {govError}
          </p>
        )}

        {govResult && (
          <div className="rounded-xl plant-card-soft p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-[var(--plant-primary)]">
                Grounded Result for “{govResult.query}”
              </p>
              <span className="font-mono tabular-nums text-[11px] text-[var(--plant-muted)]">
                {new Date(govResult.fetchedAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <p className="text-sm text-[var(--plant-ink)] leading-relaxed whitespace-pre-line">
              {govResult.summary}
            </p>
            {govResult.sources.length > 0 && (
              <div className="pt-2 border-t border-[var(--plant-border-soft)] space-y-1.5">
                <p className="font-semibold text-[var(--plant-muted)]">Clickable source citations:</p>
                <ul className="space-y-1">
                  {govResult.sources.map((src) => (
                    <li key={src.url}>
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[var(--plant-primary)] hover:underline break-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>{src.title}</span>
                        {src.isOfficialDomain && (
                          <span className="text-[10px] font-semibold text-[#15803D] shrink-0">
                            (Official domain)
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-[11px] text-[var(--plant-muted)]">{govResult.disclaimer}</p>
          </div>
        )}

        <div className="pt-3 border-t border-[var(--plant-border-soft)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-xl border border-[var(--plant-border-soft)] bg-[var(--plant-surface-tint)]/60 hover:border-[var(--plant-primary)] transition-colors flex flex-col gap-0.5"
            >
              <span className="text-xs font-semibold text-[var(--plant-primary)] inline-flex items-center gap-1">
                {portal.name}
                <ExternalLink className="w-3 h-3 shrink-0" />
              </span>
              <span className="text-[11px] text-[var(--plant-muted)]">{portal.scope}</span>
            </a>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Beginner Guide', 'Seasonal Checklist', 'Glossary'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl ${
              cat === c
                ? 'bg-[var(--plant-primary)] text-white'
                : 'bg-white border border-[#DCE6DC] text-[#1E2E23]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((mod) => (
          <article key={mod.id} className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-3">
            <p className="text-xs font-semibold text-[#176437] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              {mod.category}
            </p>
            <h2 className="text-lg font-semibold text-[#132217]">{mod.title}</h2>
            <p className="text-sm text-[#4A5D50] leading-relaxed">{mod.summary}</p>
            <ul className="space-y-1.5 text-xs text-[#1E2E23] list-disc pl-5">
              {mod.points.map((pt, i) => (
                <li key={i}>{pt}</li>
              ))}
            </ul>
            <p className="text-[11px] text-[#4A5D50] pt-2 border-t border-[#E8EFE8]">
              Reference: {mod.source}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

const CITY_REGIONS: Array<{ city: string; region: string }> = [
  { city: 'Bengaluru', region: 'Karnataka' },
  { city: 'Mysuru', region: 'Karnataka' },
  { city: 'Mangaluru', region: 'Karnataka' },
  { city: 'Pune', region: 'Maharashtra' },
  { city: 'Mumbai', region: 'Maharashtra' },
  { city: 'Nagpur', region: 'Maharashtra' },
  { city: 'Chennai', region: 'Tamil Nadu' },
  { city: 'Coimbatore', region: 'Tamil Nadu' },
  { city: 'Madurai', region: 'Tamil Nadu' },
  { city: 'Hyderabad', region: 'Telangana' },
  { city: 'Visakhapatnam', region: 'Andhra Pradesh' },
  { city: 'Kochi', region: 'Kerala' },
  { city: 'Thiruvananthapuram', region: 'Kerala' },
  { city: 'Delhi NCR', region: 'Delhi NCR' },
  { city: 'Jaipur', region: 'Rajasthan' },
  { city: 'Ahmedabad', region: 'Gujarat' },
  { city: 'Surat', region: 'Gujarat' },
  { city: 'Lucknow', region: 'Uttar Pradesh' },
  { city: 'Chandigarh', region: 'Chandigarh' },
  { city: 'Bhopal', region: 'Madhya Pradesh' },
  { city: 'Indore', region: 'Madhya Pradesh' },
  { city: 'Kolkata', region: 'West Bengal' },
  { city: 'Bhubaneswar', region: 'Odisha' },
  { city: 'Guwahati', region: 'Assam' },
  { city: 'Patna', region: 'Bihar' },
];

export function SettingsView({
  profile,
  onUpdateProfile,
  onResetAllData,
}: {
  profile: UserProfile;
  onUpdateProfile: (next: UserProfile) => void;
  onResetAllData: () => void;
}) {
  const [savedNotice, setSavedNotice] = useState(false);

  const handleField = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    const next: UserProfile = { ...profile, [key]: value };
    if (key === 'city') {
      const matched = CITY_REGIONS.find((c) => c.city === value);
      if (matched) next.region = matched.region;
    }
    onUpdateProfile(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-[#132217]">Profile, Language & Preferences</h1>
          <p className="text-sm text-[#4A5D50] mt-1">
            Personalize your city weather context, regional language, and care preferences.
          </p>
        </div>
        {savedNotice && <span className="text-xs font-semibold text-[#176437]">Changes saved</span>}
      </div>

      <div className="bg-white border border-[#DCE6DC] rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">Display Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => handleField('name', e.target.value)}
              placeholder="e.g., Urban Grower (optional)"
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">City / Region</label>
            <select
              value={profile.city}
              onChange={(e) => handleField('city', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
            >
              {CITY_REGIONS.map((item) => (
                <option key={item.city} value={item.city}>
                  {item.city} ({item.region})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">Interface Language</label>
            <select
              value={profile.language}
              onChange={(e) => handleField('language', e.target.value as LanguageCode)}
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4A5D50] mb-1">Experience Level</label>
            <select
              value={profile.experience}
              onChange={(e) => handleField('experience', e.target.value as UserProfile['experience'])}
              className="w-full px-3 py-2 text-sm border border-[#D5DFD5] rounded-xl bg-white"
            >
              <option value="beginner">Beginner Gardener</option>
              <option value="intermediate">Intermediate Home Grower</option>
              <option value="experienced">Experienced Urban Gardener</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E8EFE8] space-y-2.5">
          <p className="text-xs font-semibold text-[var(--plant-ink)]">Plant Theme Palette</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'canopy' as PlantTheme,
                  title: 'Canopy Forest',
                  desc: 'Deep leaf green, sage mist & sprout lime',
                  swatches: ['#0E2B1A', '#176437', '#BEF264'],
                },
                {
                  id: 'monsoon' as PlantTheme,
                  title: 'Monsoon Fern',
                  desc: 'Mist teal, cool fern & rain-washed air',
                  swatches: ['#0C2626', '#0F5C56', '#99F6E4'],
                },
                {
                  id: 'terracotta' as PlantTheme,
                  title: 'Olive & Clay',
                  desc: 'Courtyard olive & warm terracotta pots',
                  swatches: ['#26311B', '#3F5A2A', '#E2875C'],
                },
              ]
            ).map((themeOpt) => {
              const selected = (profile.plantTheme ?? 'canopy') === themeOpt.id;
              return (
                <button
                  key={themeOpt.id}
                  type="button"
                  onClick={() => handleField('plantTheme', themeOpt.id)}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    selected
                      ? 'border-[var(--plant-primary)] bg-[var(--plant-surface-tint)] ring-1 ring-[var(--plant-primary)]'
                      : 'border-[#DCE6DC] bg-white hover:border-[var(--plant-primary)]/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    {themeOpt.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-4 h-4 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-[#132217]">{themeOpt.title}</p>
                  <p className="text-[11px] text-[#4A5D50] mt-0.5 leading-snug">{themeOpt.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#E8EFE8] space-y-3">
          <label className="flex items-center gap-2.5 text-sm text-[#132217] cursor-pointer">
            <input
              type="checkbox"
              checked={profile.hasPetsOrChildren}
              onChange={(e) => handleField('hasPetsOrChildren', e.target.checked)}
              className="rounded accent-[#176437]"
            />
            Show pet and child safety precautions prominently in recommendations
          </label>

          <label className="flex items-center gap-2.5 text-sm text-[#132217] cursor-pointer">
            <input
              type="checkbox"
              checked={profile.weatherAlertsEnabled}
              onChange={(e) => handleField('weatherAlertsEnabled', e.target.checked)}
              className="rounded accent-[#176437]"
            />
            Translate local Open-Meteo weather into cautious balcony care prompts
          </label>
        </div>

        <div className="pt-4 border-t border-[#E8EFE8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-[#4A5D50]">
            All garden spaces, plants, and journal entries are stored locally in your browser.
          </p>
          <button
            type="button"
            onClick={onResetAllData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#E5C5C5] text-[#991B1B] hover:bg-[#FEF2F2] rounded-xl whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Garden Data
          </button>
        </div>
      </div>
    </div>
  );
}
