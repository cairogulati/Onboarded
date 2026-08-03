/**
 * Admin authentication via Script Properties + session tokens
 *
 * Set ADMIN_PASSWORD in Project Settings → Script properties
 */

function getAdminPassword_() {
  var pw = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!pw) throw new Error('ADMIN_PASSWORD is not configured in Script Properties');
  return pw;
}

function login_(password) {
  if (!password || password !== getAdminPassword_()) {
    throw new Error('Invalid admin password');
  }
  var token = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(
      'bgc|' + new Date().toISOString().slice(0, 10) + '|' + password,
      getAdminPassword_(),
    ),
  );
  // Store valid tokens for the day
  var key = 'TOKEN_' + token.slice(0, 24);
  PropertiesService.getScriptProperties().setProperty(key, new Date().toISOString());
  return {
    token: token,
    clubName: getSetting_('clubName', "OnBoard'ed - Noida"),
  };
}

function requireAdmin_(token) {
  if (!token) throw new Error('Admin authentication required');
  var key = 'TOKEN_' + String(token).slice(0, 24);
  var stored = PropertiesService.getScriptProperties().getProperty(key);
  if (!stored) {
    // Also accept recomputed daily token (survives property cleanup)
    try {
      var expected = Utilities.base64EncodeWebSafe(
        Utilities.computeHmacSha256Signature(
          'bgc|' + new Date().toISOString().slice(0, 10) + '|' + getAdminPassword_(),
          getAdminPassword_(),
        ),
      );
      if (token === expected) return;
    } catch (e) { /* ignore */ }
    throw new Error('Invalid or expired admin session');
  }
}
