import type {
  Achievement,
  ActivityItem,
  ClubSettings,
  DashboardData,
  Difficulty,
  Game,
  GameResult,
  LeaderboardEntry,
  Meetup,
  Player,
  Season,
  Title,
  XpRedemption,
} from '../types';

export const AVATAR_COLORS = [
  '#132A4A', '#1C3D66', '#2F6FED', '#C9782A',
  '#0F766E', '#B45309', '#334155', '#7C3AED',
];

export const DEFAULT_XP_RATES: ClubSettings['xpRates'] = {
  easy: { participation: 10, winBonus: 15 },
  medium: { participation: 15, winBonus: 25 },
  hard: { participation: 25, winBonus: 40 },
  expert: { participation: 40, winBonus: 60 },
};

export const TITLES: Title[] = [
  { id: 't1', name: 'Novice Roller', description: 'Earn your first 50 XP', xpThreshold: 50, icon: 'dice' },
  { id: 't2', name: 'Table Regular', description: 'Reach 200 lifetime XP', xpThreshold: 200, icon: 'users' },
  { id: 't3', name: 'Strategy Adept', description: 'Reach 500 lifetime XP', xpThreshold: 500, icon: 'brain' },
  { id: 't4', name: 'Board Baron', description: 'Reach 1000 lifetime XP', xpThreshold: 1000, icon: 'crown' },
  { id: 't5', name: 'Grand Meeple', description: 'Reach 2500 lifetime XP', xpThreshold: 2500, icon: 'trophy' },
];

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'a1', name: 'First Victory', description: 'Win your first game', criteriaType: 'wins', criteriaValue: 1, icon: 'medal' },
  { id: 'a2', name: 'Hat Trick', description: 'Win 3 games', criteriaType: 'wins', criteriaValue: 3, icon: 'zap' },
  { id: 'a3', name: 'Champion', description: 'Win 10 games', criteriaType: 'wins', criteriaValue: 10, icon: 'trophy' },
  { id: 'a4', name: 'Social Butterfly', description: 'Play 10 games', criteriaType: 'games', criteriaValue: 10, icon: 'heart' },
  { id: 'a5', name: 'Dedicated', description: 'Play 25 games', criteriaType: 'games', criteriaValue: 25, icon: 'flame' },
  { id: 'a6', name: 'Variety Pack', description: 'Play 5 different games', criteriaType: 'unique_games', criteriaValue: 5, icon: 'layers' },
];

const seasons: Season[] = [
  {
    id: 's1',
    name: 'Summer 2026',
    startDate: '2026-06-01',
    endDate: '2026-08-31',
    active: true,
  },
  {
    id: 's0',
    name: 'Spring 2026',
    startDate: '2026-03-01',
    endDate: '2026-05-31',
    active: false,
  },
];

