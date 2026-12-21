const { assert } = require('../shared/http');
const MAX_NESTING_DEPTH = 3;

function createBlockTree({ get, all, run }) {
  const block = (id) => {
    const b = get('SELECT * FROM blocks WHERE id=?', id);
    assert(b, 404, 'Block not found');
    return b;
  };

  const output = (b) => ({
    id: b.id,
    page: b.page,
    parent: b.parent,
    type: b.type,
    data: {
      ...JSON.parse(b.data),
      ...(b.type === 'image'
        ? { url: '/pages/' + b.page + '/images/' + b.id }
        : {})
    },
    version: b.version
  });

  const record = (id, u, b, a) =>
    run(
      'INSERT INTO history(bid,uid,at,before,after) VALUES(?,?,?,?,?)',
      id,
      u.id,
      new Date().toISOString(),
      b ? JSON.stringify(output(b)) : null,
      a ? JSON.stringify(output(a)) : null
    );

  const ordered = (p, parent) => {
    const rows = all(
      'SELECT * FROM blocks WHERE page=? AND parent IS ? AND deleted IS NULL',
      p,
      parent
    );
    const byPrev = new Map(rows.map((b) => [b.prev, b]));
    let z = byPrev.get(null),
      out = [];
    while (z && out.length < rows.length) {
      out.push(z);
      z = byPrev.get(z.id);
    }
    assert(out.length === rows.length, 500, 'Invalid ordering');
    return out;
  };

  const tree = (p, parent = null) =>
    ordered(p, parent).map((b) => ({ ...output(b), children: tree(p, b.id) }));

  const descend = (b) =>
    all(
      'WITH RECURSIVE sub(id) AS (SELECT ? UNION ALL SELECT b.id FROM blocks b JOIN sub ON b.parent=sub.id WHERE b.deleted IS NULL) SELECT * FROM blocks WHERE id IN (SELECT id FROM sub)',
      b.id
    );

  const placement = (p, { parent = null, after = null }, skip) => {
    if (parent) {
      assert(typeof parent === 'string', 400, 'Invalid parent');
      const x = block(parent);
      assert(
        x.page === p && !x.deleted && x.type === 'toggle',
        400,
        'Parent must be a live toggle'
      );
    }
    if (after) {
      assert(typeof after === 'string', 400, 'Invalid position');
      const x = block(after);
      assert(
        x.page === p && !x.deleted && x.parent === parent && x.id !== skip,
        400,
        'Anchor must be a live sibling'
      );
    }
    return { parent, after };
  };

  const nest = (p, parent, sub = []) => {
    let n = 0;
    for (let a = parent; a; a = block(a).parent) {
      assert(
        !sub.some((x) => x.id === a),
        400,
        'Cannot move inside own subtree'
      );
      n++;
    }
    assert(n <= MAX_NESTING_DEPTH, 400, 'Max nesting 3');
    if (sub.length) {
      const levels = new Map([[sub[0].id, 0]]);
      for (let i = 0; i < sub.length; i++)
        for (const x of sub)
          if (levels.has(x.parent)) levels.set(x.id, levels.get(x.parent) + 1);
      assert(
        n + Math.max(...levels.values()) <= MAX_NESTING_DEPTH,
        400,
        'Max nesting 3'
      );
    }
  };

  const follow = (p, par, prev, skip) =>
    get(
      'SELECT id FROM blocks WHERE page=? AND parent IS ? AND prev IS ? AND deleted IS NULL AND id<>?',
      p,
      par,
      prev,
      skip ?? ''
    );

  const link = (p, par, prev, id) => {
    const tail = follow(p, par, prev, id);
    if (tail) run('UPDATE blocks SET prev=? WHERE id=?', id, tail.id);
  };

  const unlink = (b) => {
    const tail = follow(b.page, b.parent, b.id);
    if (tail) run('UPDATE blocks SET prev=? WHERE id=?', b.prev, tail.id);
  };
  return {
    block,
    output,
    record,
    tree,
    descend,
    placement,
    nest,
    link,
    unlink
  };
}

module.exports = { createBlockTree };
