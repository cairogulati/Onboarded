/**
 * Write operations — validation, XP, titles, achievements
 */

function addPlayer_(name, email) {
  name = String(name || '').trim();
  if (!name) throw new Error('Name is required');
  var existing = readRows_('Players').find(function (p) {
    return String(p.name).toLowerCase() === name.toLowerCase();
  });
  if (existing) throw new Error('A player with that name already exists');

  var count = readRows_('Players').length;
  var player = {
    id: newId_('p'),
    name: name,
    email: email ? String(email).trim() : '',
    avatarColor: AVATAR_COLORS[count % AVATAR_COLORS.length],
    lifetimeXp: 0,
    spendableXp: 0,
    gamesPlayed: 0,
    wins: 0,
    createdAt: new Date().toISOString(),
    active: true,
  };
  appendRow_('Players', player);
  logActivity_('player', name + ' joined the club', player.id);
  return mapPlayer_(player, [], [], []);
}

function addGame_(name, difficulty, minPlayers, maxPlayers, description) {
  name = String(name || '').trim();
  if (!name) throw new Error('Game name is required');
  difficulty = String(difficulty || 'medium').toLowerCase();
  if (!DEFAULT_XP_RATES[difficulty]) throw new Error('Invalid difficulty');
  var existing = readRows_('Games').find(function (g) {
    return String(g.name).toLowerCase() === name.toLowerCase();
  });
  if (existing) throw new Error('A game with that name already exists');

  var game = {
    id: newId_('g'),
    name: name,
    difficulty: difficulty,
    minPlayers: num_(minPlayers) || 2,
    maxPlayers: num_(maxPlayers) || 4,
    timesPlayed: 0,
    createdAt: new Date().toISOString().slice(0, 10),
    description: description ? String(description).trim() : '',
  };
  appendRow_('Games', game);
  return {
    id: game.id,
    name: game.name,
    difficulty: game.difficulty,
    minPlayers: game.minPlayers,
    maxPlayers: game.maxPlayers,
    timesPlayed: 0,
    createdAt: game.createdAt,
    description: game.description,
  };
}