let players: Player[] = [
  {
    id: 'p1', name: 'Alex Chen', email: 'alex@example.com', avatarColor: AVATAR_COLORS[0],
    lifetimeXp: 420, spendableXp: 280, gamesPlayed: 12, wins: 5, winRate: 41.7,
    createdAt: '2026-03-01T10:00:00Z', active: true,
    titles: [{ ...TITLES[0], earnedAt: '2026-03-15' }, { ...TITLES[1], earnedAt: '2026-05-01' }],
    achievements: [{ ...ACHIEVEMENTS[0], earnedAt: '2026-03-10' }, { ...ACHIEVEMENTS[1], earnedAt: '2026-04-20' }],
    favoriteGames: [{ gameId: 'g2', gameName: 'Azul', plays: 4 }, { gameId: 'g1', gameName: 'Catan', plays: 3 }],
  },
  {
    id: 'p2', name: 'Jordan Lee', email: 'jordan@example.com', avatarColor: AVATAR_COLORS[1],
    lifetimeXp: 610, spendableXp: 450, gamesPlayed: 15, wins: 8, winRate: 53.3,
    createdAt: '2026-03-01T10:00:00Z', active: true,
    titles: [{ ...TITLES[0], earnedAt: '2026-03-08' }, { ...TITLES[1], earnedAt: '2026-04-01' }, { ...TITLES[2], earnedAt: '2026-06-15' }],
    achievements: [{ ...ACHIEVEMENTS[0], earnedAt: '2026-03-08' }, { ...ACHIEVEMENTS[1], earnedAt: '2026-03-22' }, { ...ACHIEVEMENTS[2], earnedAt: '2026-06-01' }],
    favoriteGames: [{ gameId: 'g3', gameName: 'Wingspan', plays: 5 }, { gameId: 'g4', gameName: 'Brass: Birmingham', plays: 3 }],
  },
  {
    id: 'p3', name: 'Sam Rivera', email: 'sam@example.com', avatarColor: AVATAR_COLORS[2],
    lifetimeXp: 290, spendableXp: 290, gamesPlayed: 9, wins: 2, winRate: 22.2,
    createdAt: '2026-03-15T10:00:00Z', active: true,
    titles: [{ ...TITLES[0], earnedAt: '2026-04-01' }, { ...TITLES[1], earnedAt: '2026-06-20' }],
    achievements: [{ ...ACHIEVEMENTS[0], earnedAt: '2026-04-12' }],
    favoriteGames: [{ gameId: 'g1', gameName: 'Catan', plays: 4 }],
  },
  {
    id: 'p4', name: 'Morgan Blake', email: 'morgan@example.com', avatarColor: AVATAR_COLORS[3],
    lifetimeXp: 185, spendableXp: 125, gamesPlayed: 7, wins: 3, winRate: 42.9,
    createdAt: '2026-04-01T10:00:00Z', active: true,
    titles: [{ ...TITLES[0], earnedAt: '2026-04-20' }],
    achievements: [{ ...ACHIEVEMENTS[0], earnedAt: '2026-04-20' }, { ...ACHIEVEMENTS[1], earnedAt: '2026-06-10' }],
    favoriteGames: [{ gameId: 'g5', gameName: 'Ticket to Ride', plays: 3 }],
  },
  {
    id: 'p5', name: 'Casey Nguyen', email: 'casey@example.com', avatarColor: AVATAR_COLORS[4],
    lifetimeXp: 95, spendableXp: 95, gamesPlayed: 4, wins: 1, winRate: 25,
    createdAt: '2026-05-10T10:00:00Z', active: true,
    titles: [{ ...TITLES[0], earnedAt: '2026-05-20' }],
    achievements: [{ ...ACHIEVEMENTS[0], earnedAt: '2026-06-05' }],
    favoriteGames: [{ gameId: 'g2', gameName: 'Azul', plays: 2 }],
  },
  {
    id: 'p6', name: 'Riley Park', email: 'riley@example.com', avatarColor: AVATAR_COLORS[5],
    lifetimeXp: 340, spendableXp: 200, gamesPlayed: 11, wins: 4, winRate: 36.4,
    createdAt: '2026-03-01T10:00:00Z', active: true,
    titles: [{ ...TITLES[0], earnedAt: '2026-03-20' }, { ...TITLES[1], earnedAt: '2026-05-15' }],
    achievements: [{ ...ACHIEVEMENTS[0], earnedAt: '2026-03-20' }, { ...ACHIEVEMENTS[3], earnedAt: '2026-06-01' }],
    favoriteGames: [{ gameId: 'g3', gameName: 'Wingspan', plays: 4 }, { gameId: 'g1', gameName: 'Catan', plays: 3 }],
  },
];

let games: Game[] = [
  { id: 'g1', name: 'Catan', difficulty: 'medium', minPlayers: 3, maxPlayers: 4, timesPlayed: 8, createdAt: '2026-03-01', description: 'Trade, build, and settle the island of Catan. Collect resources and outpace your rivals to 10 victory points.' },
  { id: 'g2', name: 'Azul', difficulty: 'easy', minPlayers: 2, maxPlayers: 4, timesPlayed: 10, createdAt: '2026-03-01', description: 'Draft colorful tiles and pattern your board. Simple to learn, sharp to master.' },
  { id: 'g3', name: 'Wingspan', difficulty: 'hard', minPlayers: 1, maxPlayers: 5, timesPlayed: 7, createdAt: '2026-03-01', description: 'Attract birds to your wildlife preserves. Engine-building with beautiful components.' },
  { id: 'g4', name: 'Brass: Birmingham', difficulty: 'expert', minPlayers: 2, maxPlayers: 4, timesPlayed: 3, createdAt: '2026-04-01', description: 'Industrial-revolution network building. Link industries, manage capital, and time the eras.' },
  { id: 'g5', name: 'Ticket to Ride', difficulty: 'easy', minPlayers: 2, maxPlayers: 5, timesPlayed: 6, createdAt: '2026-03-01' },
  { id: 'g6', name: 'Terraforming Mars', difficulty: 'expert', minPlayers: 1, maxPlayers: 5, timesPlayed: 2, createdAt: '2026-05-01', description: 'Compete as corporations raising the temperature, oxygen, and oceans of Mars.' },
];

