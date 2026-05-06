/**
 * JMA earthquake, tsunami & volcanic activity data via P2P地震情報 API.
 * https://www.p2pquake.net/develop/json_api_v2/
 * No API key required.
 */
import type { Earthquake } from '@/types';
import { createCircuitBreaker } from '@/utils';
import { getPersistentCache, setPersistentCache } from './persistent-cache';
import { fetchWithProxy } from '@/utils';

// --- P2P Quake response types ---

interface P2PEarthquake {
  id: string;
  code: number; // 551 = earthquake
  time: string;
  earthquake: {
    time: string;
    hypocenter: {
      name: string;
      latitude: number;
      longitude: number;
      depth: number;
      magnitude: number;
    };
    maxScale: number; // JMA seismic intensity: 10,20,30,40,45,50,55,60,70
  };
}

interface P2PTsunami {
  id: string;
  code: number; // 552 = tsunami
  time: string;
  cancelled: boolean;
  areas: Array<{
    name: string;
    grade: string; // 'Watch' | 'Warning' | 'MajorWarning'
    immediate: boolean;
  }>;
}

interface P2PVolcanic {
  id: string;
  code: number; // 554 = volcanic
  time: string;
  name: string;
  areas: Array<{
    name: string;
  }>;
}

// --- Exported types ---

export interface TsunamiWarning {
  id: string;
  time: Date;
  cancelled: boolean;
  areas: Array<{ name: string; grade: string; immediate: boolean }>;
}

export interface VolcanicActivity {
  id: string;
  time: Date;
  name: string;
}

// --- JMA intensity → approximate magnitude mapping ---
// JMA scale: 10=1, 20=2, 30=3, 40=4, 45=4.5, 50=5弱, 55=5強, 60=6弱, 70=7
function jmaScaleToMagnitude(scale: number): number {
  if (scale >= 70) return 7.0;
  if (scale >= 60) return 6.5;
  if (scale >= 55) return 6.0;
  if (scale >= 50) return 5.5;
  if (scale >= 45) return 5.0;
  if (scale >= 40) return 4.5;
  if (scale >= 30) return 4.0;
  if (scale >= 20) return 3.0;
  return 2.0;
}

// --- Circuit breakers ---

const eqBreaker = createCircuitBreaker<Earthquake[]>({ name: 'JMA Earthquakes' });
const tsunamiBreaker = createCircuitBreaker<TsunamiWarning[]>({ name: 'JMA Tsunami' });
const volcanicBreaker = createCircuitBreaker<VolcanicActivity[]>({ name: 'JMA Volcanic' });

const JMA_EQ_CACHE_KEY = 'map-overlay:jma-earthquakes';
const JMA_TSUNAMI_CACHE_KEY = 'jma-tsunami-warnings';

// --- Earthquake ---

export async function fetchJmaEarthquakes(): Promise<Earthquake[]> {
  const live = await eqBreaker.execute(async () => {
    const response = await fetchWithProxy('/api/p2pquake/v2/history?codes=551&limit=50');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data: P2PEarthquake[] = await response.json();
    return data
      .filter(item => item.earthquake?.hypocenter?.latitude)
      .map((item) => ({
        id: `jma-${item.id}`,
        place: item.earthquake.hypocenter.name || '不明',
        magnitude: item.earthquake.hypocenter.magnitude || jmaScaleToMagnitude(item.earthquake.maxScale),
        lon: item.earthquake.hypocenter.longitude,
        lat: item.earthquake.hypocenter.latitude,
        depth: item.earthquake.hypocenter.depth,
        time: new Date(item.earthquake.time),
        url: `https://www.p2pquake.net/dev/json_api_v2/#/P2P地震情報API`,
      }));
  }, []);

  if (live.length > 0) {
    void setPersistentCache(
      JMA_EQ_CACHE_KEY,
      live.map(item => ({ ...item, time: item.time.toISOString() })),
    );
    return live;
  }

  // Fallback to cache
  const entry = await getPersistentCache<Array<Omit<Earthquake, 'time'> & { time: string }>>(JMA_EQ_CACHE_KEY);
  if (!entry?.data) return [];
  return entry.data.map(item => ({ ...item, time: new Date(item.time) }));
}

// --- Tsunami ---

export async function fetchTsunamiWarnings(): Promise<TsunamiWarning[]> {
  return tsunamiBreaker.execute(async () => {
    const response = await fetchWithProxy('/api/p2pquake/v2/history?codes=552&limit=10');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data: P2PTsunami[] = await response.json();
    const warnings = data
      .filter(item => !item.cancelled && item.areas?.length > 0)
      .map((item) => ({
        id: `tsunami-${item.id}`,
        time: new Date(item.time),
        cancelled: item.cancelled,
        areas: item.areas.map(a => ({ name: a.name, grade: a.grade, immediate: a.immediate })),
      }));

    if (warnings.length > 0) {
      void setPersistentCache(JMA_TSUNAMI_CACHE_KEY, warnings.map(w => ({ ...w, time: w.time.toISOString() })));
    }
    return warnings;
  }, []);
}

// --- Volcanic activity ---

export async function fetchVolcanicActivity(): Promise<VolcanicActivity[]> {
  return volcanicBreaker.execute(async () => {
    const response = await fetchWithProxy('/api/p2pquake/v2/history?codes=554&limit=10');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data: P2PVolcanic[] = await response.json();
    return data.map((item) => ({
      id: `volcano-${item.id}`,
      time: new Date(item.time),
      name: item.name || '不明',
    }));
  }, []);
}
