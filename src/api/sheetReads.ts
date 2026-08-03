import type {
  Achievement,
  ActivityItem,
  ClubSettings,
  DashboardData,
  Difficulty,
  FavoriteGame,
  Game,
  GameResult,
  LeaderboardEntry,
  Meetup,
  Player,
  Season,
  Title,
  XpRedemption,
} from '../types';
import {
  DEFAULT_XP_RATES,
  defaultAvatar,
  getSheetTables,
  num,
  toBool,
  type SheetTables,
} from './sheetTables';

function getSetting(tables: SheetTables, key: string, fallback: unknown): unknown {
  for (const row of tables.Settings) {
    if (row.key === key) {
      try {
        return JSON.parse(row.value);
      } catch {
        return row.value;
      }
    }
  }
  return fallback;
}

function getClubSettings(tables: SheetTables): ClubSettings {
  return {
    clubName: String(getSetting(tables, 'clubName', "OnBoard'ed - Noida")),
    xpRates: (getSetting(tables, 'xpRates', DEFAULT_XP_RATES) as ClubSettings['xpRates']) || DEFAULT_XP_RATES,
    redemptionRate: num(getSetting(tables, 'redemptionRate', 0.25)),
    currentSeasonId: String(getSetting(tables, 'currentSeasonId', '')),
  };
}

function loadTitleCatalog(tables: SheetTables): Title[] {
  return tables.Titles.map((t) => ({
    id: String(t.id),
    name: String(t.name),
    description: String(t.description),
    xpThreshold: num(t.xpThreshold),
    icon: String(t.icon),
  }));
}

function loadAchievementCatalog(tables: SheetTables): Achievement[] {
  return tables.Achievements.map((a) => ({
    id: String(a.id),
    name: String(a.name),
    description: String(a.description),
    criteriaType: String(a.criteriaType),
    criteriaValue: num(a.criteriaValue),
    icon: String(a.icon),
  }));
}

function titlesForPlayer(
  playerId: string,
  catalog: Title[],
  links: Record<string, string>[],
): Title[] {
  const out: Title[] = [];
  for (const link of links) {
    if (String(link.playerId) !== String(playerId)) continue;
    const t = catalog.find((x) => x.id === String(link.titleId));
    if (t) out.push({ ...t, earnedAt: String(link.earnedAt || '') });
  }
  return out;
}

function achievementsForPlayer(
  playerId: string,
  catalog: Achievement[],
  links: Record<string, string>[],
): Achievement[] {
  const out: Achievement[] = [];
  for (const link of links) {
    if (String(link.playerId) !== String(playerId)) continue;
    const a = catalog.find((x) => x.id === String(link.achievementId));
    if (a) out.push({ ...a, earnedAt: String(link.earnedAt || '') });
  }
  return out;
}

function favoritesIndex(tables: SheetTables): Map<string, FavoriteGame[]> {
  const resultById = new Map(tables.Results.map((r) => [String(r.id), r]));
  const gameById = new Map(tables.Games.map((g) => [String(g.id), g]));
  const counts = new Map<string, Map<string, number>>();

  for (const rp of tables.ResultPlayers) {
    const result = resultById.get(String(rp.resultId));
    if (!result) continue;
    const pid = String(rp.playerId);
    const gid = String(result.gameId);
    if (!counts.has(pid)) counts.set(pid, new Map());
    const m = counts.get(pid)!;
    m.set(gid, (m.get(gid) || 0) + 1);
  }

  const out = new Map<string, FavoriteGame[]>();
  for (const [pid, gameCounts] of counts) {
    const favs = [...gameCounts.entries()]
      .map(([gid, plays]) => {
        const g = gameById.get(gid);
        return { gameId: gid, gameName: g ? String(g.name) : gid, plays };
      })
      .sort((a, b) => b.plays - a.plays);
    out.set(pid, favs);
  }
  return out;
}

function mapPlayer(
  row: Record<string, string>,
  titles: Title[],
  achievements: Achievement[],
  favorites: FavoriteGame[],
): Player {
  const gamesPlayed = num(row.gamesPlayed);
  const wins = num(row.wins);
  return {
    id: String(row.id),
    name: String(row.name),
    // Email omitted from public CSV reads (sheet may be published).
    email: '',
    avatarColor: String(row.avatarColor || defaultAvatar()),
    lifetimeXp: num(row.lifetimeXp),
    spendableXp: num(row.spendableXp),
    gamesPlayed,
    wins,
    winRate: gamesPlayed ? Math.round((wins / gamesPlayed) * 1000) / 10 : 0,
    createdAt: String(row.createdAt || ''),
    active: toBool(row.active),
    titles,
    achievements,
    favoriteGames: favorites,
  };
}