let meetups: Meetup[] = [
  { id: 'm1', date: '2026-07-26', location: 'Community Center — Room B', notes: 'Bring snacks!', seasonId: 's1', seasonName: 'Summer 2026', gameCount: 4, playerCount: 6, createdAt: '2026-07-20' },
  { id: 'm2', date: '2026-07-12', location: 'Jordan\'s Place', notes: '', seasonId: 's1', seasonName: 'Summer 2026', gameCount: 3, playerCount: 5, createdAt: '2026-07-05' },
  { id: 'm3', date: '2026-06-28', location: 'Cafe Board & Brew', notes: 'Public meetup', seasonId: 's1', seasonName: 'Summer 2026', gameCount: 5, playerCount: 6, createdAt: '2026-06-20' },
  { id: 'm4', date: '2026-08-09', location: 'Community Center — Room B', notes: 'Next meetup', seasonId: 's1', seasonName: 'Summer 2026', gameCount: 0, playerCount: 0, createdAt: '2026-07-28' },
];

let results: GameResult[] = [
  {
    id: 'r1', meetupId: 'm1', meetupDate: '2026-07-26', meetupLocation: 'Community Center — Room B',
    gameId: 'g2', gameName: 'Azul', difficulty: 'easy', winnerId: 'p2', winnerName: 'Jordan Lee',
    winnerIds: ['p2'], winnerNames: ['Jordan Lee'],
    playerIds: ['p1', 'p2', 'p3', 'p5'],
    players: [
      { id: 'p1', name: 'Alex Chen', isWinner: false, xpEarned: 5 },
      { id: 'p2', name: 'Jordan Lee', isWinner: true, xpEarned: 25 },
      { id: 'p3', name: 'Sam Rivera', isWinner: false, xpEarned: 5 },
      { id: 'p5', name: 'Casey Nguyen', isWinner: false, xpEarned: 5 },
    ],
    notes: '', playedAt: '2026-07-26T19:30:00Z',
  },
  {
    id: 'r2', meetupId: 'm1', meetupDate: '2026-07-26', meetupLocation: 'Community Center — Room B',
    gameId: 'g3', gameName: 'Wingspan', difficulty: 'hard', winnerId: 'p1', winnerName: 'Alex Chen',
    winnerIds: ['p1'], winnerNames: ['Alex Chen'],
    playerIds: ['p1', 'p2', 'p6'],
    players: [
      { id: 'p1', name: 'Alex Chen', isWinner: true, xpEarned: 65 },
      { id: 'p2', name: 'Jordan Lee', isWinner: false, xpEarned: 13 },
      { id: 'p6', name: 'Riley Park', isWinner: false, xpEarned: 13 },
    ],
    notes: 'Close game!', playedAt: '2026-07-26T21:00:00Z',
  },
  {
    id: 'r3', meetupId: 'm2', meetupDate: '2026-07-12', meetupLocation: 'Jordan\'s Place',
    gameId: 'g1', gameName: 'Catan', difficulty: 'medium', winnerId: 'p4', winnerName: 'Morgan Blake',
    winnerIds: ['p4', 'p2'], winnerNames: ['Morgan Blake', 'Jordan Lee'],
    playerIds: ['p1', 'p2', 'p4', 'p6'],
    players: [
      { id: 'p1', name: 'Alex Chen', isWinner: false, xpEarned: 8 },
      { id: 'p2', name: 'Jordan Lee', isWinner: true, xpEarned: 40 },
      { id: 'p4', name: 'Morgan Blake', isWinner: true, xpEarned: 40 },
      { id: 'p6', name: 'Riley Park', isWinner: false, xpEarned: 8 },
    ],
    notes: 'Co-op win!', playedAt: '2026-07-12T20:00:00Z',
  },
  {
    id: 'r4', meetupId: 'm3', meetupDate: '2026-06-28', meetupLocation: 'Cafe Board & Brew',
    gameId: 'g4', gameName: 'Brass: Birmingham', difficulty: 'expert', winnerId: 'p2', winnerName: 'Jordan Lee',
    winnerIds: ['p2'], winnerNames: ['Jordan Lee'],
    playerIds: ['p2', 'p1', 'p3'],
    players: [
      { id: 'p2', name: 'Jordan Lee', isWinner: true, xpEarned: 100 },
      { id: 'p1', name: 'Alex Chen', isWinner: false, xpEarned: 20 },
      { id: 'p3', name: 'Sam Rivera', isWinner: false, xpEarned: 20 },
    ],
    notes: 'Epic session', playedAt: '2026-06-28T18:00:00Z',
  },
];

