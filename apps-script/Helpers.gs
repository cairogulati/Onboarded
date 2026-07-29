/**
 * Sheet schema, IDs, and low-level helpers
 */

var SHEETS = {
  Players: [
    'id', 'name', 'email', 'avatarColor', 'lifetimeXp', 'spendableXp',
    'gamesPlayed', 'wins', 'createdAt', 'active',
  ],
  Games: ['id', 'name', 'difficulty', 'minPlayers', 'maxPlayers', 'timesPlayed', 'createdAt', 'description'],
  Meetups: ['id', 'date', 'location', 'notes', 'seasonId', 'createdAt'],
  Results: ['id', 'meetupId', 'gameId', 'winnerId', 'notes', 'playedAt'],
  ResultPlayers: ['id', 'resultId', 'playerId', 'isWinner', 'xpEarned'],
  XPRedemptions: ['id', 'playerId', 'meetupId', 'xpSpent', 'discountAmount', 'notes', 'redeemedAt'],
  Titles: ['id', 'name', 'description', 'xpThreshold', 'icon'],
  PlayerTitles: ['playerId', 'titleId', 'earnedAt'],
  Achievements: ['id', 'name', 'description', 'criteriaType', 'criteriaValue', 'icon'],
  PlayerAchievements: ['playerId', 'achievementId', 'earnedAt'],
  Seasons: ['id', 'name', 'startDate', 'endDate', 'active'],
  Settings: ['key', 'value'],
  ActivityLog: ['id', 'type', 'message', 'playerId', 'meta', 'createdAt'],
};

var AVATAR_COLORS = [
  '#132A4A', '#1C3D66', '#2F6FED', '#C9782A',
  '#0F766E', '#B45309', '#334155', '#7C3AED',
];

var DEFAULT_XP_RATES = {
  easy: { participation: 10, winBonus: 15 },
  medium: { participation: 15, winBonus: 25 },
  hard: { participation: 25, winBonus: 40 },
  expert: { participation: 40, winBonus: 60 },
};

function ss_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) throw new Error('Missing sheet: ' + name + '. Run setupSpreadsheet() first.');
  return sh;
}

function newId_(prefix) {
  return prefix + Utilities.getUuid().replace(/-/g, '').slice(0, 10);
}

function readRows_(sheetName) {
  var sh = sheet_(sheetName);
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0].map(String);
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var row = {};
    var empty = true;
    for (var c = 0; c < headers.length; c++) {
      var v = values[i][c];
      if (v !== '' && v !== null && v !== undefined) empty = false;
      row[headers[c]] = v;
    }
    if (!empty) {
      row.__row = i + 1;
      rows.push(row);
    }
  }
  return rows;
}

function appendRow_(sheetName, obj) {
  var headers = SHEETS[sheetName];
  var sh = sheet_(sheetName);
  var row = headers.map(function (h) {
    var v = obj[h];
    return v === undefined || v === null ? '' : v;
  });
  sh.appendRow(row);
}

function updateRow_(sheetName, rowNumber, obj) {
  var headers = SHEETS[sheetName];
  var sh = sheet_(sheetName);
  var row = headers.map(function (h) {
    var v = obj[h];
    return v === undefined || v === null ? '' : v;
  });
  sh.getRange(rowNumber, 1, 1, headers.length).setValues([row]);
}

function toBool_(v) {
  return v === true || v === 'TRUE' || v === 'true' || v === 1 || v === '1';
}

function num_(v) {
  var n = Number(v);
  return isNaN(n) ? 0 : n;
}

function getSetting_(key, fallback) {
  var rows = readRows_('Settings');
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].key === key) {
      try {
        return JSON.parse(rows[i].value);
      } catch (e) {
        return rows[i].value;
      }
    }
  }
  return fallback;
}

function setSetting_(key, value) {
  var rows = readRows_('Settings');
  var encoded = typeof value === 'string' ? value : JSON.stringify(value);
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].key === key) {
      updateRow_('Settings', rows[i].__row, { key: key, value: encoded });
      return;
    }
  }
  appendRow_('Settings', { key: key, value: encoded });
}

function logActivity_(type, message, playerId, meta) {
  appendRow_('ActivityLog', {
    id: newId_('act'),
    type: type,
    message: message,
    playerId: playerId || '',
    meta: meta ? JSON.stringify(meta) : '',
    createdAt: new Date().toISOString(),
  });
}
