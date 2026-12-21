const { assert } = require('../shared/http');

function createPageAccess({ get }) {
  function page(id) {
    const record = get('SELECT * FROM pages WHERE id=?', id);
    assert(record, 404, 'Page not found');
    return record;
  }

  function can(user, pageRecord, permission = 'read') {
    if (!user) return false;
    if (user.role === 'admin' || pageRecord.owner === user.id) return true;

    const share = get(
      'SELECT role FROM shares WHERE page=? AND uid=?',
      pageRecord.id,
      user.id
    );

    if (permission === 'read') return Boolean(share);

    if (permission === 'write') return share?.role === 'editor';
    return false;
  }

  function permit(req, pageRecord, permission) {
    assert(can(req.u, pageRecord, permission), 403, 'Page permission denied');
    return pageRecord;
  }

  return { page, can, permit };
}

module.exports = { createPageAccess };