let redemptions: XpRedemption[] = [
  { id: 'x1', playerId: 'p1', playerName: 'Alex Chen', meetupId: 'm1', meetupDate: '2026-07-26', xpSpent: 100, discountAmount: 25, notes: 'Covered snacks', redeemedAt: '2026-07-26T18:00:00Z' },
  { id: 'x2', playerId: 'p2', playerName: 'Jordan Lee', meetupId: 'm2', meetupDate: '2026-07-12', xpSpent: 50, discountAmount: 12.5, notes: '', redeemedAt: '2026-07-12T18:30:00Z' },
  { id: 'x3', playerId: 'p6', playerName: 'Riley Park', meetupId: 'm1', meetupDate: '2026-07-26', xpSpent: 140, discountAmount: 35, notes: 'Venue fee share', redeemedAt: '2026-07-26T18:15:00Z' },
];

let activity: ActivityItem[] = [
  { id: 'act1', type: 'result', message: 'Jordan Lee won Azul', playerId: 'p2', playerName: 'Jordan Lee', createdAt: '2026-07-26T19:30:00Z', meta: { gameName: 'Azul' } },
  { id: 'act2', type: 'result', message: 'Alex Chen won Wingspan', playerId: 'p1', playerName: 'Alex Chen', createdAt: '2026-07-26T21:00:00Z', meta: { gameName: 'Wingspan' } },
  { id: 'act3', type: 'redemption', message: 'Alex Chen redeemed 100 XP', playerId: 'p1', playerName: 'Alex Chen', createdAt: '2026-07-26T18:00:00Z' },
  { id: 'act4', type: 'result', message: 'Morgan Blake won Catan', playerId: 'p4', playerName: 'Morgan Blake', createdAt: '2026-07-12T20:00:00Z', meta: { gameName: 'Catan' } },
  { id: 'act5', type: 'meetup', message: 'Meetup at Jordan\'s Place', createdAt: '2026-07-12T18:00:00Z' },
  { id: 'act6', type: 'title', message: 'Sam Rivera earned Table Regular', playerId: 'p3', playerName: 'Sam Rivera', createdAt: '2026-06-20T12:00:00Z' },
];

let settings: ClubSettings = {
  clubName: "OnBoard'ed - Noida",
  xpRates: { ...DEFAULT_XP_RATES },
  redemptionRate: 0.25,
  currentSeasonId: 's1',
};

let idCounter = 100;
const nextId = (prefix: string) => `${prefix}${++idCounter}`;

function delay<T>(data: T, ms = 280): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms));
}

function calcXp(difficulty: Difficulty, isWinner: boolean) {
  const rates = settings.xpRates[difficulty];
  const winnerXp = rates.participation + rates.winBonus;
  return isWinner ? winnerXp : Math.round(winnerXp * 0.2);
}

