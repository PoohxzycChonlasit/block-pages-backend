const { randomUUID } = require('node:crypto');
const { assert, str } = require('../shared/http');

function pageTitle(value) {
  assert(str(value, 200, 1) && value.trim(), 400, 'Invalid title');
  return value.trim();
}

function registerPageRoutes({ app, auth, page, permit, tree, all, get, run }) {
  app.post('/pages', auth, (req, res) => {
    const id = randomUUID(),
      { title } = req.body ?? {};
    run(
      'INSERT INTO pages(id,title,owner) VALUES(?,?,?)',
      id,
      pageTitle(title),
      req.u.id
    );
    res.status(201).json(page(id));
  });

  app.get('/pages', auth, (req, res) => {
    const limit = Number(req.query.limit ?? 20),
      offset = Number(req.query.offset ?? 0);
    assert(
      Number.isSafeInteger(limit) &&
        limit >= 1 &&
        limit <= 100 &&
        Number.isSafeInteger(offset) &&
        offset >= 0,
      400,
      'Invalid pagination'
    );
    const result = all(
      'SELECT * FROM pages p WHERE ?=1 OR owner=? OR EXISTS (SELECT 1 FROM shares s WHERE s.page=p.id AND s.uid=?) ORDER BY id LIMIT ? OFFSET ?',
      +(req.u.role === 'admin'),
      req.u.id,
      req.u.id,
      limit,
      offset
    );
    res.json({ items: result, limit, offset });
  });

  app.get('/pages/:id', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'read');
    res.json({ ...p, blocks: tree(p.id) });
  });

  app.get('/published/:id', (req, res) => {
    const p = page(req.params.id);
    assert(p.published, 404, 'Not published');
    res.json({ id: p.id, title: p.title, blocks: tree(p.id) });
  });

  app.patch('/pages/:id', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'owner');
    const { title, published = !!p.published } = req.body ?? {};
    assert(typeof published === 'boolean', 400, 'Invalid page fields');
    run(
      'UPDATE pages SET title=?,published=? WHERE id=?',
      title === undefined ? p.title : pageTitle(title),
      +published,
      p.id
    );
    res.json(page(p.id));
  });

  app.delete('/pages/:id', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'owner');
    run('DELETE FROM pages WHERE id=?', p.id);
    res.sendStatus(204);
  });

  app.put('/pages/:id/shares/:uid', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'owner');
    const { uid } = req.params,
      { role } = req.body ?? {};
    assert(
      get('SELECT 1 FROM users WHERE id=? AND active=1', uid) &&
        uid !== p.owner,
      400,
      'Invalid user'
    );
    assert(['editor', 'viewer'].includes(role), 400, 'Invalid share role');
    run(
      'INSERT INTO shares VALUES(?,?,?) ON CONFLICT(page,uid) DO UPDATE SET role=excluded.role',
      p.id,
      uid,
      role
    );
    res.json({ uid, role });
  });

  app.delete('/pages/:id/shares/:uid', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'owner');
    run('DELETE FROM shares WHERE page=? AND uid=?', p.id, req.params.uid);
    res.sendStatus(204);
  });
}

module.exports = { registerPageRoutes };
