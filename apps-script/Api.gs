/**
 * Read APIs and domain serialization
 */

function getClubSettings_() {
  return {
    clubName: getSetting_('clubName', "OnBoard'ed - Noida"),
    xpRates: getSetting_('xpRates', DEFAULT_XP_RATES),
    redemptionRate: num_(getSetting_('redemptionRate', 0.25)),
    currentSeasonId: getSetting_('currentSeasonId', ''),
  };
}

function calcXp_(difficulty, isWinner) {
  var rates = getClubSettings_().xpRates;
  var r = rates[difficulty] || rates.medium;
  // Winner gets full category XP.
  // Losers get only 20% of the winner's XP.
  var winnerXp = num_(r.participation) + num_(r.winBonus);
  return isWinner ? winnerXp : Math.round(winnerXp * 0.2);
}

function mapPlayer_(row, titles, achievements, favorites) {
  var gamesPlayed = num_(row.gamesPlayed);
  var wins = num_(row.wins);
  return {
    id: String(row.id),
    name: String(row.name),
    email: row.email ? String(row.email) : '',
    avatarColor: String(row.avatarColor || AVATAR_COLORS[0]),
    lifetimeXp: num_(row.lifetimeXp),
    spendableXp: num_(row.spendableXp),
    gamesPlayed: gamesPlayed,
    wins: wins,
    winRate: gamesPlayed ? Math.round((wins / gamesPlayed) * 1000) / 10 : 0,
    createdAt: String(row.createdAt || ''),
    active: toBool_(row.active),
    titles: titles || [],
    achievements: achievements || [],
    favoriteGames: favorites || [],
  };
}

function loadTitleCatalog_() {
  return readRows_('Titles').map(function (t) {
    return {
      id: String(t.id),
      name: String(t.name),
      description: String(t.description),
      xpThreshold: num_(t.xpThreshold),
      icon: String(t.icon),
    };
  });
}

function loadAchievementCatalog_() {
  return readRows_('Achievements').map(function (a) {
    return {
      id: String(a.id),
      name: String(a.name),
      description: String(a.description),
      criteriaType: String(a.criteriaType),
      criteriaValue: num_(a.criteriaValue),
      icon: String(a.icon),
    };
  });
}

function titlesForPlayer_(playerId, catalog, links) {
  var cat = catalog || loadTitleCatalog_();
  var pts = links || readRows_('PlayerTitles');
  var out = [];
  pts.forEach(function (link) {
    if (String(link.playerId) !== String(playerId)) return;
    var t = cat.find(function (x) { return x.id === String(link.titleId); });
    if (t) out.push(Object.assign({}, t, { earnedAt: String(link.earnedAt || '') }));
  });
  return out;
}

function achievementsForPlayer_(playerId, catalog, links) {
  var cat = catalog || loadAchievementCatalog_();
  var links_ = links || readRows_('PlayerAchievements');
  var out = [];
  links_.forEach(function (link) {
    if (String(link.playerId) !== String(playerId)) return;
    var a = cat.find(function (x) { return x.id === String(link.achievementId); });
    if (a) out.push(Object.assign({}, a, { earnedAt: String(link.earnedAt || '') }));
  });
  return out;
}

function favoritesForPlayer_(playerId) {
  var resultPlayers = readRows_('ResultPlayers').filter(function (rp) {
    return String(rp.playerId) === String(playerId);
  });
  var results = readRows_('Results');
  var games = readRows_('Games');
  var counts = {};
  resultPlayers.forEach(function (rp) {
    var result = results.find(function (r) { return String(r.id) === String(rp.resultId); });
    if (!result) return;
    var gid = String(result.gameId);
    counts[gid] = (counts[gid] || 0) + 1;
  });
  return Object.keys(counts)
    .map(function (gid) {
      var g = games.find(function (x) { return String(x.id) === gid; });
      return {
        gameId: gid,
        gameName: g ? String(g.name) : gid,
        plays: counts[gid],
      };
    })
    .sort(function (a, b) { return b.plays - a.plays; });
}

