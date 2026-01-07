
export interface PriceData {
  price: number;
  timestamp: number;
}

export interface ThresholdAlert {
  percentage: number;
  direction: 'up' | 'down';
  targetPrice: number;
  isTriggered: boolean;
}

export interface MarketAnalysis {
  summary: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  recommendation: string;
}

export interface CryptoState {
  currentPrice: number;
  basePrice: number;
  history: PriceData[];
  alerts: ThresholdAlert[];
  lastUpdated: Date;
}
