import { Panel } from './Panel';
import { fetchTrainDelays, type TrainDelay } from '@/services/train-delays';
import { t } from '../services/i18n';

export class TrainDelaysPanel extends Panel {
  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    super({ id: 'train-delays', title: t('panels.trainDelays') ?? '鉄道運行' });
    this.showLoading();
    void this.load();
    // Auto-refresh every 2 minutes
    this.refreshTimer = setInterval(() => void this.load(), 2 * 60 * 1000);
  }

  private async load(): Promise<void> {
    try {
      const delays = await fetchTrainDelays();
      this.renderDelays(delays);
    } catch {
      this.showError('運行情報を取得できません');
    }
  }

  public renderDelays(delays: TrainDelay[]): void {
    if (delays.length === 0) {
      this.setDataBadge('live');
      this.content.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:center;height:100%;padding:16px;">
          <div style="text-align:center;">
            <div style="font-size:24px;margin-bottom:8px;">✅</div>
            <div style="color:var(--text-primary,#e0e0e0);font-weight:600;">全路線 正常運行</div>
            <div style="color:var(--text-secondary,#888);font-size:11px;margin-top:4px;">遅延情報はありません</div>
          </div>
        </div>
      `;
      this.setCount(0);
      return;
    }

    this.setDataBadge('live');
    this.setCount(delays.length);

    // Group by company
    const grouped = new Map<string, TrainDelay[]>();
    for (const d of delays) {
      const company = d.company || '不明';
      if (!grouped.has(company)) grouped.set(company, []);
      grouped.get(company)!.push(d);
    }

    const html = Array.from(grouped.entries()).map(([company, lines]) => {
      const lineItems = lines.map(line => {
        const ago = line.lastchange_gmt
          ? this.timeAgo(line.lastchange_gmt * 1000)
          : '';
        return `
          <div style="display:flex;align-items:center;gap:6px;padding:4px 0;">
            <span style="color:#ff6b6b;">⚠</span>
            <span style="color:var(--text-primary,#e0e0e0);font-size:13px;">${this.escapeHtml(line.name)}</span>
            ${ago ? `<span style="color:var(--text-secondary,#666);font-size:10px;margin-left:auto;">${ago}</span>` : ''}
          </div>
        `;
      }).join('');

      return `
        <div style="padding:6px 8px;border-bottom:1px solid rgba(255,255,255,0.05);">
          <div style="font-size:11px;font-weight:600;color:var(--text-secondary,#888);margin-bottom:2px;">${this.escapeHtml(company)}</div>
          ${lineItems}
        </div>
      `;
    }).join('');

    this.content.innerHTML = `<div class="train-delays-list">${html}</div>`;
  }

  private timeAgo(timestampMs: number): string {
    const diffMin = Math.floor((Date.now() - timestampMs) / 60000);
    if (diffMin < 1) return 'たった今';
    if (diffMin < 60) return `${diffMin}分前`;
    const hours = Math.floor(diffMin / 60);
    if (hours < 24) return `${hours}時間前`;
    return `${Math.floor(hours / 24)}日前`;
  }

  private escapeHtml(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  public destroy(): void {
    if (this.refreshTimer) clearInterval(this.refreshTimer);
    super.destroy();
  }
}