function listPlayers_() {
  var titles = loadTitleCatalog_();
  var ach = loadAchievementCatalog_();
  var pt = readRows_('PlayerTitles');
  var pa = readRows_('PlayerAchievements');
  return readRows_('Players')
    .filter(function (p) { return toBool_(p.active); })
    .map(function (p) {
      return mapPlayer_(
        p,
        titlesForPlayer_(p.id, titles, pt),
        achievementsForPlayer_(p.id, ach, pa),
        favoritesForPlayer_(p.id),
      );
    })
    .sort(function (a, b) { return a.name.localeCompare(b.name); });
}

function listGames_() {
  return readRows_('Games')
    .map(function (g) {
      return {
        id: String(g.id),
        name: String(g.name),
        difficulty: String(g.difficulty),
        minPlayers: num_(g.minPlayers),
        maxPlayers: num_(g.maxPlayers),
        timesPlayed: num_(g.timesPlayed),
        createdAt: String(g.createdAt || ''),
        description: String(g.description || ''),
      };
    })
    .sort(function (a, b) { return a.name.localeCompare(b.name); });
}

function listSeasons_() {
  return readRows_('Seasons').map(function (s) {
    return {
      id: String(s.id),
      name: String(s.name),
      startDate: String(s.startDate),
      endDate: String(s.endDate),
      active: toBool_(s.active),
    };
  });
}

function enrichMeetup_(m, seasons, results, resultPlayers) {
  var season = (seasons || listSeasons_()).find(function (s) { return s.id === String(m.seasonId); });
  var meetupResults = (results || readRows_('Results')).filter(function (r) {
    return String(r.meetupId) === String(m.id);
  });
  var playerSet = {};
  meetupResults.forEach(function (r) {
    (resultPlayers || readRows_('ResultPlayers')).forEach(function (rp) {
      if (String(rp.resultId) === String(r.id)) playerSet[String(rp.playerId)] = true;
    });
  });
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

function listMeetups_() {
  var seasons = listSeasons_();
  var results = readRows_('Results');
  var rps = readRows_('ResultPlayers');
  return readRows_('Meetups')
    .map(function (m) { return enrichMeetup_(m, seasons, results, rps); })
    .sort(function (a, b) { return b.date.localeCompare(a.date); });
}

function hydrateResult_(r, games, players, meetups, resultPlayers) {
  var game = (games || readRows_('Games')).find(function (g) { return String(g.id) === String(r.gameId); });
  var meetup = (meetups || readRows_('Meetups')).find(function (m) { return String(m.id) === String(r.meetupId); });
  var rps = (resultPlayers || readRows_('ResultPlayers')).filter(function (rp) {
    return String(rp.resultId) === String(r.id);
  });
  var playerList = rps.map(function (rp) {
    var p = (players || readRows_('Players')).find(function (x) { return String(x.id) === String(rp.playerId); });
    return {
      id: String(rp.playerId),
      name: p ? String(p.name) : String(rp.playerId),
      isWinner: toBool_(rp.isWinner),
      xpEarned: num_(rp.xpEarned),
    };
  });

  // Prefer ResultPlayers.isWinner; fall back to comma-separated Results.winnerId
  var winners = playerList.filter(function (p) { return p.isWinner; });
  if (winners.length === 0 && r.winnerId) {
    String(r.winnerId).split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (wid) {
      var p = playerList.find(function (x) { return x.id === wid; });
      if (p) {
        p.isWinner = true;
        winners.push(p);
      }
    });
  }

  var winnerIds = winners.map(function (w) { return w.id; });
  var winnerNames = winners.map(function (w) { return w.name; });

  return {
    id: String(r.id),
    meetupId: String(r.meetupId),
    meetupDate: meetup ? String(meetup.date).slice(0, 10) : '',
    meetupLocation: meetup ? String(meetup.location) : '',
    gameId: String(r.gameId),
    gameName: game ? String(game.name) : '',
    difficulty: game ? String(game.difficulty) : '',
    winnerId: winnerIds[0] || String(r.winnerId || ''),
    winnerName: winnerNames[0] || '',
    winnerIds: winnerIds,
    winnerNames: winnerNames,
    playerIds: playerList.map(function (p) { return p.id; }),
    players: playerList,
    notes: String(r.notes || ''),
    playedAt: String(r.playedAt || ''),
  };
}

