import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const MODEL_CANDIDATES = ['gemini-helium', 'gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractReadableError(rawMessage: string): string {
  const trimmed = rawMessage.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      return parsed.error?.message || parsed.message || trimmed;
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

function isTransientDemandError(error: unknown): boolean {
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('temporarily')
  );
}

async function callWithModelFallback<T>(
  runner: (modelId: string) => Promise<T>
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < MODEL_CANDIDATES.length; i++) {
    const modelId = MODEL_CANDIDATES[i];
    try {
      return await runner(modelId);
    } catch (err) {
      lastError = err;
      if (isTransientDemandError(err) && i < MODEL_CANDIDATES.length - 1) {
        await new Promise((r) => setTimeout(r, 350));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function handleApiError(res: Response, error: unknown, contextLabel: string) {
  const rawMessage =
    error instanceof Error ? error.message : 'An unexpected server error occurred.';
  const message = extractReadableError(rawMessage);
  console.error(`[UrbanRoot API Error - ${contextLabel}]:`, error);

  const lower = message.toLowerCase();
  if (lower.includes('api_key') || lower.includes('permission_denied') || lower.includes('403')) {
    res.status(403).json({
      error:
        'AI API access could not be authorized. Please verify your GEMINI_API_KEY in Settings > Secrets.',
    });
    return;
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    res.status(429).json({
      error:
        'Rate limit or quota reached for the AI service. Please wait a moment and try again.',
    });
    return;
  }
  if (
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded')
  ) {
    res.status(503).json({
      error:
        'The AI service is experiencing temporary high demand. Please try again in a few seconds.',
    });
    return;
  }
  res.status(500).json({ error: message });
}

function safeParseJson<T>(rawText: string | undefined, fallback: T): T {
  const raw = (rawText ?? '').trim();
  if (!raw) return fallback;
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

const CITY_COORDS: Record<string, { lat: number; lon: number; label: string }> = {
  Bengaluru: { lat: 12.9716, lon: 77.5946, label: 'Bengaluru, Karnataka' },
  Mysuru: { lat: 12.2958, lon: 76.6394, label: 'Mysuru, Karnataka' },
  Mangaluru: { lat: 12.9141, lon: 74.856, label: 'Mangaluru, Karnataka' },
  Mumbai: { lat: 19.076, lon: 72.8777, label: 'Mumbai, Maharashtra' },
  Pune: { lat: 18.5204, lon: 73.8567, label: 'Pune, Maharashtra' },
  Nagpur: { lat: 21.1458, lon: 79.0882, label: 'Nagpur, Maharashtra' },
  Chennai: { lat: 13.0827, lon: 80.2707, label: 'Chennai, Tamil Nadu' },
  Coimbatore: { lat: 11.0168, lon: 76.9558, label: 'Coimbatore, Tamil Nadu' },
  Madurai: { lat: 9.9252, lon: 78.1198, label: 'Madurai, Tamil Nadu' },
  Hyderabad: { lat: 17.385, lon: 78.4867, label: 'Hyderabad, Telangana' },
  Visakhapatnam: { lat: 17.6868, lon: 83.2185, label: 'Visakhapatnam, Andhra Pradesh' },
  Kochi: { lat: 9.9312, lon: 76.2673, label: 'Kochi, Kerala' },
  Thiruvananthapuram: { lat: 8.5241, lon: 76.9366, label: 'Thiruvananthapuram, Kerala' },
  'Delhi NCR': { lat: 28.6139, lon: 77.209, label: 'Delhi NCR' },
  Jaipur: { lat: 26.9124, lon: 75.7873, label: 'Jaipur, Rajasthan' },
  Ahmedabad: { lat: 23.0225, lon: 72.5714, label: 'Ahmedabad, Gujarat' },
  Surat: { lat: 21.1702, lon: 72.8311, label: 'Surat, Gujarat' },
  Lucknow: { lat: 26.8467, lon: 80.9462, label: 'Lucknow, Uttar Pradesh' },
  Chandigarh: { lat: 30.7333, lon: 76.7794, label: 'Chandigarh' },
  Bhopal: { lat: 23.2599, lon: 77.4126, label: 'Bhopal, Madhya Pradesh' },
  Indore: { lat: 22.7196, lon: 75.8577, label: 'Indore, Madhya Pradesh' },
  Kolkata: { lat: 22.5726, lon: 88.3639, label: 'Kolkata, West Bengal' },
  Bhubaneswar: { lat: 20.2961, lon: 85.8245, label: 'Bhubaneswar, Odisha' },
  Guwahati: { lat: 26.1445, lon: 91.7362, label: 'Guwahati, Assam' },
  Patna: { lat: 25.5941, lon: 85.1376, label: 'Patna, Bihar' },
};

async function resolveCityCoords(
  cityName: string
): Promise<{ lat: number; lon: number; label: string }> {
  const trimmed = cityName.trim();
  if (!trimmed) return CITY_COORDS.Bengaluru;
  const exact = CITY_COORDS[trimmed];
  if (exact) return exact;
  const ciMatch = Object.entries(CITY_COORDS).find(
    ([k]) => k.toLowerCase() === trimmed.toLowerCase()
  );
  if (ciMatch) return ciMatch[1];

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=1&countryCode=IN&format=json`;
    const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(4000) });
    if (geoRes.ok) {
      const geoData = (await geoRes.json()) as {
        results?: Array<{
          name?: string;
          admin1?: string;
          latitude?: number;
          longitude?: number;
        }>;
      };
      const first = geoData.results?.[0];
      if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
        const label = [first.name, first.admin1].filter(Boolean).join(', ') || trimmed;
        return { lat: first.latitude, lon: first.longitude, label };
      }
    }
  } catch {
    // Fallback below
  }
  return CITY_COORDS.Bengaluru;
}

function buildGardeningAdvisory(tempC: number, humidity: number, rainMm: number, windKmh: number): string {
  if (rainMm >= 5) {
    return 'Heavy rainfall detected: check balcony pot drainage holes, empty standing saucers, and shelter succulents like Aloe Vera.';
  }
  if (tempC >= 33) {
    return 'Warm afternoon heat: check topsoil moisture in small pots by evening and shield tender herbs like Mint or Coriander from harsh midday sun.';
  }
  if (humidity >= 78) {
    return 'Elevated humidity: inspect leaf undersides for aphids or leaf-spot fungus, water at soil base, and allow good airflow between containers.';
  }
  if (windKmh >= 22) {
    return 'Breezy balcony conditions: check tall staked climbers and faster soil drying in terracotta pots.';
  }
  return 'Mild urban growing conditions: inspect soil moisture by touch before watering rather than following a fixed calendar.';
}

function interpretWmoCode(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Misty / Overcast';
  if (code <= 67) return 'Light to moderate rain';
  if (code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm activity';
  return 'Variable sky';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'UrbanRoot AI' });
  });

  app.get('/api/weather', async (req: Request, res: Response) => {
    const cityParam = typeof req.query.city === 'string' ? req.query.city : 'Bengaluru';
    const cityEntry = await resolveCityCoords(cityParam);
    const fetchedAt = new Date().toISOString();

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${cityEntry.lat}&longitude=${cityEntry.lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FKolkata`;
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) {
        throw new Error(`Weather upstream returned ${response.status}`);
      }
      const data = (await response.json()) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          precipitation?: number;
          wind_speed_10m?: number;
          weather_code?: number;
        };
      };
      const cur = data.current;
      if (!cur || typeof cur.temperature_2m !== 'number') {
        throw new Error('Weather payload missing current metrics');
      }
      const tempC = Math.round(cur.temperature_2m * 10) / 10;
      const humidityPct = Math.round(cur.relative_humidity_2m ?? 60);
      const precipitationMm = Math.round((cur.precipitation ?? 0) * 10) / 10;
      const windKmh = Math.round(cur.wind_speed_10m ?? 10);
      const conditionLabel = interpretWmoCode(cur.weather_code ?? 1);

      res.json({
        city: cityEntry.label,
        temperatureC: tempC,
        humidityPct,
        precipitationMm,
        windKmh,
        conditionLabel,
        gardeningAdvisory: buildGardeningAdvisory(tempC, humidityPct, precipitationMm, windKmh),
        source: 'Open-Meteo Live Weather API',
        fetchedAt,
        isFallback: false,
      });
    } catch {
      res.json({
        city: cityEntry.label,
        temperatureC: 26,
        humidityPct: 62,
        precipitationMm: 0,
        windKmh: 11,
        conditionLabel: 'Live forecast unavailable (seasonal reference)',
        gardeningAdvisory:
          'Weather provider is temporarily unreachable. Microclimates vary across balconies — check topsoil moisture and direct sun hours on site.',
        source: 'Regional seasonal baseline (live weather unavailable)',
        fetchedAt,
        isFallback: true,
      });
    }
  });

  // Live open GBIF Species Match API (taxonomic verification, no API key required)
  app.get('/api/gov/taxonomy', async (req: Request, res: Response) => {
    const rawName = typeof req.query.name === 'string' ? req.query.name.trim() : '';
    if (!rawName || rawName.length > 120) {
      res.status(400).json({ error: 'Please provide a valid scientific plant name.' });
      return;
    }

    const fetchedAt = new Date().toISOString();
    try {
      const apiUrl = `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(rawName)}&kingdom=Plantae`;
      const response = await fetch(apiUrl, { signal: AbortSignal.timeout(6000) });
      if (!response.ok) {
        throw new Error(`GBIF API returned status ${response.status}`);
      }
      const data = (await response.json()) as {
        usageKey?: number;
        scientificName?: string;
        canonicalName?: string;
        rank?: string;
        status?: string;
        confidence?: number;
        matchType?: string;
        kingdom?: string;
        phylum?: string;
        order?: string;
        family?: string;
        genus?: string;
      };

      if (!data.usageKey) {
        res.json({
          found: false,
          query: rawName,
          matchType: data.matchType ?? 'NONE',
          message: 'No exact Plantae taxonomy record found in GBIF for this name.',
          source: 'GBIF Species Match API',
          fetchedAt,
        });
        return;
      }

      res.json({
        found: true,
        query: rawName,
        usageKey: data.usageKey,
        scientificName: data.scientificName ?? data.canonicalName ?? rawName,
        canonicalName: data.canonicalName ?? rawName,
        rank: data.rank ?? 'SPECIES',
        status: data.status ?? 'ACCEPTED',
        confidence: typeof data.confidence === 'number' ? data.confidence : 0,
        matchType: data.matchType ?? 'EXACT',
        kingdom: data.kingdom ?? 'Plantae',
        order: data.order ?? '',
        family: data.family ?? '',
        genus: data.genus ?? '',
        gbifUrl: `https://www.gbif.org/species/${data.usageKey}`,
        source: 'GBIF Species Match API',
        fetchedAt,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach GBIF API.';
      res.status(502).json({
        error: `Live GBIF taxonomy lookup failed: ${message}`,
        source: 'GBIF Species Match API',
        fetchedAt,
      });
    }
  });

  // Live Google Search Grounding scoped to official Indian government & research portals
  app.post('/api/ai/gov-verify', async (req: Request, res: Response) => {
    try {
      const { query, plantName, scientificName, language } = req.body as {
        query?: string;
        plantName?: string;
        scientificName?: string;
        language?: string;
      };

      const trimmedQuery = (query ?? '').trim();
      const targetLabel = [plantName, scientificName].filter(Boolean).join(' ').trim();
      const effectiveQuery = trimmedQuery || (targetLabel ? `${targetLabel} container balcony cultivation care` : '');

      if (!effectiveQuery) {
        res.status(400).json({ error: 'Please enter a plant name or cultivation topic to verify.' });
        return;
      }

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Write the summary in clear Kannada while keeping scientific names and institutional acronyms (ICAR, IIHR, TNAU) clear.'
          : language === 'hi'
            ? 'Write the summary in clear Hindi while keeping scientific names and institutional acronyms (ICAR, IIHR, TNAU) clear.'
            : 'Write the summary in concise, plain English.';

      const interaction = await callWithModelFallback((modelId) =>
        ai.interactions.create({
          model: modelId,
          system_instruction:
            'You are UrbanRoot AI Government Reference Verifier. Use Google Search to locate authoritative guidance ONLY from Indian agricultural research institutions and open biodiversity registries (icar.org.in, epubs.icar.org.in, iihr.res.in, agritech.tnau.ac.in, kvk.icar.gov.in, gbif.org, indiabiodiversity.org). Summarize strictly what those official pages state. If official Indian institutional pages do not cover a detail (e.g., exact indoor balcony light hours), explicitly state that limitation instead of inventing facts.',
          input: `Search official Indian government and agricultural research websites (site:icar.org.in OR site:epubs.icar.org.in OR site:iihr.res.in OR site:agritech.tnau.ac.in OR site:kvk.icar.gov.in OR site:gbif.org) for: "${effectiveQuery}".

Provide a clear, practical summary covering:
1. Key cultivation, soil/medium, season, or care facts actually found in those official references (with any recommended Indian varieties like Arka or CO series if mentioned).
2. Any pest/disease or safety cautions mentioned.
3. Explicitly note what official sources did NOT confirm (for example, apartment balcony microclimates).
${langInstruction}`,
          tools: [{ type: 'google_search' }],
          store: false,
        })
      );

      const answer = (interaction.output_text ?? '').trim();

      const seen = new Set<string>();
      const sources: Array<{ url: string; title: string; isOfficialDomain: boolean }> = [];
      const officialHosts = [
        'icar.org.in',
        'iihr.res.in',
        'tnau.ac.in',
        'icar.gov.in',
        'gov.in',
        'nic.in',
        'gbif.org',
        'indiabiodiversity.org',
        'res.in',
        'ac.in',
      ];

      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                  seen.add(ann.url);
                  let isOfficialDomain = false;
                  let host = '';
                  try {
                    const parsed = new URL(ann.url);
                    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
                      continue;
                    }
                    host = parsed.hostname.toLowerCase();
                    isOfficialDomain = officialHosts.some((d) => host === d || host.endsWith(`.${d}`));
                  } catch {
                    continue;
                  }
                  sources.push({
                    url: ann.url,
                    title: ann.title || host || ann.url,
                    isOfficialDomain,
                  });
                }
              }
            }
          }
        }
      }

      // Prioritize official institutional domains first
      sources.sort((a, b) => Number(b.isOfficialDomain) - Number(a.isOfficialDomain));

      res.json({
        query: effectiveQuery,
        summary: answer || 'No authoritative summary was returned for this query.',
        sources: sources.slice(0, 8),
        fetchedAt: new Date().toISOString(),
        disclaimer:
          'Live search-grounded summary from indexed public pages; ICAR, IIHR, and TNAU do not publish a public real-time REST API. Verify critical decisions directly via the linked official pages.',
      });
    } catch (error) {
      handleApiError(res, error, 'gov-verify');
    }
  });

  // Live open GBIF Species Search API (searches accepted Plantae species worldwide & across India)
  app.get('/api/gov/species/search', async (req: Request, res: Response) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const offsetRaw = Number(req.query.offset ?? 0);
    const offset = Number.isFinite(offsetRaw) && offsetRaw >= 0 ? Math.min(Math.floor(offsetRaw), 20000) : 0;
    const limit = 18;
    const fetchedAt = new Date().toISOString();

    try {
      const searchParams = new URLSearchParams({
        higherTaxonKey: '6', // Kingdom Plantae
        rank: 'SPECIES',
        status: 'ACCEPTED',
        limit: String(limit),
        offset: String(offset),
      });
      if (q) {
        searchParams.set('q', q);
      }

      const apiUrl = `https://api.gbif.org/v1/species/search?${searchParams.toString()}`;
      const response = await fetch(apiUrl, { signal: AbortSignal.timeout(7000) });
      if (!response.ok) {
        throw new Error(`GBIF search returned status ${response.status}`);
      }
      const payload = (await response.json()) as {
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
          kingdom?: string;
          taxonomicStatus?: string;
          vernacularNames?: Array<{ vernacularName?: string; language?: string }>;
          numDescendants?: number;
          habitat?: string;
        }>;
      };

      const items = (payload.results ?? [])
        .filter((r) => typeof r.key === 'number')
        .map((r) => {
          const engNames = (r.vernacularNames ?? [])
            .filter((v) => v.vernacularName && (!v.language || v.language === 'eng' || v.language === 'hin' || v.language === 'kan'))
            .slice(0, 4)
            .map((v) => v.vernacularName as string);
          const uniqueVernacular = Array.from(new Set(engNames));
          const speciesKey = r.nubKey ?? r.key!;
          return {
            key: r.key!,
            speciesKey,
            scientificName: r.scientificName ?? r.canonicalName ?? 'Unknown species',
            canonicalName: r.canonicalName ?? r.scientificName ?? 'Unknown species',
            authorship: r.authorship ?? '',
            commonNames: uniqueVernacular,
            family: r.family ?? 'Unassigned',
            order: r.order ?? '',
            genus: r.genus ?? '',
            taxonomicStatus: r.taxonomicStatus ?? 'ACCEPTED',
            gbifUrl: `https://www.gbif.org/species/${speciesKey}`,
          };
        });

      res.json({
        query: q,
        totalCount: payload.count ?? items.length,
        offset: payload.offset ?? offset,
        limit,
        endOfRecords: Boolean(payload.endOfRecords),
        items,
        source: 'GBIF Species Search API (Kingdom Plantae)',
        fetchedAt,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach GBIF API.';
      res.status(502).json({
        error: `Live GBIF species registry search failed: ${message}`,
        source: 'GBIF Species Search API',
        fetchedAt,
      });
    }
  });

  // Live online full GBIF profile for ANY plant species on Earth (taxonomy, regional names, synonyms, distributions, real photos)
  app.get('/api/gov/species/:key/detail', async (req: Request, res: Response) => {
    const keyNum = Number(req.params.key);
    if (!Number.isInteger(keyNum) || keyNum <= 0) {
      res.status(400).json({ error: 'Invalid GBIF species key.' });
      return;
    }

    const fetchedAt = new Date().toISOString();
    try {
      const [speciesRes, vernRes, synRes, distRes, occRes] = await Promise.all([
        fetch(`https://api.gbif.org/v1/species/${keyNum}`, { signal: AbortSignal.timeout(7000) }),
        fetch(`https://api.gbif.org/v1/species/${keyNum}/vernacularNames?limit=40`, { signal: AbortSignal.timeout(7000) }),
        fetch(`https://api.gbif.org/v1/species/${keyNum}/synonyms?limit=15`, { signal: AbortSignal.timeout(7000) }),
        fetch(`https://api.gbif.org/v1/species/${keyNum}/distributions?limit=30`, { signal: AbortSignal.timeout(7000) }),
        fetch(`https://api.gbif.org/v1/occurrence/search?taxonKey=${keyNum}&mediaType=StillImage&limit=6`, { signal: AbortSignal.timeout(7000) }),
      ]);

      if (!speciesRes.ok) {
        throw new Error(`GBIF species endpoint returned status ${speciesRes.status}`);
      }

      const sp = (await speciesRes.json()) as Record<string, unknown>;
      const vernData = vernRes.ok ? ((await vernRes.json()) as { results?: Array<{ vernacularName?: string; language?: string }> }) : { results: [] };
      const synData = synRes.ok ? ((await synRes.json()) as { results?: Array<{ scientificName?: string; canonicalName?: string }> }) : { results: [] };
      const distData = distRes.ok ? ((await distRes.json()) as { results?: Array<{ locality?: string; country?: string; establishmentMeans?: string }> }) : { results: [] };
      const occData = occRes.ok
        ? ((await occRes.json()) as {
            count?: number;
            results?: Array<{
              country?: string;
              media?: Array<{ type?: string; identifier?: string; creator?: string; license?: string }>;
            }>;
          })
        : { count: 0, results: [] };

      const vernacularNames = Array.from(
        new Set(
          (vernData.results ?? [])
            .filter((v) => v.vernacularName && v.vernacularName.length < 60)
            .map((v) => `${v.vernacularName}${v.language ? ` (${v.language})` : ''}`)
        )
      ).slice(0, 20);

      const synonyms = Array.from(
        new Set(
          (synData.results ?? [])
            .map((s) => s.canonicalName || s.scientificName)
            .filter((n): n is string => Boolean(n))
        )
      ).slice(0, 12);

      const distributions = Array.from(
        new Set(
          (distData.results ?? [])
            .map((d) => [d.locality, d.country].filter(Boolean).join(', '))
            .filter(Boolean)
        )
      ).slice(0, 16);

      const photos: Array<{ url: string; creator?: string; country?: string }> = [];
      const seenUrls = new Set<string>();
      for (const occ of occData.results ?? []) {
        for (const m of occ.media ?? []) {
          if (m.type === 'StillImage' && m.identifier && !seenUrls.has(m.identifier)) {
            try {
              const parsed = new URL(m.identifier);
              if (parsed.protocol === 'https:') {
                seenUrls.add(m.identifier);
                photos.push({
                  url: m.identifier,
                  creator: m.creator,
                  country: occ.country,
                });
              }
            } catch {
              continue;
            }
          }
          if (photos.length >= 4) break;
        }
        if (photos.length >= 4) break;
      }

      res.json({
        key: keyNum,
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
        occurrenceCount: occData.count ?? 0,
        photos,
        gbifUrl: `https://www.gbif.org/species/${keyNum}`,
        source: 'GBIF Live Global Species Database',
        fetchedAt,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to reach GBIF API.';
      res.status(502).json({
        error: `Live GBIF species detail fetch failed: ${message}`,
        fetchedAt,
      });
    }
  });

  // Live full structured plant dossier grounded in ICAR, ICAR-IIHR, TNAU Agritech, KVK & GBIF
  app.post('/api/ai/gov-dossier', async (req: Request, res: Response) => {
    try {
      const { plantName, scientificName, language } = req.body as {
        plantName?: string;
        scientificName?: string;
        language?: string;
      };

      const target = [plantName, scientificName].filter(Boolean).join(' ').trim();
      if (!target) {
        res.status(400).json({ error: 'Please specify a plant common or scientific name.' });
        return;
      }

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Write descriptive text in clear Kannada while keeping scientific names, cultivars (Arka/CO/Pusa), and institutional acronyms clear.'
          : language === 'hi'
            ? 'Write descriptive text in clear Hindi while keeping scientific names, cultivars (Arka/CO/Pusa), and institutional acronyms clear.'
            : 'Write concise, practical plain English.';

      const interaction = await callWithModelFallback((modelId) =>
        ai.interactions.create({
          model: modelId,
          system_instruction:
            'You are UrbanRoot AI Official Plant Dossier Builder. Use Google Search to gather every verified horticultural detail available on official Indian government and agricultural research websites (icar.org.in, epubs.icar.org.in, iihr.res.in, agritech.tnau.ac.in, kvk.icar.gov.in, gbif.org, indiabiodiversity.org). Do not fabricate cultivars, yields, or medical claims. If a field is not confirmed on official pages, explicitly write "Not confirmed in indexed official references" inside that field or list it in whatIsNotConfirmed. Return valid JSON matching the requested schema.',
          input: `Compile a complete plant cultivation dossier for: "${target}".
Search ONLY official Indian agricultural and biodiversity sources (site:icar.org.in OR site:epubs.icar.org.in OR site:iihr.res.in OR site:agritech.tnau.ac.in OR site:kvk.icar.gov.in OR site:gbif.org).
${langInstruction}

Include every detail available: common name, scientific name, family, regional names (Kannada/Hindi/Tamil if documented), category (herb/vegetable/fruit/flower/ornamental/climber/tree), summary, suitable urban spaces, recommended Indian varieties (e.g., Arka / CO / Pusa series), climate and sowing season, sunlight hours, water and irrigation guidance, soil/potting mix and pH, container/pot size, spacing, propagation method, feeding/manuring schedule, pruning and harvest notes, common pests/diseases with safe IPM practices, culinary/ornamental/ecological/cultural uses, toxicity/safety precautions, and whatIsNotConfirmed (explicitly stating any gaps on official sites such as apartment balcony microclimate specifics).`,
          tools: [{ type: 'google_search' }],
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                commonName: { type: 'string' },
                scientificName: { type: 'string' },
                family: { type: 'string' },
                regionalNames: { type: 'string' },
                category: { type: 'string' },
                summary: { type: 'string' },
                suitableSpaces: { type: 'string' },
                recommendedVarieties: { type: 'array', items: { type: 'string' } },
                climateAndSeason: { type: 'string' },
                sunlightGuidance: { type: 'string' },
                waterAndIrrigation: { type: 'string' },
                soilAndPh: { type: 'string' },
                potSizeAndSpacing: { type: 'string' },
                propagation: { type: 'string' },
                feedingSchedule: { type: 'string' },
                pruningAndHarvest: { type: 'string' },
                pestsAndSafeIpm: { type: 'string' },
                usesAndBenefits: { type: 'string' },
                precautionsAndToxicity: { type: 'string' },
                whatIsNotConfirmed: { type: 'string' },
              },
              required: ['commonName', 'scientificName', 'summary'],
            },
          },
        })
      );

      const rawText = (interaction.output_text ?? '{}').trim();
      let dossier: Record<string, unknown>;
      try {
        const cleaned = rawText.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
        dossier = JSON.parse(cleaned) as Record<string, unknown>;
      } catch {
        dossier = {
          commonName: plantName || target,
          scientificName: scientificName || '',
          summary: rawText,
          whatIsNotConfirmed: 'Response could not be strictly structured; review the linked official sources directly.',
        };
      }

      const seen = new Set<string>();
      const sources: Array<{ url: string; title: string; isOfficialDomain: boolean }> = [];
      const officialHosts = [
        'icar.org.in',
        'iihr.res.in',
        'tnau.ac.in',
        'icar.gov.in',
        'gov.in',
        'nic.in',
        'gbif.org',
        'indiabiodiversity.org',
        'res.in',
        'ac.in',
      ];

      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                  seen.add(ann.url);
                  let isOfficialDomain = false;
                  let host = '';
                  try {
                    const parsed = new URL(ann.url);
                    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
                    host = parsed.hostname.toLowerCase();
                    isOfficialDomain = officialHosts.some((d) => host === d || host.endsWith(`.${d}`));
                  } catch {
                    continue;
                  }
                  sources.push({
                    url: ann.url,
                    title: ann.title || host || ann.url,
                    isOfficialDomain,
                  });
                }
              }
            }
          }
        }
      }
      sources.sort((a, b) => Number(b.isOfficialDomain) - Number(a.isOfficialDomain));

      res.json({
        dossier,
        sources: sources.slice(0, 10),
        fetchedAt: new Date().toISOString(),
        disclaimer:
          'Compiled live from publicly indexed ICAR, IIHR, TNAU, KVK, and GBIF pages. Official agencies do not expose a bulk real-time JSON API; confirm commercial or safety-critical guidance via the linked source pages.',
      });
    } catch (error) {
      handleApiError(res, error, 'gov-dossier');
    }
  });

  app.post('/api/ai/recommend', async (req: Request, res: Response) => {
    try {
      const { space, season, city, goals, maintenanceMinutes, hasPetsOrChildren, shortlistedPlants, language } =
        req.body as {
          space: Record<string, unknown>;
          season: string;
          city: string;
          goals: string[];
          maintenanceMinutes: number;
          hasPetsOrChildren: boolean;
          shortlistedPlants: Array<Record<string, unknown>>;
          language?: string;
        };

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Write user-facing explanations in clear Kannada (with English botanical/scientific plant names preserved).'
          : language === 'hi'
            ? 'Write user-facing explanations in clear Hindi (with English botanical/scientific plant names preserved).'
            : 'Write user-facing explanations in plain, practical English.';

      const prompt = `
User Space Profile:
${JSON.stringify(space, null, 2)}

City: ${city}
Season: ${season}
Goals: ${goals.join(', ')}
Weekly Maintenance Time: ${maintenanceMinutes} minutes
Pets or Young Children Present: ${hasPetsOrChildren ? 'Yes' : 'No'}

Pre-screened Verified Knowledge Base Candidates (with deterministic constraint scores):
${JSON.stringify(shortlistedPlants, null, 2)}

Task:
1. Act as an honest, evidence-backed urban gardening planner for India.
2. Only recommend from the Verified Knowledge Base Candidates provided above; never invent unverified horticultural facts.
3. Explain WHY the top 3 suitable plants fit this exact space and what trade-offs or sunlight verification checks are needed.
4. Suggest 1 practical beginner-friendly plant pairing/combo for this space.
5. If sunlight hours or dimensions are uncertain/incomplete, explicitly ask a concise follow-up question instead of guessing.
6. ${langInstruction}
`;

      const response = await callWithModelFallback((modelId) =>
        ai.models.generateContent({
          model: modelId,
          contents: prompt,
          config: {
            systemInstruction:
              'You are UrbanRoot AI, a transparent, evidence-backed urban gardening planner for India. Follow the Zero-Guessing Principle: separate verified facts from uncertainty, cite the provided knowledge base sources, and never make exaggerated medical or air-purifying claims.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                honestyCheck: { type: Type.STRING },
                followUpQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                comboSuggestion: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    plantIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                    whyItWorks: { type: Type.STRING },
                  },
                },
                plantNotes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      plantId: { type: Type.STRING },
                      tailoredReason: { type: Type.STRING },
                      firstWeekTip: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        })
      );

      const parsed = safeParseJson(response.text, {
        summary: 'Recommendations prepared from verified horticultural profiles.',
        honestyCheck: 'Verify daily sunlight hours and container drainage directly on site.',
        followUpQuestions: [],
        plantNotes: [],
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, 'recommend');
    }
  });

  app.post('/api/ai/identify', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, notes, knownCatalogSummary, language } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        notes?: string;
        knownCatalogSummary?: Array<{ id: string; commonName: string; scientificName: string }>;
        language?: string;
      };

      if (!imageBase64 && !notes) {
        res.status(400).json({ error: 'Please upload a plant photo or provide visual clues.' });
        return;
      }

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Provide descriptions in Kannada while keeping common and scientific names clear.'
          : language === 'hi'
            ? 'Provide descriptions in Hindi while keeping common and scientific names clear.'
            : 'Provide descriptions in plain English.';

      const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({
        text: `Identify likely plant species from this input.
User notes: ${notes || 'None provided'}
Verified UrbanRoot catalog reference (match catalogId if one of these matches, otherwise null):
${JSON.stringify(knownCatalogSummary || [])}

Rules:
- Return 2–3 likely candidates ranked by visual likelihood, or state if the image is too blurry/ambiguous.
- Show common name, scientific name, visual clues observed, and confidence band (High / Moderate / Low).
- Ask for another angle (leaf underside, stem, flower, or fruit) if uncertain.
- Explicitly note that recognising a plant does NOT prove it will thrive in the user's space without checking sunlight and container depth.
- ${langInstruction}`,
      });

      const response = await callWithModelFallback((modelId) =>
        ai.models.generateContent({
          model: modelId,
          contents: { parts },
          config: {
            systemInstruction:
              'You are UrbanRoot AI Plant Identifier. Never fabricate certainty from unclear photos. Return calibrated candidate possibilities and explain distinguishing botanical features.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                imageClarity: { type: Type.STRING },
                needsBetterPhoto: { type: Type.BOOLEAN },
                photoRequestPrompt: { type: Type.STRING },
                suitabilityReminder: { type: Type.STRING },
                candidates: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      commonName: { type: Type.STRING },
                      scientificName: { type: Type.STRING },
                      catalogId: { type: Type.STRING },
                      confidenceLabel: { type: Type.STRING },
                      confidencePercent: { type: Type.NUMBER },
                      visualClues: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      shortOverview: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        })
      );

      const parsed = safeParseJson(response.text, {
        imageClarity: 'Unable to parse structured identification output.',
        needsBetterPhoto: true,
        photoRequestPrompt: 'Please provide a clearer daylight photo of the leaves, stem, or flower.',
        candidates: [],
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, 'identify');
    }
  });

  app.post('/api/ai/plant-doctor', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, plantName, symptoms, careHistory, weatherSummary, language } =
        req.body as {
          imageBase64?: string;
          mimeType?: string;
          plantName?: string;
          symptoms: string;
          careHistory?: string;
          weatherSummary?: string;
          language?: string;
        };

      if (!symptoms && !imageBase64) {
        res.status(400).json({ error: 'Please describe the symptoms or upload a leaf/soil photo.' });
        return;
      }

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Respond in clear Kannada (keep scientific/safety labels understandable).'
          : language === 'hi'
            ? 'Respond in clear Hindi (keep scientific/safety labels understandable).'
            : 'Respond in plain, non-alarmist English.';

      const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({
        text: `Evaluate this plant health concern cautiously.
Plant: ${plantName || 'Unspecified plant'}
User-described symptoms: ${symptoms || 'See uploaded photo'}
Care & Space context: ${careHistory || 'Not provided'}
Local weather context: ${weatherSummary || 'Not provided'}

Strict safety and honesty rules:
- Frame findings as POSSIBLE causes, NEVER a definitive diagnosis.
- Provide concrete safe first physical checks (e.g., check soil moisture 3 cm deep, check drainage holes, inspect leaf undersides for webbing/scale/mealybugs, check recent sun shift).
- Do NOT prescribe harsh synthetic pesticides or unvetted chemical dosages. Mention only gentle, safety-labelled first steps (e.g., pruning badly affected leaves, adjusting drainage, or diluted neem-oil spray only after patch-testing and avoiding midday sun).
- State clearly if the photo/symptoms are inconclusive and what additional photo or care detail would help.
- Recommend consulting a local nursery or horticultural centre (e.g., ICAR–IIHR / KVK) if symptoms spread rapidly.
- ${langInstruction}`,
      });

      const response = await callWithModelFallback((modelId) =>
        ai.models.generateContent({
          model: modelId,
          contents: { parts },
          config: {
            systemInstruction:
              'You are UrbanRoot AI Plant Doctor. You provide cautious, safety-first plant health triage. You never issue definitive diagnoses or unvetted chemical prescriptions.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                clarityAssessment: { type: Type.STRING },
                additionalInfoNeeded: { type: Type.STRING },
                possibleCauses: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      causeTitle: { type: Type.STRING },
                      likelihood: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                  },
                },
                safeFirstChecks: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                gentleCareSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                safetyNote: { type: Type.STRING },
                whenToSeekExpert: { type: Type.STRING },
              },
            },
          },
        })
      );

      const parsed = safeParseJson(response.text, {
        clarityAssessment: 'Unable to parse structured assessment.',
        possibleCauses: [],
        safeFirstChecks: ['Check topsoil moisture 2–3 cm deep and verify bottom drainage holes.'],
        gentleCareSteps: [],
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, 'plant-doctor');
    }
  });

  app.post('/api/ai/analyze-space', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, spaceDetails, catalogSummary, language } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        spaceDetails: Record<string, unknown>;
        catalogSummary: Array<{ id: string; commonName: string; potSizeInches: string; sunlightHoursText: string }>;
        language?: string;
      };

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Respond in Kannada.'
          : language === 'hi'
            ? 'Respond in Hindi.'
            : 'Respond in clear English.';

      const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];
      if (imageBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        });
      }
      parts.push({
        text: `Suggest an urban garden layout plan for this space.
Space Details provided by user:
${JSON.stringify(spaceDetails, null, 2)}

Verified UrbanRoot Plant Catalog options:
${JSON.stringify(catalogSummary, null, 2)}

Rules:
- Suggest practical zones (Railing, Wall / Vertical, Floor Corner, Shelf / Stand).
- Recommend container types and approximate pot sizes.
- Only estimate pot counts if dimensions were supplied; otherwise explain what measurement is needed.
- IMPORTANT HONESTY RULE: If a photo is provided, explicitly state that exact dimensions and true daily sunlight hours cannot be measured from an ordinary photo.
- Only suggest plant IDs from the Verified UrbanRoot Plant Catalog provided.
- ${langInstruction}`,
      });

      const response = await callWithModelFallback((modelId) =>
        ai.models.generateContent({
          model: modelId,
          contents: { parts },
          config: {
            systemInstruction:
              'You are UrbanRoot AI Space-to-Garden Planner. Suggest safe, realistic balcony, terrace, windowsill, or indoor layouts without exaggerating photo measurement precision.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                layoutSummary: { type: Type.STRING },
                verticalGardenAssessment: { type: Type.STRING },
                recommendedPotSizes: { type: Type.STRING },
                estimatedCapacityNote: { type: Type.STRING },
                measurementDisclaimer: { type: Type.STRING },
                suggestedZones: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      zone: { type: Type.STRING },
                      plantId: { type: Type.STRING },
                      potSize: { type: Type.STRING },
                      placementReason: { type: Type.STRING },
                    },
                  },
                },
              },
            },
          },
        })
      );

      const parsed = safeParseJson(response.text, {
        layoutSummary: 'Could not structure layout zones cleanly; verify sun hours and railing capacity manually.',
        suggestedZones: [],
      });
      res.json(parsed);
    } catch (error) {
      handleApiError(res, error, 'analyze-space');
    }
  });

  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    try {
      const { question, history, gardenContext, knowledgeBaseSummary, language } = req.body as {
        question: string;
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
        gardenContext: Record<string, unknown>;
        knowledgeBaseSummary: Array<Record<string, unknown>>;
        language?: string;
      };

      if (!question || !question.trim()) {
        res.status(400).json({ error: 'Please enter a gardening question.' });
        return;
      }

      const ai = getAiClient();
      const langInstruction =
        language === 'kn'
          ? 'Answer in clear Kannada, keeping scientific/plant names clear.'
          : language === 'hi'
            ? 'Answer in clear Hindi, keeping scientific/plant names clear.'
            : 'Answer in concise, plain English.';

      const recentHistory = (history ?? [])
        .slice(-6)
        .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
        .join('\n');

      const prompt = `
User's Saved Garden Context:
${JSON.stringify(gardenContext, null, 2)}

Verified UrbanRoot Plant Knowledge Base (cite sourceName and evidenceStatus when referencing a plant):
${JSON.stringify(knowledgeBaseSummary, null, 2)}

Recent Conversation:
${recentHistory || 'None'}

Current User Question:
${question}

Instructions:
- Ground factual plant answers in the Verified UrbanRoot Plant Knowledge Base above and cite the source name.
- Reference the user's actual saved spaces/plants when relevant.
- If the user's sunlight, pot size, or local microclimate info is missing, say so clearly and ask before assuming.
- Never invent medical cures or claim indoor plants meaningfully purify room air.
- ${langInstruction}
`;

      const response = await callWithModelFallback((modelId) =>
        ai.models.generateContent({
          model: modelId,
          contents: prompt,
          config: {
            systemInstruction:
              'You are the UrbanRoot AI Gardening Assistant. Be concise, practical, evidence-backed, and honest when data is incomplete.',
          },
        })
      );

      res.json({ answer: (response.text ?? '').trim() });
    } catch (error) {
      handleApiError(res, error, 'assistant');
    }
  });

  app.get('/UrbanRoot_AI_Community_Project_Report.docx', (_req: Request, res: Response) => {
    const filePath = path.resolve(__dirname, 'public', 'UrbanRoot_AI_Community_Project_Report.docx');
    if (fs.existsSync(filePath)) {
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      );
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="UrbanRoot_AI_Community_Project_Report.docx"'
      );
      res.sendFile(filePath);
    } else {
      res.status(404).send('Report DOCX not found.');
    }
  });

  app.get('/UrbanRoot_AI_Community_Project_Report.pdf', (_req: Request, res: Response) => {
    const filePath = path.resolve(__dirname, 'public', 'UrbanRoot_AI_Community_Project_Report.pdf');
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="UrbanRoot_AI_Community_Project_Report.pdf"'
      );
      res.sendFile(filePath);
    } else {
      res.status(404).send('Report PDF not found.');
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UrbanRoot AI running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
