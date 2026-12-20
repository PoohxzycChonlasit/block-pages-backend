const { hashPassword } = require("./passwords");
const { randomUUID } = require("node:crypto");
const { assert, str } = require("../shared/http");
const { readDemoAccounts } = require("../shared/config");
function createAccounts({ get, run }) {
  const users = (username, email, p, role = "user", active = 0) => {
    assert(
      str(username, 20, 4) &&
        str(email, 254, 3) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        str(p, 128, 8),
      400,
      "Invalid username, email or password",
    );
    email = email.trim().toLowerCase();
    assert(
      !get("SELECT 1 FROM users WHERE email=?", email),
      409,
      "Email exists",
    );
    const id = randomUUID();
    run(
      "INSERT INTO users VALUES(?,?,?,?,?,?)",
      id,
      username,
      email,
      hashPassword(p),
      role,
      active,
    );
    return { id, username, email, role, active };
  };
  const auth = (req, res, next) => {
    const token = req
      .get("authorization")
      ?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
    req.u = token
      ? get(
          "SELECT u.id,u.username,u.email,u.role FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=? AND s.expiry>? AND u.active=1",
          token,
          Date.now(),
        )
      : null;
    assert(req.u, 401, "Authentication required");
    next();
  };
  const admin = (req, res, n) => {
    assert(req.u.role === "admin", 403, "Admin only");
    n();
  };

  function seed(env = process.env) {
    return readDemoAccounts(env).map(({ username, email, password, role }) => {
      return (
        get(
          "SELECT id,username,email,role,active FROM users WHERE email=?",
          email,
        ) ?? users(username, email, password, role, 1)
      );
    });
  }
  return { users, auth, admin, seed };
}
module.exports = { createAccounts };