function addMeetup_(date, location, notes, seasonId) {
  date = String(date || '').slice(0, 10);
  location = String(location || '').trim();
  if (!date || !location) throw new Error('Date and location are required');
  var settings = getClubSettings_();
  var sid = seasonId || settings.currentSeasonId;
  if (!sid) throw new Error('No season configured');

  var meetup = {
    id: newId_('m'),
    date: date,
    location: location,
    notes: notes ? String(notes) : '',
    seasonId: String(sid),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  appendRow_('Meetups', meetup);
  logActivity_('meetup', 'Meetup scheduled at ' + location);
  return enrichMeetup_(meetup);
}

function getVirtualMeetupId_(seasonId) {
  var sid = String(seasonId || getClubSettings_().currentSeasonId || '');
  if (!sid) throw new Error('No season configured');

  var meetups = readRows_('Meetups');
  var virtual = meetups.find(function (m) {
    return String(m.seasonId) === String(sid) && String(m.notes) === 'VIRTUAL';
  });
  if (virtual) return virtual.id;

  var today = new Date().toISOString().slice(0, 10);
  var meetup = {
    id: newId_('m'),
    date: today,
    location: 'Virtual Meetup',
    notes: 'VIRTUAL',
    seasonId: String(sid),
    createdAt: today,
  };
  appendRow_('Meetups', meetup);
  return meetup.id;
}

function recordResult_(payload) {
  var gameId = payload.gameId;
  var playerIds = payload.playerIds || [];
  var notes = payload.notes || '';
  var seasonId = getClubSettings_().currentSeasonId;
  var meetupId = payload.meetupId || getVirtualMeetupId_(seasonId);

  // Support winnerIds[] (preferred) or legacy winnerId string
  var winnerIds = payload.winnerIds;
  if (!winnerIds || !winnerIds.length) {
    if (payload.winnerId) winnerIds = [payload.winnerId];
    else winnerIds = [];
  }
  // Normalize to strings
  winnerIds = winnerIds.map(function (id) { return String(id); });

  if (!meetupId || !gameId) throw new Error('gameId is required');
  if (!winnerIds.length) throw new Error('At least one winner is required');
  if (!playerIds.length) throw new Error('At least one player required');

  winnerIds.forEach(function (wid) {
    if (playerIds.indexOf(wid) === -1 && playerIds.indexOf(String(wid)) === -1) {
      // also check loose equality after stringifying playerIds
      var inPlayers = playerIds.some(function (pid) { return String(pid) === String(wid); });
      if (!inPlayers) throw new Error('Every winner must be a participant');
    }
  });

  var meetupRow = readRows_('Meetups').find(function (m) { return String(m.id) === String(meetupId); });
  var gameRow = readRows_('Games').find(function (g) { return String(g.id) === String(gameId); });
  if (!meetupRow || !gameRow) throw new Error('Invalid meetup or game');

  var players = readRows_('Players');
  playerIds.forEach(function (pid) {
    if (!players.find(function (p) { return String(p.id) === String(pid) && toBool_(p.active); })) {
      throw new Error('Invalid player: ' + pid);
    }
  });

  var winnerSet = {};
  winnerIds.forEach(function (wid) { winnerSet[String(wid)] = true; });

  var resultId = newId_('r');
  var playedAt = new Date().toISOString();
  // Store comma-separated winner IDs for multi-winner games
  appendRow_('Results', {
    id: resultId,
    meetupId: meetupId,
    gameId: gameId,
    winnerId: winnerIds.join(','),
    notes: String(notes),
    playedAt: playedAt,
  });

  var resultPlayers = [];
  var winnerNames = [];
  playerIds.forEach(function (pid) {
    var isWinner = !!winnerSet[String(pid)];
    var xp = calcXp_(String(gameRow.difficulty), isWinner);
    appendRow_('ResultPlayers', {
      id: newId_('rp'),
      resultId: resultId,
      playerId: pid,
      isWinner: isWinner,
      xpEarned: xp,
    });
    resultPlayers.push({ playerId: pid, isWinner: isWinner, xpEarned: xp });

    var prow = players.find(function (p) { return String(p.id) === String(pid); });
    prow.lifetimeXp = num_(prow.lifetimeXp) + xp;
    prow.spendableXp = num_(prow.spendableXp) + xp;
    prow.gamesPlayed = num_(prow.gamesPlayed) + 1;
    if (isWinner) {
      prow.wins = num_(prow.wins) + 1;
      winnerNames.push(String(prow.name));
    }
    updateRow_('Players', prow.__row, {
      id: prow.id,
      name: prow.name,
      email: prow.email,
      avatarColor: prow.avatarColor,
      lifetimeXp: prow.lifetimeXp,
      spendableXp: prow.spendableXp,
      gamesPlayed: prow.gamesPlayed,
      wins: prow.wins,
      createdAt: prow.createdAt,
      active: prow.active,
    });

    awardTitlesAndAchievements_(prow);
  });

  gameRow.timesPlayed = num_(gameRow.timesPlayed) + 1;
  updateRow_('Games', gameRow.__row, {
    id: gameRow.id,
    name: gameRow.name,
    difficulty: gameRow.difficulty,
    minPlayers: gameRow.minPlayers,
    maxPlayers: gameRow.maxPlayers,
    timesPlayed: gameRow.timesPlayed,
    createdAt: gameRow.createdAt,
  });

  var winLabel = winnerNames.length <= 1
    ? (winnerNames[0] || 'Someone')
    : (winnerNames.length === 2
      ? winnerNames[0] + ' & ' + winnerNames[1]
      : winnerNames.slice(0, -1).join(', ') + ' & ' + winnerNames[winnerNames.length - 1]);
  logActivity_('result', winLabel + ' won ' + gameRow.name, winnerIds[0], { gameName: gameRow.name, winnerIds: winnerIds });

  return hydrateResult_(
    { id: resultId, meetupId: meetupId, gameId: gameId, winnerId: winnerIds.join(','), notes: notes, playedAt: playedAt },
  );
}

function awardTitlesAndAchievements_(playerRow) {
  var titles = loadTitleCatalog_();
  var existingTitles = readRows_('PlayerTitles').filter(function (t) {
    return String(t.playerId) === String(playerRow.id);
  });
  titles.forEach(function (t) {
    if (num_(playerRow.lifetimeXp) < t.xpThreshold) return;
    if (existingTitles.some(function (et) { return String(et.titleId) === t.id; })) return;
    appendRow_('PlayerTitles', {
      playerId: playerRow.id,
      titleId: t.id,
      earnedAt: new Date().toISOString().slice(0, 10),
    });
    logActivity_('title', playerRow.name + ' earned ' + t.name, playerRow.id);
  });

  var ach = loadAchievementCatalog_();
  var existingAch = readRows_('PlayerAchievements').filter(function (a) {
    return String(a.playerId) === String(playerRow.id);
  });
  var uniqueGames = favoritesForPlayer_(playerRow.id).length;

  ach.forEach(function (a) {
    if (existingAch.some(function (ea) { return String(ea.achievementId) === a.id; })) return;
    var earned = false;
    if (a.criteriaType === 'wins' && num_(playerRow.wins) >= a.criteriaValue) earned = true;
    if (a.criteriaType === 'games' && num_(playerRow.gamesPlayed) >= a.criteriaValue) earned = true;
    if (a.criteriaType === 'unique_games' && uniqueGames >= a.criteriaValue) earned = true;
    if (!earned) return;
    appendRow_('PlayerAchievements', {
      playerId: playerRow.id,
      achievementId: a.id,
      earnedAt: new Date().toISOString().slice(0, 10),
    });
    logActivity_('achievement', playerRow.name + ' unlocked ' + a.name, playerRow.id);
  });
}

function redeemXp_(payload) {
  var playerId = payload.playerId;
  var xpSpent = num_(payload.xpSpent);
  var notes = payload.notes || '';
  var seasonId = getClubSettings_().currentSeasonId;
  var meetupId = payload.meetupId || getVirtualMeetupId_(seasonId);

  if (!playerId) throw new Error('playerId required');
  if (xpSpent <= 0) throw new Error('XP amount must be positive');

  var player = readRows_('Players').find(function (p) { return String(p.id) === String(playerId); });
  var meetup = readRows_('Meetups').find(function (m) { return String(m.id) === String(meetupId); });
  if (!player || !meetup) throw new Error('Invalid player or meetup');
  if (num_(player.spendableXp) < xpSpent) throw new Error('Insufficient spendable XP');

  // Lifetime XP never decreases
  player.spendableXp = num_(player.spendableXp) - xpSpent;
  updateRow_('Players', player.__row, {
    id: player.id,
    name: player.name,
    email: player.email,
    avatarColor: player.avatarColor,
    lifetimeXp: player.lifetimeXp,
    spendableXp: player.spendableXp,
    gamesPlayed: player.gamesPlayed,
    wins: player.wins,
    createdAt: player.createdAt,
    active: player.active,
  });

  var rate = getClubSettings_().redemptionRate;
  var discount = Math.round(xpSpent * rate * 100) / 100;
  var redemption = {
    id: newId_('x'),
    playerId: playerId,
    meetupId: meetupId,
    xpSpent: xpSpent,
    discountAmount: discount,
    notes: String(notes),
    redeemedAt: new Date().toISOString(),
  };
  appendRow_('XPRedemptions', redemption);
  logActivity_('redemption', player.name + ' redeemed ' + xpSpent + ' XP', playerId);

  return {
    id: redemption.id,
    playerId: playerId,
    playerName: String(player.name),
    meetupId: meetupId,
    meetupDate: String(meetup.date).slice(0, 10),
    xpSpent: xpSpent,
    discountAmount: discount,
    notes: String(notes),
    redeemedAt: redemption.redeemedAt,
  };
}

function updateSettings_(partial) {
  if (partial.clubName !== undefined) setSetting_('clubName', String(partial.clubName));
  if (partial.redemptionRate !== undefined) setSetting_('redemptionRate', num_(partial.redemptionRate));
  if (partial.xpRates !== undefined) setSetting_('xpRates', partial.xpRates);
  if (partial.currentSeasonId !== undefined) setSetting_('currentSeasonId', String(partial.currentSeasonId));
  return getClubSettings_();
}

function addSeason_(name, startDate, endDate, makeActive) {
  name = String(name || '').trim();
  if (!name || !startDate || !endDate) throw new Error('name, startDate, and endDate required');

  if (makeActive) {
    readRows_('Seasons').forEach(function (s) {
      if (toBool_(s.active)) {
        updateRow_('Seasons', s.__row, {
          id: s.id,
          name: s.name,
          startDate: s.startDate,
          endDate: s.endDate,
          active: false,
        });
      }
    });
  }

  var season = {
    id: newId_('s'),
    name: name,
    startDate: String(startDate).slice(0, 10),
    endDate: String(endDate).slice(0, 10),
    active: !!makeActive,
  };
  appendRow_('Seasons', season);
  if (makeActive) setSetting_('currentSeasonId', season.id);
  logActivity_('season', 'Season started: ' + name);
  return {
    id: season.id,
    name: season.name,
    startDate: season.startDate,
    endDate: season.endDate,
    active: season.active,
  };
}
