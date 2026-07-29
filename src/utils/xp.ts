import type { Difficulty } from '../types';

export type XpRate = { participation: number; winBonus: number };

/** Winner XP for a difficulty = participation + winBonus. Losers get 20%. */
export function winnerXpFor(rates: XpRate): number {
  return rates.participation + rates.winBonus;
}

export function loserXpFor(rates: XpRate): number {
  return Math.round(winnerXpFor(rates) * 0.2);
}

export function xpForPlayer(rates: XpRate, isWinner: boolean): number {
  return isWinner ? winnerXpFor(rates) : loserXpFor(rates);
}

export function formatWinners(names: string[] | undefined, fallback?: string): string {
  if (names && names.length > 0) {
    if (names.length === 1) return names[0];
    if (names.length === 2) return `${names[0]} & ${names[1]}`;
    return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
  }
  return fallback || 'Unknown';
}

export const DIFFICULTY_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
