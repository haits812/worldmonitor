/**
 * Japanese Government Bond (JGB) yield data from Ministry of Finance CSV.
 * https://www.mof.go.jp/jgbs/reference/interest_rate/
 * No API key required.
 */
import { createCircuitBreaker } from '@/utils';
import { fetchWithProxy } from '@/utils';
import { getPersistentCache, setPersistentCache } from './persistent-cache';

export interface JgbYield {
  date: string;  // YYYY/MM/DD
  y1: number;    // 1年
  y2: number;    // 2年
  y5: number;    // 5年
  y10: number;   // 10年
  y20: number;   // 20年
  y30: number;   // 30年
  y40: number;   // 40年
}

const CACHE_KEY = 'japan-jgb-yield';
const breaker = createCircuitBreaker<JgbYield | null>({ name: 'JGB Yield' });

function parseCsv(text: string): JgbYield | null {
  // The MOF CSV has a header row and data rows
  // Format: 基準日,1年,2年,3年,4年,5年,6年,7年,8年,9年,10年,15年,20年,25年,30年,40年
  const lines = text.trim().split('\n');
  if (lines.length < 2) return null;

  // Get the last data row (most recent)
  const lastLine = lines[lines.length - 1];
  if (!lastLine) return null;

  const cols = lastLine.split(',');
  if (cols.length < 16) return null;

  const parseNum = (s: string | undefined) => {
    const n = parseFloat(s ?? '');
    return isNaN(n) ? 0 : n;
  };

  return {
    date: cols[0] ?? '',
    y1: parseNum(cols[1]),
    y2: parseNum(cols[2]),
    y5: parseNum(cols[5]),
    y10: parseNum(cols[10]),
    y20: parseNum(cols[12]),
    y30: parseNum(cols[14]),
    y40: parseNum(cols[15]),
  };
}

export async function fetchJgbYield(): Promise<JgbYield | null> {
  const result = await breaker.execute(async () => {
    const response = await fetchWithProxy('/api/mof-jgb/jgbs/reference/interest_rate/jgbcm.csv');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    return parseCsv(text);
  }, null);

  if (result) {
    void setPersistentCache(CACHE_KEY, result);
    return result;
  }

  // Fallback
  const cached = await getPersistentCache<JgbYield>(CACHE_KEY);
  return cached?.data ?? null;
}
