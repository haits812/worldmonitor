/**
 * JMA weather forecast via tsukumijima API wrapper.
 * https://weather.tsukumijima.net/
 * No API key required.
 */
import { createCircuitBreaker } from '@/utils';
import { fetchWithProxy } from '@/utils';

export interface JmaForecast {
  date: string;
  dateLabel: string; // '今日' | '明日' | '明後日'
  telop: string; // '晴れ' | '曇り' | '雨' etc.
  weather: string;
  tempMin: string | null;
  tempMax: string | null;
  chanceOfRain: Record<string, string>;
  imageUrl: string;
}

export interface JmaCityWeather {
  cityCode: string;
  cityName: string;
  publicTime: string;
  description: string;
  forecasts: JmaForecast[];
}

interface ApiResponse {
  publicTime: string;
  title: string;
  description: { text: string };
  forecasts: Array<{
    date: string;
    dateLabel: string;
    telop: string;
    detail: { weather: string };
    temperature: {
      min: { celsius: string | null } | null;
      max: { celsius: string | null } | null;
    };
    chanceOfRain: Record<string, string>;
    image: { title: string; url: string };
  }>;
}

// Major Japanese cities
export const JAPAN_CITIES = [
  { code: '130010', name: '東京' },
  { code: '270000', name: '大阪' },
  { code: '230010', name: '名古屋' },
  { code: '016010', name: '札幌' },
  { code: '400010', name: '福岡' },
] as const;

const breaker = createCircuitBreaker<JmaCityWeather | null>({ name: 'JMA Weather' });

export async function fetchCityWeather(cityCode: string, cityName: string): Promise<JmaCityWeather | null> {
  return breaker.execute(async () => {
    const response = await fetchWithProxy(`/api/jma-weather/api/forecast/city/${cityCode}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data: ApiResponse = await response.json();
    return {
      cityCode,
      cityName,
      publicTime: data.publicTime,
      description: data.description?.text ?? '',
      forecasts: data.forecasts.map(f => ({
        date: f.date,
        dateLabel: f.dateLabel,
        telop: f.telop,
        weather: f.detail?.weather ?? f.telop,
        tempMin: f.temperature?.min?.celsius ?? null,
        tempMax: f.temperature?.max?.celsius ?? null,
        chanceOfRain: f.chanceOfRain ?? {},
        imageUrl: f.image?.url ?? '',
      })),
    };
  }, null);
}

export async function fetchAllCitiesWeather(): Promise<JmaCityWeather[]> {
  const results = await Promise.allSettled(
    JAPAN_CITIES.map(c => fetchCityWeather(c.code, c.name)),
  );
  return results
    .filter((r): r is PromiseFulfilledResult<JmaCityWeather | null> => r.status === 'fulfilled')
    .map(r => r.value)
    .filter((v): v is JmaCityWeather => v !== null);
}
