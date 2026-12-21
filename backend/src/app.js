const { registerImageRoutes } = require('./images/image-routes');
const { createBlockWriter } = require('./blocks/block-create');
const express = require('express');
const { join } = require('node:path');
const { openDatabase } = require('./shared/database');
const { errorHandler } = require('./shared/http');
const { readConfig } = require('./shared/config');
const { createAccounts } = require('./auth/accounts');
const { createPageAccess } = require('./pages/page-access');
const { createBlockTree } = require('./blocks/block-tree');
const { registerAccountRoutes } = require('./auth/account-routes');
const { registerPageRoutes } = require('./pages/page-routes');
const { registerBlockRoutes } = require('./blocks/block-routes');
const { registerDocs } = require('./docs/docs-routes');

function create(dbFile) {
  const database = openDatabase(dbFile);
  const accounts = createAccounts(database);
  const access = createPageAccess(database);
  const blocks = createBlockTree(database);

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.get('/health', (_req, res) => res.json({ ok: true }));

  const dependencies = { app, ...database, ...accounts, ...access, ...blocks };
  registerAccountRoutes(dependencies);
  registerPageRoutes(dependencies);
  const addBlock = createBlockWriter(dependencies);
  registerBlockRoutes({ ...dependencies, addBlock });
  registerImageRoutes({ ...dependencies, addBlock });

  registerDocs(app);
  app.use('/board', express.static(join(__dirname, '../public/board')));
  app.use(errorHandler);

  return {
    app,
    db: database.db,
    seed: (env) => database.atom(() => accounts.seed(env))
  };
}

if (require.main === module) {
  const seeding = process.argv.includes('--seed');
  const { dbPath, host, port } = readConfig(process.env, { seeding });
  const { app, db, seed } = create(dbPath);

  if (seeding) {
    console.log(seed().map(({ email, role }) => ({ email, role })));
    db.close();
  } else {
    app.listen(port, host, () => console.log('Block Pages API listening'));
  }
}

module.exports = { create };
