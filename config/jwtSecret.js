const crypto = require('crypto');

/**
 * Secret used to sign admin logins.
 *
 * Set JWT_SECRET in the environment. If it is missing we derive a value from the
 * (already secret) database connection string instead of using a constant that
 * anyone who can read this code would know.
 */
let warned = false;
module.exports = function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.MONGODB_URI) {
    if (!warned) {
      warned = true;
      console.warn('[auth] JWT_SECRET is not set. Using a key derived from MONGODB_URI.');
    }
    return crypto.createHmac('sha256', process.env.MONGODB_URI).update('ishan-admin-jwt').digest('hex');
  }
  throw new Error('JWT_SECRET is not configured');
};