function listSeasons(tables: SheetTables): Season[] {
  return tables.Seasons.map((s) => ({
    id: String(s.id),
    name: String(s.name),
    startDate: String(s.startDate),
    endDate: String(s.endDate),
    active: toBool(s.active),
  }));
}

function listGames(tables: SheetTables): Game[] {
  return tables.Games.map((g) => ({
    id: String(g.id),
    name: String(g.name),
    difficulty: String(g.difficulty) as Difficulty,
    minPlayers: num(g.minPlayers),
    maxPlayers: num(g.maxPlayers),
    timesPlayed: num(g.timesPlayed),
    createdAt: String(g.createdAt || ''),
    description: String(g.description || ''),
  })).sort((a, b) => a.name.localeCompare(b.name));
}

function enrichMeetup(
  m: Record<string, string>,
  seasons: Season[],
  results: Record<string, string>[],
  resultPlayers: Record<string, string>[],
): Meetup {
  const season = seasons.find((s) => s.id === String(m.seasonId));
  const meetupResults = results.filter((r) => String(r.meetupId) === String(m.id));
  const playerSet: Record<string, true> = {};
  const resultIds = new Set(meetupResults.map((r) => String(r.id)));
  for (const rp of resultPlayers) {
    if (resultIds.has(String(rp.resultId))) playerSet[String(rp.playerId)] = true;
  }
  return {
    id: String(m.id),
    date: String(m.date).slice(0, 10),
    location: String(m.location),
    notes: String(m.notes || ''),
    seasonId: String(m.seasonId),
    seasonName: season ? season.name : '',
    gameCount: meetupResults.length,
    playerCount: Object.keys(playerSet).length,
    createdAt: String(m.createdAt || ''),
  };
}

function listMeetups(tables: SheetTables): Meetup[] {
  const seasons = listSeasons(tables);
  return tables.Meetups.map((m) =>
    enrichMeetup(m, seasons, tables.Results, tables.ResultPlayers),
  ).sort((a, b) => b.date.localeCompare(a.date));
}

function hydrateResult(
  r: Record<string, string>,
  games: Record<string, string>[],
  players: Record<string, string>[],
  meetups: Record<string, string>[],
  resultPlayers: Record<string, string>[],
): GameResult {
  const game = games.find((g) => String(g.id) === String(r.gameId));
  const meetup = meetups.find((m) => String(m.id) === String(r.meetupId));
  const rps = resultPlayers.filter((rp) => String(rp.resultId) === String(r.id));
  const playerList = rps.map((rp) => {
    const p = players.find((x) => String(x.id) === String(rp.playerId));
    return {
      id: String(rp.playerId),
      name: p ? String(p.name) : String(rp.playerId),
      isWinner: toBool(rp.isWinner),
      xpEarned: num(rp.xpEarned),
    };
  });

  let winners = playerList.filter((p) => p.isWinner);
  if (winners.length === 0 && r.winnerId) {
    for (const wid of String(r.winnerId)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)) {
      const p = playerList.find((x) => x.id === wid);
      if (p) {
        p.isWinner = true;
        winners.push(p);
      }
    }
  }

  const winnerIds = winners.map((w) => w.id);
  const winnerNames = winners.map((w) => w.name);

  return {
    id: String(r.id),
    meetupId: String(r.meetupId),
    meetupDate: meetup ? String(meetup.date).slice(0, 10) : '',
    meetupLocation: meetup ? String(meetup.location) : '',
    gameId: String(r.gameId),
    gameName: game ? String(game.name) : '',
    difficulty: game ? (String(game.difficulty) as Difficulty) : undefined,
    winnerId: winnerIds[0] || String(r.winnerId || ''),
    winnerName: winnerNames[0] || '',
    winnerIds,
    winnerNames,
    playerIds: playerList.map((p) => p.id),
    players: playerList,
    notes: String(r.notes || ''),
    playedAt: String(r.playedAt || ''),
  };
}

