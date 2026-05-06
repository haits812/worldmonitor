import { Panel } from './Panel';
import { JAPAN_CITIES, type JmaCityWeather } from '@/services/jma-weather';
import { t } from '../services/i18n';

const WEATHER_ICONS: Record<string, string> = {
  '晴れ': '☀️', '晴時々曇': '🌤️', '晴のち曇': '🌤️',
  '曇り': '☁️', '曇時々晴': '⛅', '曇のち晴': '⛅',
  '曇のち雨': '🌧️', '曇時々雨': '🌧️',
  '雨': '🌧️', '雨時々曇': '🌧️', '雨のち曇': '🌧️',
  '雨のち晴': '🌦️', '大雨': '⛈️',
  '雪': '🌨️', '大雪': '❄️', '暴風雪': '❄️',
};

function weatherIcon(telop: string): string {
  for (const [key, icon] of Object.entries(WEATHER_ICONS)) {
    if (telop.includes(key)) return icon;
  }
  return '🌡️';
}

export class JapanWeatherPanel extends Panel {
  private activeCity: string;
  private weatherData: JmaCityWeather[] = [];
  private toolbar: HTMLElement | null = null;

  constructor() {
    super({ id: 'jma-weather', title: t('panels.jmaWeather') ?? '天気予報' });
    this.activeCity = JAPAN_CITIES[0].code;
    this.createCityToolbar();
    this.showLoading();
  }

  private createCityToolbar(): void {
    this.toolbar = document.createElement('div');
    this.toolbar.className = 'jma-weather-toolbar';
    this.toolbar.style.cssText = 'display:flex;gap:2px;padding:4px 8px;border-bottom:1px solid var(--border-color,#333);';

    JAPAN_CITIES.forEach(city => {
      const btn = document.createElement('button');
      btn.className = `jma-weather-city-btn${city.code === this.activeCity ? ' active' : ''}`;
      btn.dataset.code = city.code;
      btn.textContent = city.name;
      btn.style.cssText = 'padding:2px 8px;border:none;border-radius:3px;background:transparent;color:var(--text-secondary,#888);font-size:11px;cursor:pointer;';
      btn.addEventListener('click', () => {
        this.activeCity = city.code;
        this.toolbar?.querySelectorAll('.jma-weather-city-btn').forEach(b => {
          (b as HTMLElement).classList.toggle('active', (b as HTMLElement).dataset.code === city.code);
          (b as HTMLElement).style.background = (b as HTMLElement).dataset.code === city.code ? 'rgba(68,255,136,0.12)' : 'transparent';
          (b as HTMLElement).style.color = (b as HTMLElement).dataset.code === city.code ? '#44ff88' : 'var(--text-secondary,#888)';
        });
        this.renderWeather();
      });
      if (city.code === this.activeCity) {
        btn.style.background = 'rgba(68,255,136,0.12)';
        btn.style.color = '#44ff88';
      }
      this.toolbar!.appendChild(btn);
    });

    this.element.insertBefore(this.toolbar, this.content);
  }

  public updateWeather(data: JmaCityWeather[]): void {
    this.weatherData = data;
    if (data.length > 0) {
      this.setDataBadge('live');
    }
    this.renderWeather();
  }

  private renderWeather(): void {
    const city = this.weatherData.find(c => c.cityCode === this.activeCity);
    if (!city) {
      this.showError('データ取得中...');
      return;
    }

    const forecastHtml = city.forecasts.map(f => {
      const icon = weatherIcon(f.telop);
      const temp = [f.tempMin ? `${f.tempMin}°` : '', f.tempMax ? `${f.tempMax}°` : ''].filter(Boolean).join(' / ');
      const rain = Object.entries(f.chanceOfRain)
        .filter(([, v]) => v && v !== '---' && v !== '--%')
        .map(([k, v]) => `${k}:${v}`)
        .join('  ');

      return `
        <div class="jma-forecast-day" style="padding:8px;border-bottom:1px solid rgba(255,255,255,0.05);">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span style="font-size:20px;">${icon}</span>
            <span style="font-weight:600;color:var(--text-primary,#e0e0e0);">${f.dateLabel}</span>
            <span style="color:var(--text-secondary,#888);font-size:12px;">${f.telop}</span>
          </div>
          ${temp ? `<div style="font-size:13px;color:var(--text-primary,#e0e0e0);margin-left:32px;">${temp}</div>` : ''}
          ${rain ? `<div style="font-size:11px;color:var(--text-secondary,#888);margin-left:32px;">☂ ${rain}</div>` : ''}
        </div>
      `;
    }).join('');

    const descSnippet = city.description.length > 200
      ? city.description.substring(0, 200) + '...'
      : city.description;

    this.content.innerHTML = `
      <div class="jma-weather-content">
        ${forecastHtml}
        <div style="padding:8px;font-size:11px;color:var(--text-secondary,#888);line-height:1.5;">
          ${descSnippet}
        </div>
      </div>
    `;
  }

  public destroy(): void {
    this.toolbar?.remove();
    super.destroy();
  }
}
