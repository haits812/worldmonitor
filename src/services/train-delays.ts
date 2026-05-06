/**
 * Japanese train delay information via rti-giken API.
 * https://rti-giken.jp/fhc/api/train_tetsudo/
 * No API key required.
 */
import { createCircuitBreaker } from '@/utils';
import { fetchWithProxy } from '@/utils';

export interface TrainDelay {
  name: string;       // 路線名
  company: string;    // 鉄道会社名
  lastchange_gmt: number; // Unix timestamp
  source: string;
}

const breaker = createCircuitBreaker<TrainDelay[]>({ name: 'Train Delays' });

export async function fetchTrainDelays(): Promise<TrainDelay[]> {
  return breaker.execute(async () => {
    const response = await fetchWithProxy('/api/train-delays');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data: TrainDelay[] = await response.json();
    // Sort by most recent change first
    return data.sort((a, b) => (b.lastchange_gmt || 0) - (a.lastchange_gmt || 0));
  }, []);
}
