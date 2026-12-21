const { DatabaseSync } = require('node:sqlite');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

function openDatabase(fileName) {
  const db = new DatabaseSync(fileName);
  db.exec(readFileSync(join(__dirname, 'schema.sql'), 'utf8'));

  const get = (s, ...a) => db.prepare(s).get(...a),
    all = (s, ...a) => db.prepare(s).all(...a),
    run = (s, ...a) => db.prepare(s).run(...a);

  const atom = (f) => {
    db.exec('BEGIN IMMEDIATE');
    try {
      let x = f();
      db.exec('COMMIT');
      return x;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  };
  return { db, get, all, run, atom };
}

module.exports = { openDatabase };
