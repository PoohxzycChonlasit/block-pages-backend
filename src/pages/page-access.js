const { assert } = require("../shared/http");
function createPageAccess({ get }) {
  const page = (id) => {
    const p = get("SELECT * FROM pages WHERE id=?", id);
    assert(p, 404, "Page not found");
    return p;
  };
  const can = (u, p, need = "read") => {
    if (!u) return false;
    if (u.role === "admin" || p.owner === u.id) return true;
    const s = get("SELECT role FROM shares WHERE page=? AND uid=?", p.id, u.id);
    return need === "read"
      ? Boolean(s)
      : need === "write"
        ? s?.role === "editor"
        : false;
  };
  const permit = (req, p, need) => {
    assert(can(req.u, p, need), 403, "Page permission denied");
    return p;
  };
  return { page, can, permit };
}
module.exports = { createPageAccess };