function buildLeaderboard(seasonId?: string): LeaderboardEntry[] {
  const sid = seasonId || settings.currentSeasonId;
  const seasonMeetups = new Set(meetups.filter((m) => m.seasonId === sid).map((m) => m.id));
  const seasonResults = results.filter((r) => seasonMeetups.has(r.meetupId));

  const map = new Map<string, { xp: number; games: number; wins: number }>();
  for (const p of players.filter((pl) => pl.active)) {
    map.set(p.id, { xp: 0, games: 0, wins: 0 });
  }
  for (const r of seasonResults) {
    for (const pl of r.players || []) {
      const entry = map.get(pl.id);
      if (!entry) continue;
      entry.xp += pl.xpEarned;
      entry.games += 1;
      if (pl.isWinner) entry.wins += 1;
    }
  }

  return [...map.entries()]
    .map(([playerId, stats]) => {
      const p = players.find((x) => x.id === playerId)!;
      return {
        rank: 0,
        playerId,
        playerName: p.name,
        avatarColor: p.avatarColor,
        seasonXp: stats.xp,
        lifetimeXp: p.lifetimeXp,
        gamesPlayed: stats.games,
        wins: stats.wins,
        winRate: stats.games ? Math.round((stats.wins / stats.games) * 1000) / 10 : 0,
        titles: p.titles,
      };
    })
    .sort((a, b) => b.seasonXp - a.seasonXp || b.lifetimeXp - a.lifetimeXp)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}

function getDashboard(): DashboardData {
  const leaderboard = buildLeaderboard();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = [...meetups]
    .filter((m) => m.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0] || null;

  return {
    settings,
    currentSeason: seasons.find((s) => s.active) || null,
    seasons: [...seasons],
    leaderboard,
    recentActivity: [...activity].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 12),
    upcomingMeetup: upcoming,
    recentMeetups: [...meetups].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    stats: {
      totalPlayers: players.filter((p) => p.active).length,
      totalGames: games.length,
      totalMeetups: meetups.length,
      totalResults: results.length,
    },
    topPlayers: leaderboard.slice(0, 3),
  };
}

