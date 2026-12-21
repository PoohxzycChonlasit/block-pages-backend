const { assert, str } = require('../shared/http');

function registerAccountRoutes({
  app,
  auth,
  admin,
  createUser,
  login,
  logout,
  get,
  run,
  all,
  atom
}) {
  app.post('/register', (req, res) => {
    const { username, email, password } = req.body ?? {};
    res.status(201).json(createUser(username, email, password));
  });

  app.post('/login', (req, res) => {
    const { email, password } = req.body ?? {};

    const session = login(email, password);
    res.json(session);
  });

  app.post('/logout', auth, (req, res) => {
    logout(req.sessionToken);
    res.sendStatus(204);
  });

  app.get('/users', auth, admin, (_req, res) =>
    res.json(all('SELECT id,username,email,role,active FROM users'))
  );

  app.patch('/users/:id', auth, admin, (req, res) => {
    const user = get('SELECT * FROM users WHERE id=?', req.params.id);

    assert(user, 404, 'User not found');
    const {
      username = user.username,
      email = user.email,
      active = !!user.active
    } = req.body ?? {};
    assert(
      str(username, 20, 4) &&
        str(email, 254, 3) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        typeof active === 'boolean',
      400,
      'Invalid account fields'
    );
    assert(
      user.role !== 'admin' || active,
      400,
      'Administrator must stay active'
    );

    const normalizedEmail = email.toLowerCase();
    assert(
      !get(
        'SELECT 1 FROM users WHERE email=? AND id<>?',
        normalizedEmail,
        user.id
      ),
      409,
      'Email exists'
    );

    atom(() => {
      run(
        'UPDATE users SET username=?,email=?,active=? WHERE id=?',
        username,
        normalizedEmail,
        +active,
        user.id
      );
      if (!active) run('DELETE FROM sessions WHERE uid=?', user.id);
    });

    res.json({ id: user.id, username, email: normalizedEmail, active });
  });

  app.delete('/users/:id', auth, admin, (req, res) => {
    const user = get('SELECT * FROM users WHERE id=?', req.params.id);

    assert(user, 404, 'User not found');
    assert(user.role !== 'admin', 400, 'Cannot delete administrator');

    atom(() => {
      run('DELETE FROM pages WHERE owner=?', user.id);
      run('DELETE FROM users WHERE id=?', user.id);
    });
    res.sendStatus(204);
  });
}

module.exports = { registerAccountRoutes };
