/**
 * One-time spreadsheet bootstrap.
 * Open the bound Sheet → Apps Script → select setupSpreadsheet → Run.
 */

function setupSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  Object.keys(SHEETS).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    var headers = SHEETS[name];
    sh.clear();
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  });

  // Remove default Sheet1 if empty
  var def = ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1) {
    ss.deleteSheet(def);
  }

  // Seed titles
  var titles = [
    ['t1', 'Novice Roller', 'Earn your first 50 XP', 50, 'dice'],
    ['t2', 'Table Regular', 'Reach 200 lifetime XP', 200, 'users'],
    ['t3', 'Strategy Adept', 'Reach 500 lifetime XP', 500, 'brain'],
    ['t4', 'Board Baron', 'Reach 1000 lifetime XP', 1000, 'crown'],
    ['t5', 'Grand Meeple', 'Reach 2500 lifetime XP', 2500, 'trophy'],
  ];
  sheet_('Titles').getRange(2, 1, titles.length, 5).setValues(titles);

  var achievements = [
    ['a1', 'First Victory', 'Win your first game', 'wins', 1, 'medal'],
    ['a2', 'Hat Trick', 'Win 3 games', 'wins', 3, 'zap'],
    ['a3', 'Champion', 'Win 10 games', 'wins', 10, 'trophy'],
    ['a4', 'Social Butterfly', 'Play 10 games', 'games', 10, 'heart'],
    ['a5', 'Dedicated', 'Play 25 games', 'games', 25, 'flame'],
    ['a6', 'Variety Pack', 'Play 5 different games', 'unique_games', 5, 'layers'],
  ];
  sheet_('Achievements').getRange(2, 1, achievements.length, 6).setValues(achievements);

  var seasonId = 's1';
  sheet_('Seasons').appendRow([seasonId, 'Summer 2026', '2026-06-01', '2026-08-31', true]);

  setSetting_('clubName', "OnBoard'ed - Noida");
  setSetting_('xpRates', DEFAULT_XP_RATES);
  // 1 XP = 0.25 Rs (meetup discount currency)
  setSetting_('redemptionRate', 0.25);
  setSetting_('currentSeasonId', seasonId);

  // Create an internal "virtual meetup" for the active season.
  // The UI will no longer track meetups, but leaderboard + XP redemption still
  // need a meetupId internally to associate results/redemptions to the season.
  sheet_('Meetups').appendRow([
    newId_('m'),
    new Date().toISOString().slice(0, 10), // date
    'Virtual Meetup', // location
    'VIRTUAL', // notes
    seasonId,
    new Date().toISOString().slice(0, 10), // createdAt
  ]);

  // Seed a few games
  var games = [
    ['g1', 'Catan', 'medium', 3, 4, 0, '2026-03-01'],
    ['g2', 'Azul', 'easy', 2, 4, 0, '2026-03-01'],
    ['g3', 'Wingspan', 'hard', 1, 5, 0, '2026-03-01'],
    ['g4', 'Brass: Birmingham', 'expert', 2, 4, 0, '2026-04-01'],
    ['g5', 'Ticket to Ride', 'easy', 2, 5, 0, '2026-03-01'],
  ];
  sheet_('Games').getRange(2, 1, games.length, 7).setValues(games);

  SpreadsheetApp.getUi().alert(
    'Setup complete!\n\n' +
    '1. Project Settings → Script properties → add ADMIN_PASSWORD\n' +
    '2. Deploy → New deployment → Web app (Anyone)\n' +
    '3. Paste the URL into VITE_APPS_SCRIPT_URL',
  );
}
