export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface Player {
  id: string;
  name: string;
  email?: string;
  avatarColor: string;
  lifetimeXp: number;
  spendableXp: number;
  gamesPlayed: number;
  wins: number;
  winRate: number;
  createdAt: string;
  active: boolean;
  titles: Title[];
  achievements: Achievement[];
  favoriteGames: FavoriteGame[];
}

export interface FavoriteGame {
  gameId: string;
  gameName: string;
  plays: number;
}

export interface Game {
  id: string;
  name: string;
  difficulty: Difficulty;
  minPlayers: number;
  maxPlayers: number;
  timesPlayed: number;
  createdAt: string;
  /** Optional blurb; blank shows “Coming soon” in the UI. */
  description?: string;
}

export interface Meetup {
  id: string;
  date: string;
  location: string;
  notes: string;
  seasonId: string;
  seasonName?: string;
  gameCount?: number;
  playerCount?: number;
  createdAt: string;
}

export interface GameResult {
  id: string;
  meetupId: string;
  meetupDate?: string;
  meetupLocation?: string;
  gameId: string;
  gameName?: string;
  difficulty?: Difficulty;
  /** Primary / first winner (compat). Prefer winnerIds. */
  winnerId: string;
  winnerName?: string;
  winnerIds: string[];
  winnerNames?: string[];
  playerIds: string[];
  players?: { id: string; name: string; isWinner: boolean; xpEarned: number }[];
  notes: string;
  playedAt: string;
}

export interface XpRedemption {
  id: string;
  playerId: string;
  playerName?: string;
  meetupId: string;
  meetupDate?: string;
  xpSpent: number;
  discountAmount: number;
  notes: string;
  redeemedAt: string;
}

export interface Title {
  id: string;
  name: string;
  description: string;
  xpThreshold: number;
  icon: string;
  earnedAt?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  criteriaType: string;
  criteriaValue: number;
  icon: string;
  earnedAt?: string;
}

export interface Season {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  playerId: string;
  playerName: string;
  avatarColor: string;
  seasonXp: number;
  lifetimeXp: number;
  gamesPlayed: number;
  wins: number;
  winRate: number;
  titles: Title[];
}

export interface ActivityItem {
  id: string;
  type: 'result' | 'redemption' | 'player' | 'meetup' | 'achievement' | 'title' | 'season';
  message: string;
  playerId?: string;
  playerName?: string;
  meta?: Record<string, unknown>;
  createdAt: string;
}

export interface ClubSettings {
  clubName: string;
  xpRates: Record<Difficulty, { participation: number; winBonus: number }>;
  redemptionRate: number;
  currentSeasonId: string;
}

export interface DashboardData {
  settings: ClubSettings;
  currentSeason: Season | null;
  seasons: Season[];
  leaderboard: LeaderboardEntry[];
  recentActivity: ActivityItem[];
  upcomingMeetup: Meetup | null;
  recentMeetups: Meetup[];
  stats: {
    totalPlayers: number;
    totalGames: number;
    totalMeetups: number;
    totalResults: number;
  };
  topPlayers: LeaderboardEntry[];
}

export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface RecordResultPayload {
  gameId: string;
  playerIds: string[];
  /** One or more winners (all must be in playerIds). */
  winnerIds: string[];
  notes?: string;
}

export interface RedeemXpPayload {
  playerId: string;
  xpSpent: number;
  notes?: string;
}