function listActivity(tables: SheetTables, limit = 20): ActivityItem[] {
  const players = tables.Players;
  return tables.ActivityLog.map((a) => {
    const p = players.find((x) => String(x.id) === String(a.playerId));
    let meta: Record<string, unknown> = {};
    try {
      meta = a.meta ? (JSON.parse(a.meta) as Record<string, unknown>) : {};
    } catch {
      meta = {};
    }
    return {
      id: String(a.id),
      type: String(a.type) as ActivityItem['type'],
      message: String(a.message),
      playerId: a.playerId ? String(a.playerId) : undefined,
      playerName: p ? String(p.name) : undefined,
      meta,
      createdAt: String(a.createdAt || ''),
    };
  })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

function listPlayers(tables: SheetTables): Player[] {
  const titles = loadTitleCatalog(tables);
  const ach = loadAchievementCatalog(tables);
  const favs = favoritesIndex(tables);
  return tables.Players.filter((p) => toBool(p.active))
    .map((p) =>
      mapPlayer(
        p,
        titlesForPlayer(p.id, titles, tables.PlayerTitles),
        achievementsForPlayer(p.id, ach, tables.PlayerAchievements),
        favs.get(String(p.id)) || [],
      ),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
}

function buildLeaderboard(tables: SheetTables, seasonId?: string): LeaderboardEntry[] {
  const settings = getClubSettings(tables);
  const sid = seasonId || settings.currentSeasonId;
  const seasonMeetups: Record<string, true> = {};
  for (const m of tables.Meetups) {
    if (String(m.seasonId) === String(sid)) seasonMeetups[String(m.id)] = true;
  }
  const results = tables.Results.filter((r) => seasonMeetups[String(r.meetupId)]);
  const resultIds: Record<string, true> = {};
  for (const r of results) resultIds[String(r.id)] = true;
  const rps = tables.ResultPlayers.filter((rp) => resultIds[String(rp.resultId)]);
  const players = tables.Players.filter((p) => toBool(p.active));
  const titles = loadTitleCatalog(tables);

  const stats: Record<string, { xp: number; games: number; wins: number; row: Record<string, string> }> =
    {};
  for (const p of players) {
    stats[String(p.id)] = { xp: 0, games: 0, wins: 0, row: p };
  }
  for (const rp of rps) {
    const s = stats[String(rp.playerId)];
    if (!s) continue;
    s.xp += num(rp.xpEarned);
    s.games += 1;
    if (toBool(rp.isWinner)) s.wins += 1;
  }

  return Object.keys(stats)
    .map((pid) => {
      const s = stats[pid];
      const p = s.row;
      return {
        rank: 0,
        playerId: pid,
        playerName: String(p.name),
        avatarColor: String(p.avatarColor || defaultAvatar()),
        seasonXp: s.xp,
        lifetimeXp: num(p.lifetimeXp),
        gamesPlayed: s.games,
        wins: s.wins,
        winRate: s.games ? Math.round((s.wins / s.games) * 1000) / 10 : 0,
        titles: titlesForPlayer(pid, titles, tables.PlayerTitles),
      };
    })
    .sort((a, b) => {
      if (b.seasonXp !== a.seasonXp) return b.seasonXp - a.seasonXp;
      return b.lifetimeXp - a.lifetimeXp;
    })
    .map((e, i) => {
      e.rank = i + 1;
      return e;
    });
}

function todayYmd(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const sheetApi = {
  async getDashboard(): Promise<DashboardData> {
    const tables = await getSheetTables();
    const settings = getClubSettings(tables);
    const seasons = listSeasons(tables);
    const leaderboard = buildLeaderboard(tables);
    const meetups = listMeetups(tables);
    const today = todayYmd();
    const upcoming =
      meetups
        .filter((m) => m.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))[0] || null;

    return {
      settings,
      currentSeason: seasons.find((s) => s.active) || null,
      seasons,
      leaderboard,
      recentActivity: listActivity(tables, 12),
      upcomingMeetup: upcoming,
      recentMeetups: meetups.slice(0, 5),
      stats: {
        totalPlayers: tables.Players.filter((p) => toBool(p.active)).length,
        totalGames: tables.Games.length,
        totalMeetups: tables.Meetups.length,
        totalResults: tables.Results.length,
      },
      topPlayers: leaderboard.slice(0, 3),
    };
  },

  async getPlayers(): Promise<Player[]> {
    return listPlayers(await getSheetTables());
  },

  async getPlayer(id: string) {
    if (!id) throw new Error('Player id required');
    const tables = await getSheetTables();
    const row = tables.Players.find((p) => String(p.id) === String(id));
    if (!row) throw new Error('Player not found');
    const titles = loadTitleCatalog(tables);
    const ach = loadAchievementCatalog(tables);
    const favs = favoritesIndex(tables);
    const player = mapPlayer(
      row,
      titlesForPlayer(id, titles, tables.PlayerTitles),
      achievementsForPlayer(id, ach, tables.PlayerAchievements),
      favs.get(String(id)) || [],
    );

    const results = tables.Results.filter((r) =>
      tables.ResultPlayers.some(
        (rp) => String(rp.resultId) === String(r.id) && String(rp.playerId) === String(id),
      ),
    )
      .map((r) =>
        hydrateResult(r, tables.Games, tables.Players, tables.Meetups, tables.ResultPlayers),
      )
      .sort((a, b) => b.playedAt.localeCompare(a.playedAt));

    const redemptions: XpRedemption[] = tables.XPRedemptions.filter(
      (x) => String(x.playerId) === String(id),
    )
      .map((x) => {
        const m = tables.Meetups.find((mm) => String(mm.id) === String(x.meetupId));
        return {
          id: String(x.id),
          playerId: String(x.playerId),
          playerName: player.name,
          meetupId: String(x.meetupId),
          meetupDate: m ? String(m.date).slice(0, 10) : '',
          xpSpent: num(x.xpSpent),
          discountAmount: num(x.discountAmount),
          notes: String(x.notes || ''),
          redeemedAt: String(x.redeemedAt || ''),
        };
      })
      .sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt));

    const activity = listActivity(tables, 50).filter((a) => a.playerId === String(id));
    return { player, results, redemptions, activity };
  },

  async getGames(): Promise<Game[]> {
    return listGames(await getSheetTables());
  },

  async getMeetups(): Promise<Meetup[]> {
    return listMeetups(await getSheetTables());
  },

  async getMeetup(id: string) {
    if (!id) throw new Error('Meetup id required');
    const tables = await getSheetTables();
    const row = tables.Meetups.find((m) => String(m.id) === String(id));
    if (!row) throw new Error('Meetup not found');
    const seasons = listSeasons(tables);
    const meetup = enrichMeetup(row, seasons, tables.Results, tables.ResultPlayers);
    const results = tables.Results.filter((r) => String(r.meetupId) === String(id))
      .map((r) =>
        hydrateResult(r, tables.Games, tables.Players, tables.Meetups, tables.ResultPlayers),
      )
      .sort((a, b) => b.playedAt.localeCompare(a.playedAt));
    return { meetup, results };
  },

  async getLeaderboard(seasonId?: string) {
    const tables = await getSheetTables();
    const seasons = listSeasons(tables);
    const settings = getClubSettings(tables);
    const sid = seasonId || settings.currentSeasonId;
    return {
      season: seasons.find((s) => s.id === String(sid)) || null,
      seasons,
      entries: buildLeaderboard(tables, sid),
    };
  },

  async getRewards() {
    const tables = await getSheetTables();
    const settings = getClubSettings(tables);
    const players = listPlayers(tables);
    const redemptions: XpRedemption[] = tables.XPRedemptions.map((x) => {
      const p = players.find((pp) => pp.id === String(x.playerId));
      const m = tables.Meetups.find((mm) => String(mm.id) === String(x.meetupId));
      return {
        id: String(x.id),
        playerId: String(x.playerId),
        playerName: p ? p.name : '',
        meetupId: String(x.meetupId),
        meetupDate: m ? String(m.date).slice(0, 10) : '',
        xpSpent: num(x.xpSpent),
        discountAmount: num(x.discountAmount),
        notes: String(x.notes || ''),
        redeemedAt: String(x.redeemedAt || ''),
      };
    }).sort((a, b) => b.redeemedAt.localeCompare(a.redeemedAt));

    return {
      titles: loadTitleCatalog(tables),
      achievements: loadAchievementCatalog(tables),
      redemptions,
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
    };
  },

  async getSettings() {
    const tables = await getSheetTables();
    return {
      settings: getClubSettings(tables),
      seasons: listSeasons(tables),
      titles: loadTitleCatalog(tables),
      achievements: loadAchievementCatalog(tables),
    };
  },
};
