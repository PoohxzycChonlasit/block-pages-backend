const { randomUUID } = require("node:crypto");
const { shape } = require("./block-validation");
function createBlockWriter({
  atom,
  page,
  permit,
  placement,
  nest,
  run,
  link,
  block,
  record,
  output,
}) {
  function add(req, type, data, file) {
    return atom(() => {
      const p = permit(req, page(req.params.id), "write"),
        id = randomUUID();
      const { parent, after } = placement(p.id, req.body ?? {});
      nest(p.id, parent);
      const parsed = shape(type, data, req.u);
      run(
        "INSERT INTO blocks(id,page,parent,prev,type,data) VALUES(?,?,?,?,?,?)",
        id,
        p.id,
        parent,
        after,
        type,
        JSON.stringify(parsed),
      );
      link(p.id, parent, after, id);
      if (file)
        run("INSERT INTO assets VALUES(?,?,?)", id, file.mime, file.bytes);
      const b = block(id);
      record(id, req.u, null, b);
      return output(b);
    });
  }
  return add;
}
module.exports = { createBlockWriter };
