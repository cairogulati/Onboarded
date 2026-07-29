/**
 * Board Game Club — Google Apps Script API
 *
 * Setup:
 * 1. Create a Google Sheet
 * 2. Extensions → Apps Script → paste all .gs files from this folder
 * 3. Run setupSpreadsheet() once (authorize when prompted)
 * 4. Set Script Properties: ADMIN_PASSWORD
 * 5. Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL into VITE_APPS_SCRIPT_URL
 */

function doGet(e) {
  return handleRequest(e.parameter || {}, false);
}

function doPost(e) {
  var payload = {};
  try {
    if (e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }
  } catch (err) {
    return json_({ ok: false, error: 'Invalid JSON body' });
  }
  // Merge query params as fallback
  if (e.parameter) {
    Object.keys(e.parameter).forEach(function (k) {
      if (payload[k] === undefined) payload[k] = e.parameter[k];
    });
  }
  return handleRequest(payload, true);
}

function handleRequest(params, isPost) {
  try {
    var action = params.action || 'dashboard';
    var data;

    // Public reads
    switch (action) {
      case 'dashboard':
        data = getDashboard_();
        break;
      case 'players':
        data = listPlayers_();
        break;
      case 'player':
        data = getPlayerDetail_(params.id);
        break;
      case 'games':
        data = listGames_();
        break;
      case 'meetups':
        data = listMeetups_();
        break;
      case 'meetup':
        data = getMeetupDetail_(params.id);
        break;
      case 'leaderboard':
        data = getLeaderboard_(params.seasonId);
        break;
      case 'rewards':
        data = getRewards_();
        break;
      case 'settings':
        data = getSettingsPublic_();
        break;
      case 'login':
        data = login_(params.password);
        break;

      // Admin writes
      case 'addPlayer':
        requireAdmin_(params.token);
        data = addPlayer_(params.name, params.email);
        break;
      case 'addGame':
        requireAdmin_(params.token);
        data = addGame_(params.name, params.difficulty, params.minPlayers, params.maxPlayers, params.description);
        break;
      case 'addMeetup':
        requireAdmin_(params.token);
        data = addMeetup_(params.date, params.location, params.notes, params.seasonId);
        break;
      case 'recordResult':
        requireAdmin_(params.token);
        data = recordResult_(params);
        break;
      case 'redeemXp':
        requireAdmin_(params.token);
        data = redeemXp_(params);
        break;
      case 'updateSettings':
        requireAdmin_(params.token);
        data = updateSettings_(params.settings || params);
        break;
      case 'addSeason':
        requireAdmin_(params.token);
        data = addSeason_(params.name, params.startDate, params.endDate, params.makeActive);
        break;
      default:
        return json_({ ok: false, error: 'Unknown action: ' + action });
    }

    return json_({ ok: true, data: data });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