function listActivity_(limit) {
  var players = readRows_('Players');
  return readRows_('ActivityLog')
    .map(function (a) {
      var p = players.find(function (x) { return String(x.id) === String(a.playerId); });
      var meta = {};
      try { meta = a.meta ? JSON.parse(a.meta) : {}; } catch (e) { meta = {}; }
      return {
        id: String(a.id),
        type: String(a.type),
        message: String(a.message),
        playerId: a.playerId ? String(a.playerId) : undefined,
        playerName: p ? String(p.name) : undefined,
        meta: meta,
        createdAt: String(a.createdAt || ''),
      };
    })
    .sort(function (a, b) { return b.createdAt.localeCompare(a.createdAt); })
    .slice(0, limit || 20);
}

function buildLeaderboard_(seasonId) {
  var settings = getClubSettings_();
  var sid = seasonId || settings.currentSeasonId;
  var seasons = listSeasons_();
  var seasonMeetups = {};
  readRows_('Meetups').forEach(function (m) {
    if (String(m.seasonId) === String(sid)) seasonMeetups[String(m.id)] = true;
  });
  var results = readRows_('Results').filter(function (r) { return seasonMeetups[String(r.meetupId)]; });
  var resultIds = {};
  results.forEach(function (r) { resultIds[String(r.id)] = true; });
  var rps = readRows_('ResultPlayers').filter(function (rp) { return resultIds[String(rp.resultId)]; });
  var players = readRows_('Players').filter(function (p) { return toBool_(p.active); });
  var titles = loadTitleCatalog_();
  var pt = readRows_('PlayerTitles');

  var stats = {};
  players.forEach(function (p) {
    stats[String(p.id)] = { xp: 0, games: 0, wins: 0, row: p };
  });
  rps.forEach(function (rp) {
    var s = stats[String(rp.playerId)];
    if (!s) return;
    s.xp += num_(rp.xpEarned);
    s.games += 1;
    if (toBool_(rp.isWinner)) s.wins += 1;
  });

  return Object.keys(stats)
    .map(function (pid) {
      var s = stats[pid];
      var p = s.row;
      return {
        rank: 0,
        playerId: pid,
        playerName: String(p.name),
        avatarColor: String(p.avatarColor || AVATAR_COLORS[0]),
        seasonXp: s.xp,
        lifetimeXp: num_(p.lifetimeXp),
        gamesPlayed: s.games,
        wins: s.wins,
        winRate: s.games ? Math.round((s.wins / s.games) * 1000) / 10 : 0,
        titles: titlesForPlayer_(pid, titles, pt),
      };
    })
    .sort(function (a, b) {
      if (b.seasonXp !== a.seasonXp) return b.seasonXp - a.seasonXp;
      return b.lifetimeXp - a.lifetimeXp;
    })
    .map(function (e, i) {
      e.rank = i + 1;
      return e;
    });
}

function getDashboard_() {
  var settings = getClubSettings_();
  var seasons = listSeasons_();
  var leaderboard = buildLeaderboard_();
  var meetups = listMeetups_();
  var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'UTC', 'yyyy-MM-dd');
  var upcoming = null;
  for (var i = meetups.length - 1; i >= 0; i--) {
    if (meetups[i].date >= today) upcoming = meetups[i];
  }
  // prefer soonest upcoming
  meetups.filter(function (m) { return m.date >= today; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); })
    .forEach(function (m, idx) { if (idx === 0) upcoming = m; });

  return {
    settings: settings,
    currentSeason: seasons.find(function (s) { return s.active; }) || null,
    seasons: seasons,
    leaderboard: leaderboard,
    recentActivity: listActivity_(12),
    upcomingMeetup: upcoming,
    recentMeetups: meetups.slice(0, 5),
    stats: {
      totalPlayers: readRows_('Players').filter(function (p) { return toBool_(p.active); }).length,
      totalGames: readRows_('Games').length,
      totalMeetups: readRows_('Meetups').length,
      totalResults: readRows_('Results').length,
    },
    topPlayers: leaderboard.slice(0, 3),
  };
}

