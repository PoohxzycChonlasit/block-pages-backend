const { randomUUID } = require('node:crypto');
const { assert, str } = require('../shared/http');

const RESTORE_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function pageTitle(value) {
  assert(str(value, 200, 1) && value.trim(), 400, 'Invalid title');
  return value.trim();
}

function registerPageRoutes({
  app,
  auth,
  page,
  permit,
  can,
  tree,
  all,
  get,
  run
}) {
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
    res.json({
      ...p,
      blocks: tree(p.id),
      permissions: {
        canEdit: can(req.u, p, 'write'),
        canManage: can(req.u, p, 'owner')
      }
    });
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

  app.get('/pages/:id/shares', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'owner');
    res.json(
      all(
        'SELECT u.id, u.email, u.username, s.role FROM shares s JOIN users u ON u.id=s.uid WHERE s.page=? ORDER BY u.email',
        p.id
      )
    );
  });

  app.get('/pages/:id/deleted-blocks', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'write');
    const cutoff = Date.now() - RESTORE_WINDOW_MS;
    const rows = all(
      'SELECT id,type,data,deleted FROM blocks WHERE page=? AND batch=id AND deleted>=? ORDER BY deleted DESC,id',
      p.id,
      cutoff
    );
    res.json(
      rows.map(({ id, type, data, deleted }) => ({
        id,
        type,
        data: JSON.parse(data),
        deletedAt: new Date(deleted).toISOString(),
        restoreUntil: new Date(deleted + RESTORE_WINDOW_MS).toISOString()
      }))
    );
  });

  app.put('/pages/:id/shares/:uid', auth, (req, res) => {
    const p = permit(req, page(req.params.id), 'owner');
    const recipient = req.params.uid;
    const { role } = req.body ?? {};
    assert(['editor', 'viewer'].includes(role), 400, 'Invalid share role');
    const user =
      get('SELECT id FROM users WHERE id=? AND active=1', recipient) ??
      get(
        'SELECT id FROM users WHERE email=? AND active=1',
        recipient.trim().toLowerCase()
      );
    assert(user && user.id !== p.owner, 400, 'Invalid user');
    const uid = user.id;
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
