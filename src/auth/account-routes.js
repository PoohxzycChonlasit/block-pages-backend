const { randomBytes } = require("node:crypto");
const { assert, str } = require("../shared/http");
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;
const { verifyPassword } = require("./passwords");
function registerAccountRoutes({
  app,
  auth,
  admin,
  users,
  get,
  run,
  all,
  atom,
}) {
  app.post("/register", (req, res) => {
    const { username, email, password } = req.body ?? {};
    res.status(201).json(users(username, email, password));
  });
  app.post("/login", (req, res) => {
    const { email, password } = req.body ?? {};
    assert(
      str(email, 254) && str(password, 128, 8),
      400,
      "Invalid credentials",
    );
    const u = get(
      "SELECT * FROM users WHERE email=?",
      email.trim().toLowerCase(),
    );
    assert(
      u && u.active && verifyPassword(password, u.hash),
      401,
      "Invalid credentials or inactive account",
    );
    const token = randomBytes(32).toString("hex");
    run(
      "INSERT INTO sessions VALUES(?,?,?)",
      token,
      u.id,
      Date.now() + SESSION_DURATION_MS,
    );
    res.json({ token, id: u.id, role: u.role });
  });
  app.get("/users", auth, admin, (_req, res) =>
    res.json(all("SELECT id,username,email,role,active FROM users")),
  );
  app.patch("/users/:id", auth, admin, (req, res) => {
    const u = get("SELECT * FROM users WHERE id=?", req.params.id);
    assert(u, 404, "User not found");
    const {
      username = u.username,
      email = u.email,
      active = !!u.active,
    } = req.body ?? {};
    assert(
      str(username, 20, 4) &&
        str(email, 254, 3) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        typeof active === "boolean",
      400,
      "Invalid account fields",
    );
    assert(u.role !== "admin" || active, 400, "Administrator must stay active");
    const mail = email.toLowerCase();
    assert(
      !get("SELECT 1 FROM users WHERE email=? AND id<>?", mail, u.id),
      409,
      "Email exists",
    );
    atom(() => {
      run(
        "UPDATE users SET username=?,email=?,active=? WHERE id=?",
        username,
        mail,
        +active,
        u.id,
      );
      if (!active) run("DELETE FROM sessions WHERE uid=?", u.id);
    });
    res.json({ id: u.id, username, email: mail, active });
  });
  app.delete("/users/:id", auth, admin, (req, res) => {
    const u = get("SELECT * FROM users WHERE id=?", req.params.id);
    assert(u, 404, "User not found");
    assert(u.role !== "admin", 400, "Cannot delete administrator");
    atom(() => {
      run("DELETE FROM pages WHERE owner=?", u.id);
      run("DELETE FROM users WHERE id=?", u.id);
    });
    res.sendStatus(204);
  });
}
module.exports = { registerAccountRoutes };
