const { assert, str } = require('../shared/http');
const { shape } = require('./block-validation');
const RESTORE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
const version = (req, b) => {
  assert(Number.isInteger(req.body?.version), 400, 'Version required');
  assert(req.body.version === b.version, 409, 'Block changed; reload');
};

function registerBlockRoutes({
  app,
  addBlock,
  auth,
  page,
  permit,
  block,
  output,
  ordered,
  record,
  placement,
  nest,
  link,
  unlink,
  descend,
  run,
  all,
  get,
  atom,
  can
}) {
  function findRestoreAnchor(block) {
    const snapshot = get(
      'SELECT sibling_ids FROM block_restore_order WHERE block_id=?',
      block.id
    );

    if (snapshot) {
      const original = JSON.parse(snapshot.sibling_ids);
      const index = original.indexOf(block.id);
      const live = new Map(
        ordered(block.page, block.parent).map((sibling) => [
          sibling.id,
          sibling
        ])
      );

      // Stay after the closest surviving original predecessor, or before the
      // closest original successor if none of the predecessors are still here.
      const before = original
        .slice(0, index)
        .reverse()
        .find((id) => live.has(id));
      if (before) return before;

      const next = original.slice(index + 1).find((id) => live.has(id));
      return live.get(next)?.prev ?? null;
    }

    // Older deleted blocks have no saved sibling order.
    // Deleted siblings retain their previous sibling, even after unlinking.
    const visited = new Set([block.id]);
    let id = block.prev;

    while (id && !visited.has(id)) {
      const sibling = get('SELECT * FROM blocks WHERE id=?', id);
      if (
        !sibling ||
        sibling.page !== block.page ||
        sibling.parent !== block.parent
      )
        break;
      if (!sibling.deleted) return sibling.id;

      visited.add(id);
      id = sibling.prev;
    }

    return null;
  }

  app.post('/pages/:id/blocks', auth, (req, res) => {
    const { type, data } = req.body ?? {};
    assert(type !== 'image', 400, 'Use the image upload endpoint');
    res.status(201).json(addBlock(req, type, data));
  });

  app.patch('/blocks/:id', auth, (req, res) =>
    res.json(
      atom(() => {
        const b = block(req.params.id);
        permit(req, page(b.page), 'write');
        assert(!b.deleted, 404, 'Deleted block');
        version(req, b);
        const d = shape(b.type, req.body.data, req.u, JSON.parse(b.data));
        run(
          'UPDATE blocks SET data=?,version=version+1 WHERE id=?',
          JSON.stringify(d),
          b.id
        );
        const x = block(b.id);
        record(b.id, req.u, b, x);
        return output(x);
      })
    )
  );

  app.post('/blocks/:id/move', auth, (req, res) =>
    res.json(
      atom(() => {
        const b = block(req.params.id);
        permit(req, page(b.page), 'write');
        assert(!b.deleted, 404, 'Deleted block');
        version(req, b);
        const target = req.body.page ?? b.page;
        permit(req, page(target), 'write');
        const sub = [b, ...descend(b).filter((x) => x.id !== b.id)];
        const { parent, after } = placement(target, req.body, b.id);
        nest(target, parent, sub);
        unlink(b);
        for (const x of sub)
          run(
            'UPDATE blocks SET page=?,version=version+1 WHERE id=?',
            target,
            x.id
          );
        run(
          'UPDATE blocks SET parent=?,prev=? WHERE id=?',
          parent,
          after,
          b.id
        );
        link(target, parent, after, b.id);
        for (const x of sub) record(x.id, req.u, x, block(x.id));
        return output(block(b.id));
      })
    )
  );

  app.delete('/blocks/:id', auth, (req, res) => {
    atom(() => {
      const b = block(req.params.id);
      permit(req, page(b.page), 'write');
      assert(!b.deleted, 404, 'Deleted block');
      version(req, b);
      const siblingIds = ordered(b.page, b.parent).map((sibling) => sibling.id);
      run(
        'INSERT INTO block_restore_order(block_id,sibling_ids) VALUES(?,?)',
        b.id,
        JSON.stringify(siblingIds)
      );
      unlink(b);

      const now = Date.now();
      for (const x of descend(b)) {
        run(
          'UPDATE blocks SET deleted=?,batch=?,version=version+1 WHERE id=?',
          now,
          b.id,
          x.id
        );
        record(x.id, req.u, x, null);
      }
    });
    res.sendStatus(204);
  });

  app.post('/blocks/:id/restore', auth, (req, res) =>
    res.json(
      atom(() => {
        const b = block(req.params.id);
        permit(req, page(b.page), 'write');
        assert(
          b.deleted &&
            b.batch === b.id &&
            Date.now() - b.deleted <= RESTORE_WINDOW_MS,
          409,
          'Restore unavailable'
        );
        if (b.parent) {
          const p = block(b.parent);
          assert(
            !p.deleted && p.page === b.page,
            409,
            'Original parent unavailable'
          );
        }
        const after = findRestoreAnchor(b);
        const rows = all('SELECT * FROM blocks WHERE batch=?', b.id);
        assert(
          rows.every((x) => x.page === b.page),
          409,
          'Original subtree unavailable'
        );
        nest(b.page, b.parent, [b, ...rows.filter((row) => row.id !== b.id)]);
        link(b.page, b.parent, after, b.id);
        run('UPDATE blocks SET prev=? WHERE id=?', after, b.id);
        for (const x of rows) {
          run(
            'UPDATE blocks SET deleted=NULL,batch=NULL,version=version+1 WHERE id=?',
            x.id
          );
          record(x.id, req.u, null, block(x.id));
        }
        run('DELETE FROM block_restore_order WHERE block_id=?', b.id);
        return output(block(b.id));
      })
    )
  );

  app.get('/blocks/:id/history', auth, (req, res) => {
    const b = block(req.params.id);
    const p = page(b.page);
    permit(req, p, 'write');
    res.json(
      all(
        'SELECT uid,at,before,after FROM history WHERE bid=? ORDER BY n',
        b.id
      )
        .map((x) => ({
          ...x,
          before: x.before && JSON.parse(x.before),
          after: x.after && JSON.parse(x.after)
        }))
        .filter((x) =>
          [x.before?.page, x.after?.page].filter(Boolean).every(
            (id) =>
              id === p.id ||
              (() => {
                const old = get('SELECT * FROM pages WHERE id=?', id);
                return old && can(req.u, old, 'read');
              })()
          )
        )
    );
  });

  app.get('/search', auth, (req, res) => {
    const s = req.query.q;
    assert(str(s, 100, 1), 400, 'Invalid search term');
    const rows = all(
      `SELECT b.* FROM blocks b JOIN pages p ON p.id=b.page WHERE b.deleted IS NULL AND (?=1 OR p.owner=? OR EXISTS(SELECT 1 FROM shares s WHERE s.page=b.page AND s.uid=?)) AND EXISTS(SELECT 1 FROM json_tree(b.data) j WHERE j.type='text' AND instr(lower(j.atom),lower(?))>0) LIMIT 100`,
      +(req.u.role === 'admin'),
      req.u.id,
      req.u.id,
      s
    );
    res.json(rows.map(output));
  });
}

module.exports = { registerBlockRoutes };
