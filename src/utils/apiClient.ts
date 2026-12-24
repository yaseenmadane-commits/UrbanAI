import type {
  GbifSearchResponse,
  GbifSpeciesDetail,
  GovTaxonomyResult,
  WeatherContext,
} from '../types/urbanroot';

export interface SafeFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

export async function safeFetchJson<T>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<SafeFetchResult<T>> {
  try {
    const res = await fetch(input, init);
    const rawText = await res.text();
    const trimmed = rawText.trim();

    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed) as T & { error?: string; message?: string };
        if (!res.ok) {
          const msg =
            (parsed && typeof parsed === 'object' && (parsed.error || parsed.message)) ||
            `Request failed (HTTP ${res.status}).`;
          return { ok: false, status: res.status, data: null, error: msg };
        }
        return { ok: true, status: res.status, data: parsed };
      } catch {
        // Fall through to non-JSON error handling
      }
    }

    const snippet = trimmed.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140);
    if (res.status === 404 || snippet.toLowerCase().includes('page could not be found')) {
      return {
        ok: false,
        status: res.status || 404,
        data: null,
        error:
          'Server endpoint is unavailable on this static/shared preview (HTTP 404). Open the live Development URL for AI-grounded routes.',
      };
    }

    return {
      ok: false,
      status: res.status,
      data: null,
      error: snippet
        ? `Service temporarily unavailable (${res.status}): ${snippet}`
        : `Service returned an empty response (HTTP ${res.status}).`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err instanceof Error ? err.message : 'Network connection unavailable.',
    };
  }
}

interface RawGbifSearchPayload {
  count?: number;
  offset?: number;
  limit?: number;
  endOfRecords?: boolean;
  results?: Array<{
    key?: number;
    nubKey?: number;
    scientificName?: string;
    canonicalName?: string;
    authorship?: string;
    family?: string;
    order?: string;
    genus?: string;
    taxonomicStatus?: string;
    vernacularNames?: Array<{ vernacularName?: string; language?: string }>;
  }>;
}

