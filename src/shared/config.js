const { assert } = require('./http');

function value(env, key) {
  const v = env[key];
  assert(
    typeof v === 'string' && v.length > 0,
    400,
    'Missing environment variable: ' + key
  );
  return v;
}

function readConfig(env = process.env, { seeding = false } = {}) {
  const dbPath = value(env, 'DB_PATH');
  if (seeding) return { dbPath };

  const host = value(env, 'HOST'),
    port = Number(value(env, 'PORT'));
  assert(
    Number.isInteger(port) && port > 0 && port <= 65535,
    400,
    'PORT must be an integer from 1 to 65535'
  );
  return { dbPath, host, port };
}

function readDemoAccounts(env) {
  return ['ADMIN', 'EDITOR', 'VIEWER'].map((suffix, i) => ({
    username: value(env, 'DEMO_' + suffix + '_NAME'),
    email: value(env, 'DEMO_' + suffix + '_EMAIL')
      .trim()
      .toLowerCase(),
    password: value(env, 'DEMO_' + suffix + '_PASSWORD'),
    role: i === 0 ? 'admin' : 'user'
  }));
}

module.exports = { readConfig, readDemoAccounts };
