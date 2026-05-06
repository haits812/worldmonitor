import type { Sector, Commodity, MarketSymbol } from '@/types';
import { SITE_VARIANT } from './variant';

export const SECTORS: Sector[] = [
  { symbol: 'XLK', name: 'Tech' },
  { symbol: 'XLF', name: 'Finance' },
  { symbol: 'XLE', name: 'Energy' },
  { symbol: 'XLV', name: 'Health' },
  { symbol: 'XLY', name: 'Consumer' },
  { symbol: 'XLI', name: 'Industrial' },
  { symbol: 'XLP', name: 'Staples' },
  { symbol: 'XLU', name: 'Utilities' },
  { symbol: 'XLB', name: 'Materials' },
  { symbol: 'XLRE', name: 'Real Est' },
  { symbol: 'XLC', name: 'Comms' },
  { symbol: 'SMH', name: 'Semis' },
];

export const COMMODITIES: Commodity[] = [
  { symbol: '^VIX', name: 'VIX', display: 'VIX' },
  { symbol: 'GC=F', name: 'Gold', display: 'GOLD' },
  { symbol: 'CL=F', name: 'Crude Oil', display: 'OIL' },
  { symbol: 'NG=F', name: 'Natural Gas', display: 'NATGAS' },
  { symbol: 'SI=F', name: 'Silver', display: 'SILVER' },
  { symbol: 'HG=F', name: 'Copper', display: 'COPPER' },
];

const GLOBAL_MARKET_SYMBOLS: MarketSymbol[] = [
  { symbol: '^GSPC', name: 'S&P 500', display: 'SPX' },
  { symbol: '^DJI', name: 'Dow Jones', display: 'DOW' },
  { symbol: '^IXIC', name: 'NASDAQ', display: 'NDX' },
  { symbol: 'AAPL', name: 'Apple', display: 'AAPL' },
  { symbol: 'MSFT', name: 'Microsoft', display: 'MSFT' },
  { symbol: 'NVDA', name: 'NVIDIA', display: 'NVDA' },
  { symbol: 'GOOGL', name: 'Alphabet', display: 'GOOGL' },
  { symbol: 'AMZN', name: 'Amazon', display: 'AMZN' },
  { symbol: 'META', name: 'Meta', display: 'META' },
  { symbol: 'BRK-B', name: 'Berkshire', display: 'BRK.B' },
  { symbol: 'TSM', name: 'TSMC', display: 'TSM' },
  { symbol: 'LLY', name: 'Eli Lilly', display: 'LLY' },
  { symbol: 'TSLA', name: 'Tesla', display: 'TSLA' },
  { symbol: 'AVGO', name: 'Broadcom', display: 'AVGO' },
  { symbol: 'WMT', name: 'Walmart', display: 'WMT' },
  { symbol: 'JPM', name: 'JPMorgan', display: 'JPM' },
  { symbol: 'V', name: 'Visa', display: 'V' },
  { symbol: 'UNH', name: 'UnitedHealth', display: 'UNH' },
  { symbol: 'NVO', name: 'Novo Nordisk', display: 'NVO' },
  { symbol: 'XOM', name: 'Exxon', display: 'XOM' },
  { symbol: 'MA', name: 'Mastercard', display: 'MA' },
  { symbol: 'ORCL', name: 'Oracle', display: 'ORCL' },
  { symbol: 'PG', name: 'P&G', display: 'PG' },
  { symbol: 'COST', name: 'Costco', display: 'COST' },
  { symbol: 'JNJ', name: 'J&J', display: 'JNJ' },
  { symbol: 'HD', name: 'Home Depot', display: 'HD' },
  { symbol: 'NFLX', name: 'Netflix', display: 'NFLX' },
  { symbol: 'BAC', name: 'BofA', display: 'BAC' },
];

const JAPAN_MARKET_SYMBOLS: MarketSymbol[] = [
  // Japanese indices
  { symbol: '^N225', name: '日経225', display: 'N225' },
  { symbol: '^TOPX', name: 'TOPIX', display: 'TOPX' },
  // FX
  { symbol: 'JPY=X', name: 'USD/JPY', display: 'USD/JPY' },
  { symbol: 'EURJPY=X', name: 'EUR/JPY', display: 'EUR/JPY' },
  // Global reference
  { symbol: '^GSPC', name: 'S&P 500', display: 'SPX' },
  { symbol: '^IXIC', name: 'NASDAQ', display: 'NDX' },
  // Major Japanese companies (US-listed ADR + Tokyo-listed via Yahoo)
  { symbol: '7203.T', name: 'トヨタ', display: 'Toyota' },
  { symbol: '6758.T', name: 'ソニー', display: 'Sony' },
  { symbol: '6861.T', name: 'キーエンス', display: 'Keyence' },
  { symbol: '9984.T', name: 'ソフトバンクG', display: 'SBG' },
  { symbol: '6902.T', name: 'デンソー', display: 'Denso' },
  { symbol: '8306.T', name: '三菱UFJ', display: 'MUFG' },
  { symbol: '6501.T', name: '日立', display: 'Hitachi' },
  { symbol: '6367.T', name: 'ダイキン', display: 'Daikin' },
  { symbol: '9432.T', name: 'NTT', display: 'NTT' },
  { symbol: '4063.T', name: '信越化学', display: 'ShinEtsu' },
  { symbol: '7974.T', name: '任天堂', display: 'Nintendo' },
  { symbol: '8035.T', name: '東京エレクトロン', display: 'TEL' },
  { symbol: 'NVDA', name: 'NVIDIA', display: 'NVDA' },
  { symbol: 'AAPL', name: 'Apple', display: 'AAPL' },
];

export const MARKET_SYMBOLS: MarketSymbol[] = SITE_VARIANT === 'japan' ? JAPAN_MARKET_SYMBOLS : GLOBAL_MARKET_SYMBOLS;

export const CRYPTO_IDS = ['bitcoin', 'ethereum', 'solana'] as const;

export const CRYPTO_MAP: Record<string, { name: string; symbol: string }> = {
  bitcoin: { name: 'Bitcoin', symbol: 'BTC' },
  ethereum: { name: 'Ethereum', symbol: 'ETH' },
  solana: { name: 'Solana', symbol: 'SOL' },
};
