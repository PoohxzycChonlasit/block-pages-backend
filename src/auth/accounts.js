const { randomBytes, randomUUID } = require('node:crypto');
const { hashPassword, verifyPassword } = require('./passwords');
const { assert, str } = require('../shared/http');
const { readDemoAccounts } = require('../shared/config');

const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;

function createAccounts({ get, run }) {
  function createUser(username, email, password, role = 'user', active = 0) {
    assert(
      str(username, 20, 4) &&
        str(email, 254, 3) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        str(password, 128, 8),
      400,
      'Invalid username, email or password'
    );

    const normalizedEmail = email.trim().toLowerCase();
    assert(
      !get('SELECT 1 FROM users WHERE email=?', normalizedEmail),
      409,
      'Email exists'
    );

    const id = randomUUID();
    run(
      'INSERT INTO users VALUES(?,?,?,?,?,?)',
      id,
      username,
      normalizedEmail,
      hashPassword(password),
      role,
      active
    );

    return { id, username, email: normalizedEmail, role, active };
  }

  function login(email, password) {
    assert(
      str(email, 254) && str(password, 128, 8),
      400,
      'Invalid credentials'
    );

    const user = get(
      'SELECT * FROM users WHERE email=?',
      email.trim().toLowerCase()
    );
    assert(
      user && user.active && verifyPassword(password, user.hash),
      401,
      'Invalid credentials or inactive account'
    );

    const token = randomBytes(32).toString('hex');
    run(
      'INSERT INTO sessions VALUES(?,?,?)',
      token,
      user.id,
      Date.now() + SESSION_DURATION_MS
    );
    return { token, id: user.id, role: user.role };
  }

  function logout(sessionToken) {
    run('DELETE FROM sessions WHERE token=?', sessionToken);
  }

  function auth(req, _res, next) {
    const token = req
      .get('authorization')
      ?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];

    req.u = token
      ? get(
          'SELECT u.id,u.username,u.email,u.role FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=? AND s.expiry>? AND u.active=1',
          token,
          Date.now()
        )
      : null;

    assert(req.u, 401, 'Authentication required');
    req.sessionToken = token;
    next();
  }

  function admin(req, _res, next) {
    assert(req.u.role === 'admin', 403, 'Admin only');
    next();
  }

  function seed(env = process.env) {
    return readDemoAccounts(env).map(({ username, email, password, role }) => {
      return (
        get(
          'SELECT id,username,email,role,active FROM users WHERE email=?',
          email
        ) ?? createUser(username, email, password, role, 1)
      );
    });
  }

  return { createUser, login, logout, auth, admin, seed };
}

module.exports = { createAccounts };
