const { registerImageRoutes } = require("./src/images/image-routes");
const { createBlockWriter } = require("./src/blocks/block-create");
const express = require("express");
const { openDatabase } = require("./src/shared/database");
const { errorHandler } = require("./src/shared/http");
const { readConfig } = require("./src/shared/config");
const { createAccounts } = require("./src/auth/accounts");
const { createPageAccess } = require("./src/pages/page-access");
const { createBlockTree } = require("./src/blocks/block-tree");
const { registerAccountRoutes } = require("./src/auth/account-routes");
const { registerPageRoutes } = require("./src/pages/page-routes");
const { registerBlockRoutes } = require("./src/blocks/block-routes");

function create(dbFile) {
  const database = openDatabase(dbFile);
  const accounts = createAccounts(database);
  const access = createPageAccess(database);
  const blocks = createBlockTree(database);
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "256kb" }));
  app.get("/health", (_req, res) => res.json({ ok: true }));
  const dependencies = { app, ...database, ...accounts, ...access, ...blocks };
  registerAccountRoutes(dependencies);
  registerPageRoutes(dependencies);
  const addBlock = createBlockWriter(dependencies);
  registerBlockRoutes({ ...dependencies, addBlock });
  registerImageRoutes({ ...dependencies, addBlock });
  app.use(errorHandler);
  return {
    app,
    db: database.db,
    seed: (env) => database.atom(() => accounts.seed(env)),
  };
}

if (require.main === module) {
  const seeding = process.argv.includes("--seed");
  const { dbPath, host, port } = readConfig(process.env, { seeding });
  const { app, db, seed } = create(dbPath);
  if (seeding) {
    console.log(seed().map(({ email, role }) => ({ email, role })));
    db.close();
  } else {
    app.listen(port, host, () => console.log("Block Pages API listening"));
  }
}
module.exports = { create };