export const mockApi = {
  async getDashboard() {
    return delay(getDashboard());
  },

  async getPlayers() {
    return delay([...players].filter((p) => p.active).sort((a, b) => a.name.localeCompare(b.name)));
  },

  async getPlayer(id: string) {
    const player = players.find((p) => p.id === id);
    if (!player) throw new Error('Player not found');
    const playerResults = results
      .filter((r) => r.playerIds.includes(id))
      .sort((a, b) => b.playedAt.localeCompare(a.playedAt));
    const playerRedemptions = redemptions
      .filter((r) => r.playerId === id)
      .sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt));
    const playerActivity = activity
      .filter((a) => a.playerId === id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return delay({ player, results: playerResults, redemptions: playerRedemptions, activity: playerActivity });
  },

  async getGames() {
    return delay([...games].sort((a, b) => a.name.localeCompare(b.name)));
  },

  async getMeetups() {
    return delay([...meetups].sort((a, b) => b.date.localeCompare(a.date)));
  },

  async getMeetup(id: string) {
    const meetup = meetups.find((m) => m.id === id);
    if (!meetup) throw new Error('Meetup not found');
    const meetupResults = results.filter((r) => r.meetupId === id);
    return delay({ meetup, results: meetupResults });
  },

  async getLeaderboard(seasonId?: string) {
    return delay({
      season: seasons.find((s) => s.id === (seasonId || settings.currentSeasonId)) || null,
      seasons: [...seasons],
      entries: buildLeaderboard(seasonId),
    });
  },

  async getRewards() {
    return delay({
      titles: TITLES,
      achievements: ACHIEVEMENTS,
      redemptions: [...redemptions].sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt)),
      settings,
      players: players.map((p) => ({
        id: p.id,
        name: p.name,
        avatarColor: p.avatarColor,
        spendableXp: p.spendableXp,
        lifetimeXp: p.lifetimeXp,
        titles: p.titles,
        achievements: p.achievements,
      })),
    });
  },

  async getSettings() {
    return delay({ settings, seasons: [...seasons], titles: TITLES, achievements: ACHIEVEMENTS });
  },

  async login(password: string) {
    await delay(null, 200);
    if (password !== 'admin123') throw new Error('Invalid admin password');
    return { token: 'mock-admin-token', clubName: settings.clubName };
  },

  async addPlayer(name: string, email?: string) {
    const existing = players.find((p) => p.name.toLowerCase() === name.trim().toLowerCase());
    if (existing) throw new Error('A player with that name already exists');
    const player: Player = {
      id: nextId('p'),
      name: name.trim(),
      email,
      avatarColor: AVATAR_COLORS[players.length % AVATAR_COLORS.length],
      lifetimeXp: 0,
      spendableXp: 0,
      gamesPlayed: 0,
      wins: 0,
      winRate: 0,
      createdAt: new Date().toISOString(),
      active: true,
      titles: [],
      achievements: [],
      favoriteGames: [],
    };
    players.push(player);
    activity.unshift({
      id: nextId('act'),
      type: 'player',
      message: `${player.name} joined the club`,
      playerId: player.id,
      playerName: player.name,
      createdAt: new Date().toISOString(),
    });
    return delay(player);
  },

  async addGame(name: string, difficulty: Difficulty, minPlayers = 2, maxPlayers = 4, description = '') {
    if (games.some((g) => g.name.toLowerCase() === name.trim().toLowerCase())) {
      throw new Error('A game with that name already exists');
    }
    const game: Game = {
      id: nextId('g'),
      name: name.trim(),
      difficulty,
      minPlayers,
      maxPlayers,
      timesPlayed: 0,
      createdAt: new Date().toISOString().slice(0, 10),
      description: description.trim(),
    };
    games.push(game);
    return delay(game);
  },

  async addMeetup(date: string, location: string, notes = '', seasonId?: string) {
    const sid = seasonId || settings.currentSeasonId;
    const season = seasons.find((s) => s.id === sid);
    const meetup: Meetup = {
      id: nextId('m'),
      date,
      location: location.trim(),
      notes,
      seasonId: sid,
      seasonName: season?.name,
      gameCount: 0,
      playerCount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    meetups.push(meetup);
    activity.unshift({
      id: nextId('act'),
      type: 'meetup',
      message: `Meetup scheduled at ${meetup.location}`,
      createdAt: new Date().toISOString(),
    });
    return delay(meetup);
  },

  async recordResult(payload: {
    meetupId?: string;
    gameId: string;
    playerIds: string[];
    winnerIds?: string[];
    winnerId?: string;
    notes?: string;
  }) {
    const defaultMeetup = meetups.find((m) => m.seasonId === settings.currentSeasonId) || meetups[0];
    const meetup = meetups.find((m) => m.id === (payload.meetupId || defaultMeetup?.id));
    const game = games.find((g) => g.id === payload.gameId);
    if (!meetup || !game) throw new Error('Invalid meetup or game');

    const winnerIds = (payload.winnerIds && payload.winnerIds.length
      ? payload.winnerIds
      : payload.winnerId
        ? [payload.winnerId]
        : []
    ).map(String);

    if (!winnerIds.length) throw new Error('At least one winner is required');
    if (payload.playerIds.length < 1) throw new Error('At least one player required');
    for (const wid of winnerIds) {
      if (!payload.playerIds.includes(wid)) throw new Error('Every winner must be a participant');
    }

    const winnerSet = new Set(winnerIds);
    const resultPlayers = payload.playerIds.map((id) => {
      const p = players.find((x) => x.id === id);
      if (!p) throw new Error(`Player ${id} not found`);
      const isWinner = winnerSet.has(id);
      const xpEarned = calcXp(game.difficulty, isWinner);
      return { id, name: p.name, isWinner, xpEarned };
    });

    const winners = resultPlayers.filter((p) => p.isWinner);
    const result: GameResult = {
      id: nextId('r'),
      meetupId: meetup.id,
      meetupDate: meetup.date,
      meetupLocation: meetup.location,
      gameId: game.id,
      gameName: game.name,
      difficulty: game.difficulty,
      winnerId: winners[0]?.id || '',
      winnerName: winners[0]?.name,
      winnerIds: winners.map((w) => w.id),
      winnerNames: winners.map((w) => w.name),
      playerIds: payload.playerIds,
      players: resultPlayers,
      notes: payload.notes || '',
      playedAt: new Date().toISOString(),
    };
    results.unshift(result);
    game.timesPlayed += 1;
    meetup.gameCount = (meetup.gameCount || 0) + 1;

    const uniquePlayers = new Set(results.filter((r) => r.meetupId === meetup.id).flatMap((r) => r.playerIds));
    meetup.playerCount = uniquePlayers.size;

    for (const rp of resultPlayers) {
      const p = players.find((x) => x.id === rp.id)!;
      p.lifetimeXp += rp.xpEarned;
      p.spendableXp += rp.xpEarned;
      p.gamesPlayed += 1;
      if (rp.isWinner) p.wins += 1;
      p.winRate = Math.round((p.wins / p.gamesPlayed) * 1000) / 10;

      // Update favorites
      const fav = p.favoriteGames.find((f) => f.gameId === game.id);
      if (fav) fav.plays += 1;
      else p.favoriteGames.push({ gameId: game.id, gameName: game.name, plays: 1 });
      p.favoriteGames.sort((a, b) => b.plays - a.plays);

      // Titles
      for (const title of TITLES) {
        if (p.lifetimeXp >= title.xpThreshold && !p.titles.some((t) => t.id === title.id)) {
          p.titles.push({ ...title, earnedAt: new Date().toISOString().slice(0, 10) });
          activity.unshift({
            id: nextId('act'),
            type: 'title',
            message: `${p.name} earned ${title.name}`,
            playerId: p.id,
            playerName: p.name,
            createdAt: new Date().toISOString(),
          });
        }
      }

      // Achievements
      for (const ach of ACHIEVEMENTS) {
        if (p.achievements.some((a) => a.id === ach.id)) continue;
        let earned = false;
        if (ach.criteriaType === 'wins' && p.wins >= ach.criteriaValue) earned = true;
        if (ach.criteriaType === 'games' && p.gamesPlayed >= ach.criteriaValue) earned = true;
        if (ach.criteriaType === 'unique_games' && p.favoriteGames.length >= ach.criteriaValue) earned = true;
        if (earned) {
          p.achievements.push({ ...ach, earnedAt: new Date().toISOString().slice(0, 10) });
          activity.unshift({
            id: nextId('act'),
            type: 'achievement',
            message: `${p.name} unlocked ${ach.name}`,
            playerId: p.id,
            playerName: p.name,
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    const winLabel =
      winners.length <= 1
        ? winners[0]?.name || 'Someone'
        : winners.length === 2
          ? `${winners[0].name} & ${winners[1].name}`
          : `${winners.slice(0, -1).map((w) => w.name).join(', ')} & ${winners[winners.length - 1].name}`;

    activity.unshift({
      id: nextId('act'),
      type: 'result',
      message: `${winLabel} won ${game.name}`,
      playerId: winners[0]?.id,
      playerName: winners[0]?.name,
      createdAt: new Date().toISOString(),
      meta: { gameName: game.name, winnerIds },
    });

    return delay(result);
  },

  async redeemXp(payload: { playerId: string; meetupId?: string; xpSpent: number; notes?: string }) {
    const defaultMeetup = meetups.find((m) => m.seasonId === settings.currentSeasonId) || meetups[0];
    const player = players.find((p) => p.id === payload.playerId);
    const meetup = meetups.find((m) => m.id === (payload.meetupId || defaultMeetup?.id));
    if (!player || !meetup) throw new Error('Invalid player or meetup');
    if (payload.xpSpent <= 0) throw new Error('XP amount must be positive');
    if (player.spendableXp < payload.xpSpent) throw new Error('Insufficient spendable XP');

    player.spendableXp -= payload.xpSpent;
    const discount = Math.round(payload.xpSpent * settings.redemptionRate * 100) / 100;
    const redemption: XpRedemption = {
      id: nextId('x'),
      playerId: player.id,
      playerName: player.name,
      meetupId: meetup.id,
      meetupDate: meetup.date,
      xpSpent: payload.xpSpent,
      discountAmount: discount,
      notes: payload.notes || '',
      redeemedAt: new Date().toISOString(),
    };
    redemptions.unshift(redemption);
    activity.unshift({
      id: nextId('act'),
      type: 'redemption',
      message: `${player.name} redeemed ${payload.xpSpent} XP`,
      playerId: player.id,
      playerName: player.name,
      createdAt: new Date().toISOString(),
    });
    return delay(redemption);
  },

  async updateSettings(partial: Partial<ClubSettings>) {
    settings = { ...settings, ...partial, xpRates: partial.xpRates || settings.xpRates };
    return delay(settings);
  },

  async addSeason(name: string, startDate: string, endDate: string, makeActive = false) {
    if (makeActive) seasons.forEach((s) => { s.active = false; });
    const season: Season = {
      id: nextId('s'),
      name,
      startDate,
      endDate,
      active: makeActive,
    };
    seasons.push(season);
    if (makeActive) settings.currentSeasonId = season.id;
    return delay(season);
  },
};