function getPlayerDetail_(id) {
  if (!id) throw new Error('Player id required');
  var row = readRows_('Players').find(function (p) { return String(p.id) === String(id); });
  if (!row) throw new Error('Player not found');
  var player = mapPlayer_(
    row,
    titlesForPlayer_(id),
    achievementsForPlayer_(id),
    favoritesForPlayer_(id),
  );
  var games = readRows_('Games');
  var players = readRows_('Players');
  var meetups = readRows_('Meetups');
  var rps = readRows_('ResultPlayers');
  var results = readRows_('Results')
    .filter(function (r) {
      return rps.some(function (rp) {
        return String(rp.resultId) === String(r.id) && String(rp.playerId) === String(id);
      });
    })
    .map(function (r) { return hydrateResult_(r, games, players, meetups, rps); })
    .sort(function (a, b) { return b.playedAt.localeCompare(a.playedAt); });

  var redemptions = readRows_('XPRedemptions')
    .filter(function (x) { return String(x.playerId) === String(id); })
    .map(function (x) {
      var m = meetups.find(function (mm) { return String(mm.id) === String(x.meetupId); });
      return {
        id: String(x.id),
        playerId: String(x.playerId),
        playerName: player.name,
        meetupId: String(x.meetupId),
        meetupDate: m ? String(m.date).slice(0, 10) : '',
        xpSpent: num_(x.xpSpent),
        discountAmount: num_(x.discountAmount),
        notes: String(x.notes || ''),
        redeemedAt: String(x.redeemedAt || ''),
      };
    })
    .sort(function (a, b) { return b.redeemedAt.localeCompare(a.redeemedAt); });

  var activity = listActivity_(50).filter(function (a) { return a.playerId === String(id); });

  return { player: player, results: results, redemptions: redemptions, activity: activity };
}

function getMeetupDetail_(id) {
  if (!id) throw new Error('Meetup id required');
  var row = readRows_('Meetups').find(function (m) { return String(m.id) === String(id); });
  if (!row) throw new Error('Meetup not found');
  var seasons = listSeasons_();
  var resultsRows = readRows_('Results');
  var rps = readRows_('ResultPlayers');
  var meetup = enrichMeetup_(row, seasons, resultsRows, rps);
  var games = readRows_('Games');
  var players = readRows_('Players');
  var meetups = readRows_('Meetups');
  var results = resultsRows
    .filter(function (r) { return String(r.meetupId) === String(id); })
    .map(function (r) { return hydrateResult_(r, games, players, meetups, rps); })
    .sort(function (a, b) { return b.playedAt.localeCompare(a.playedAt); });
  return { meetup: meetup, results: results };
}

function getLeaderboard_(seasonId) {
  var seasons = listSeasons_();
  var settings = getClubSettings_();
  var sid = seasonId || settings.currentSeasonId;
  return {
    season: seasons.find(function (s) { return s.id === String(sid); }) || null,
    seasons: seasons,
    entries: buildLeaderboard_(sid),
  };
}

function getRewards_() {
  var settings = getClubSettings_();
  var meetups = readRows_('Meetups');
  var players = listPlayers_();
  var redemptions = readRows_('XPRedemptions')
    .map(function (x) {
      var p = players.find(function (pp) { return pp.id === String(x.playerId); });
      var m = meetups.find(function (mm) { return String(mm.id) === String(x.meetupId); });
      return {
        id: String(x.id),
        playerId: String(x.playerId),
        playerName: p ? p.name : '',
        meetupId: String(x.meetupId),
        meetupDate: m ? String(m.date).slice(0, 10) : '',
        xpSpent: num_(x.xpSpent),
        discountAmount: num_(x.discountAmount),
        notes: String(x.notes || ''),
        redeemedAt: String(x.redeemedAt || ''),
      };
    })
    .sort(function (a, b) { return b.redeemedAt.localeCompare(a.redeemedAt); });

  return {
    titles: loadTitleCatalog_(),
    achievements: loadAchievementCatalog_(),
    redemptions: redemptions,
    settings: settings,
    players: players.map(function (p) {
      return {
        id: p.id,
        name: p.name,
        avatarColor: p.avatarColor,
        spendableXp: p.spendableXp,
        lifetimeXp: p.lifetimeXp,
        titles: p.titles,
        achievements: p.achievements,
      };
    }),
  };
}

function getSettingsPublic_() {
  return {
    settings: getClubSettings_(),
    seasons: listSeasons_(),
    titles: loadTitleCatalog_(),
    achievements: loadAchievementCatalog_(),
  };
}