export async function fetchLiveSpeciesSearch(
  query: string,
  offset = 0
): Promise<GbifSearchResponse> {
  const q = query.trim();
  const local = await safeFetchJson<GbifSearchResponse>(
    `/api/gov/species/search?q=${encodeURIComponent(q)}&offset=${offset}`
  );
  if (local.ok && local.data && Array.isArray(local.data.items)) {
    return local.data;
  }

  // Direct CORS-enabled GBIF fallback so all 446,842+ species work even on static/shared previews
  const limit = 18;
  const searchParams = new URLSearchParams({
    higherTaxonKey: '6',
    rank: 'SPECIES',
    status: 'ACCEPTED',
    limit: String(limit),
    offset: String(Math.max(0, Math.floor(offset))),
  });
  if (q) searchParams.set('q', q);

  const direct = await safeFetchJson<RawGbifSearchPayload>(
    `https://api.gbif.org/v1/species/search?${searchParams.toString()}`
  );
  if (!direct.ok || !direct.data) {
    throw new Error(direct.error || local.error || 'Could not reach live GBIF plant registry.');
  }

  const payload = direct.data;
  const items = (payload.results ?? [])
    .filter((r) => typeof r.key === 'number')
    .map((r) => {
      const engNames = (r.vernacularNames ?? [])
        .filter(
          (v) =>
            v.vernacularName &&
            (!v.language || v.language === 'eng' || v.language === 'hin' || v.language === 'kan')
        )
        .slice(0, 4)
        .map((v) => v.vernacularName as string);
      const speciesKey = r.nubKey ?? r.key!;
      return {
        key: r.key!,
        speciesKey,
        scientificName: r.scientificName ?? r.canonicalName ?? 'Unknown species',
        canonicalName: r.canonicalName ?? r.scientificName ?? 'Unknown species',
        authorship: r.authorship ?? '',
        commonNames: Array.from(new Set(engNames)),
        family: r.family ?? 'Unassigned',
        order: r.order ?? '',
        genus: r.genus ?? '',
        taxonomicStatus: r.taxonomicStatus ?? 'ACCEPTED',
        gbifUrl: `https://www.gbif.org/species/${speciesKey}`,
      };
    });

  return {
    query: q,
    totalCount: payload.count ?? items.length,
    offset: payload.offset ?? offset,
    limit,
    endOfRecords: Boolean(payload.endOfRecords),
    items,
    source: 'GBIF Species Search API (Direct Live Registry)',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchLiveSpeciesDetail(
  speciesKey: number
): Promise<GbifSpeciesDetail | null> {
  const local = await safeFetchJson<GbifSpeciesDetail>(`/api/gov/species/${speciesKey}/detail`);
  if (local.ok && local.data) {
    return local.data;
  }

  const [spRes, vernRes, synRes, distRes, occRes] = await Promise.all([
    safeFetchJson<Record<string, unknown>>(`https://api.gbif.org/v1/species/${speciesKey}`),
    safeFetchJson<{ results?: Array<{ vernacularName?: string; language?: string }> }>(
      `https://api.gbif.org/v1/species/${speciesKey}/vernacularNames?limit=40`
    ),
    safeFetchJson<{ results?: Array<{ scientificName?: string; canonicalName?: string }> }>(
      `https://api.gbif.org/v1/species/${speciesKey}/synonyms?limit=15`
    ),
    safeFetchJson<{ results?: Array<{ locality?: string; country?: string }> }>(
      `https://api.gbif.org/v1/species/${speciesKey}/distributions?limit=30`
    ),
    safeFetchJson<{
      count?: number;
      results?: Array<{
        country?: string;
        media?: Array<{ type?: string; identifier?: string; creator?: string }>;
      }>;
    }>(`https://api.gbif.org/v1/occurrence/search?taxonKey=${speciesKey}&mediaType=StillImage&limit=6`),
  ]);

  if (!spRes.ok || !spRes.data) return null;
  const sp = spRes.data;

  const vernacularNames = Array.from(
    new Set(
      (vernRes.data?.results ?? [])
        .filter((v) => v.vernacularName && v.vernacularName.length < 60)
        .map((v) => `${v.vernacularName}${v.language ? ` (${v.language})` : ''}`)
    )
  ).slice(0, 20);

  const synonyms = Array.from(
    new Set(
      (synRes.data?.results ?? [])
        .map((s) => s.canonicalName || s.scientificName)
        .filter((n): n is string => Boolean(n))
    )
  ).slice(0, 12);

  const distributions = Array.from(
    new Set(
      (distRes.data?.results ?? [])
        .map((d) => [d.locality, d.country].filter(Boolean).join(', '))
        .filter(Boolean)
    )
  ).slice(0, 16);

  const photos: Array<{ url: string; creator?: string; country?: string }> = [];
  const seenUrls = new Set<string>();
  for (const occ of occRes.data?.results ?? []) {
    for (const m of occ.media ?? []) {
      if (m.type === 'StillImage' && m.identifier && !seenUrls.has(m.identifier)) {
        try {
          const parsed = new URL(m.identifier);
          if (parsed.protocol === 'https:') {
            seenUrls.add(m.identifier);
            photos.push({ url: m.identifier, creator: m.creator, country: occ.country });
          }
        } catch {
          continue;
        }
      }
      if (photos.length >= 4) break;
    }
    if (photos.length >= 4) break;
  }

  return {
    key: speciesKey,
    scientificName: String(sp.scientificName ?? ''),
    canonicalName: String(sp.canonicalName ?? sp.scientificName ?? ''),
    authorship: String(sp.authorship ?? ''),
    rank: String(sp.rank ?? 'SPECIES'),
    taxonomicStatus: String(sp.taxonomicStatus ?? 'ACCEPTED'),
    kingdom: String(sp.kingdom ?? 'Plantae'),
    phylum: String(sp.phylum ?? ''),
    className: String(sp.class ?? ''),
    order: String(sp.order ?? ''),
    family: String(sp.family ?? ''),
    genus: String(sp.genus ?? ''),
    vernacularNames,
    synonyms,
    distributions,
    occurrenceCount: occRes.data?.count ?? 0,
    photos,
    gbifUrl: `https://www.gbif.org/species/${speciesKey}`,
    source: 'GBIF Live Global Species Database (Direct)',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchLiveTaxonomy(scientificName: string): Promise<GovTaxonomyResult> {
  const local = await safeFetchJson<GovTaxonomyResult>(
    `/api/gov/taxonomy?name=${encodeURIComponent(scientificName)}`
  );
  if (local.ok && local.data) {
    return local.data;
  }

  const direct = await safeFetchJson<{
    usageKey?: number;
    scientificName?: string;
    canonicalName?: string;
    rank?: string;
    status?: string;
    confidence?: number;
    matchType?: string;
    kingdom?: string;
    order?: string;
    family?: string;
    genus?: string;
  }>(`https://api.gbif.org/v1/species/match?name=${encodeURIComponent(scientificName)}&kingdom=Plantae`);

  if (!direct.ok || !direct.data) {
    throw new Error(direct.error || local.error || 'Could not verify live taxonomy.');
  }

  const data = direct.data;
  const fetchedAt = new Date().toISOString();
  if (!data.usageKey) {
    return {
      found: false,
      query: scientificName,
      matchType: data.matchType ?? 'NONE',
      message: 'No exact Plantae taxonomy record found in GBIF for this name.',
      source: 'GBIF Species Match API',
      fetchedAt,
    };
  }

  return {
    found: true,
    query: scientificName,
    usageKey: data.usageKey,
    scientificName: data.scientificName ?? data.canonicalName ?? scientificName,
    canonicalName: data.canonicalName ?? scientificName,
    rank: data.rank ?? 'SPECIES',
    status: data.status ?? 'ACCEPTED',
    confidence: typeof data.confidence === 'number' ? data.confidence : 0,
    matchType: data.matchType ?? 'EXACT',
    kingdom: data.kingdom ?? 'Plantae',
    order: data.order ?? '',
    family: data.family ?? '',
    genus: data.genus ?? '',
    gbifUrl: `https://www.gbif.org/species/${data.usageKey}`,
    source: 'GBIF Species Match API (Direct)',
    fetchedAt,
  };
}

export async function fetchLiveWeather(city: string): Promise<WeatherContext | null> {
  const local = await safeFetchJson<WeatherContext>(
    `/api/weather?city=${encodeURIComponent(city)}`
  );
  if (local.ok && local.data) {
    return local.data;
  }

  // Direct CORS-enabled Open-Meteo fallback
  let lat = 12.9716;
  let lon = 77.5946;
  let label = city || 'Bengaluru, Karnataka';

  const geo = await safeFetchJson<{
    results?: Array<{ name?: string; admin1?: string; latitude?: number; longitude?: number }>;
  }>(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city || 'Bengaluru')}&count=1&countryCode=IN&format=json`);

  const first = geo.data?.results?.[0];
  if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
    lat = first.latitude;
    lon = first.longitude;
    label = [first.name, first.admin1].filter(Boolean).join(', ') || label;
  }

  const wx = await safeFetchJson<{
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
      precipitation?: number;
      wind_speed_10m?: number;
    };
  }>(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=Asia%2FKolkata`
  );

  const cur = wx.data?.current;
  if (!cur || typeof cur.temperature_2m !== 'number') {
    return {
      city: label,
      temperatureC: 26,
      humidityPct: 62,
      precipitationMm: 0,
      windKmh: 11,
      conditionLabel: 'Live forecast unavailable (seasonal reference)',
      gardeningAdvisory: 'Check topsoil moisture and direct sunlight hours on site before watering.',
      source: 'Regional seasonal baseline',
      fetchedAt: new Date().toISOString(),
      isFallback: true,
    };
  }

  const tempC = Math.round(cur.temperature_2m * 10) / 10;
  const humidityPct = Math.round(cur.relative_humidity_2m ?? 60);
  const precipitationMm = Math.round((cur.precipitation ?? 0) * 10) / 10;
  const windKmh = Math.round(cur.wind_speed_10m ?? 10);

  const gardeningAdvisory =
    precipitationMm >= 5
      ? 'Rain detected — keep balcony drainage holes clear and skip outdoor watering.'
      : tempC >= 34
        ? 'High heat — water in early morning or evening and shield delicate herbs from noon glare.'
        : humidityPct >= 80
          ? 'High humidity — space pots for airflow and inspect undersides for fungal spots.'
          : 'Mild conditions — water only when the top 2–3 cm of potting mix feels dry.';

  return {
    city: label,
    temperatureC: tempC,
    humidityPct,
    precipitationMm,
    windKmh,
    conditionLabel: precipitationMm > 0 ? 'Rain / Showers' : tempC >= 33 ? 'Warm & Bright' : 'Clear / Mild',
    gardeningAdvisory,
    source: 'Open-Meteo Live Weather API (Direct)',
    fetchedAt: new Date().toISOString(),
    isFallback: false,
  };
}
