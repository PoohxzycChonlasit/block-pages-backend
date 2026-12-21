const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { once } = require('node:events');
const { create } = require('../src/app');

test('real HTTP: accounts, permissions, ordering, image persistence, conflict, history and recovery', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'block-pages-test-')),
    file = join(dir, 'app.sqlite');
  let instance, server, base;

  async function start() {
    instance = create(file);
    instance.seed({
      DEMO_ADMIN_NAME: 'Demo Admin',
      DEMO_ADMIN_EMAIL: 'admin@example.test',
      DEMO_ADMIN_PASSWORD: 'admin-test-only',
      DEMO_EDITOR_NAME: 'Demo Editor',
      DEMO_EDITOR_EMAIL: 'editor@example.test',
      DEMO_EDITOR_PASSWORD: 'editor-test-only',
      DEMO_VIEWER_NAME: 'Demo Viewer',
      DEMO_VIEWER_EMAIL: 'viewer@example.test',
      DEMO_VIEWER_PASSWORD: 'viewer-test-only'
    });
    server = instance.app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = 'http://127.0.0.1:' + server.address().port;
  }

  async function stop() {
    if (server) {
      await new Promise((a, b) => server.close((e) => (e ? b(e) : a())));
      server = null;
      instance.db.close();
    }
  }

  await start();
  t.after(async () => {
    await stop();
    rmSync(dir, { recursive: true, force: true });
  });

  async function call(p, method = 'GET', tok, body, expected = 200) {
    const form = body instanceof FormData;
    const r = await fetch(base + p, {
      method,
      headers: {
        ...(tok ? { authorization: 'Bearer ' + tok } : {}),
        ...(body && !form ? { 'content-type': 'application/json' } : {})
      },
      body: form ? body : body ? JSON.stringify(body) : undefined
    });
    const type = r.headers.get('content-type') ?? '';
    const d = type.includes('json')
      ? await r.json()
      : Buffer.from(await r.arrayBuffer());
    assert.equal(r.status, expected, p + ' ' + JSON.stringify(d));
    return d;
  }

  await t.test(
    'Swagger loads and documents bearer authentication',
    async () => {
      const home = await fetch(base + '/', { redirect: 'manual' });
      assert.equal(home.status, 302);
      assert.equal(home.headers.get('location'), '/docs/');

      const response = await fetch(base + '/docs/');
      assert.equal(response.status, 200);
      assert.match(await response.text(), /Swagger UI/i);

      const stylesheet = await fetch(base + '/docs/swagger-ui.css');
      assert.equal(stylesheet.status, 200);
      assert.match(stylesheet.headers.get('content-type'), /text\/css/);

      const bundle = await fetch(base + '/docs/swagger-ui-bundle.js');
      assert.equal(bundle.status, 200);
      assert.match(bundle.headers.get('content-type'), /javascript/);

      assert.equal((await fetch(base + '/docs/index.js')).status, 404);

      const definition = await call('/docs/openapi.json');
      assert.match(definition.openapi, /^3\./);
      assert.ok(definition.paths['/login'].post);
      assert.ok(definition.paths['/pages'].get);
      assert.ok(
        Object.values(definition.components.securitySchemes).some(
          (scheme) => scheme.scheme === 'bearer'
        )
      );
    }
  );

  await t.test('optional board loads without replacing Swagger', async () => {
    const board = await fetch(base + '/board/');
    assert.equal(board.status, 200);
    const html = await board.text();
    assert.match(html, /<title>Block Pages Board<\/title>/);
    const assets = [
      ...html.matchAll(/(?:src|href)="(\/board\/assets\/[^"\s]+)"/g)
    ];
    assert.equal(assets.length, 2);
    for (const [, url] of assets) {
      const response = await fetch(base + url);
      assert.equal(response.status, 200);
      assert.match(
        response.headers.get('content-type'),
        /javascript|text\/css/
      );
    }
  });

  const log = (email, password) =>
    call('/login', 'POST', null, { email, password });
  const a = await log('admin@example.test', 'admin-test-only'),
    e = await log('editor@example.test', 'editor-test-only'),
    v = await log('viewer@example.test', 'viewer-test-only');

  const pin = {
    username: 'Fresh User',
    email: 'fresh@example.test',
    password: 'freshpass-123'
  };

  const fresh = await call('/register', 'POST', null, pin, 201);
  await call('/register', 'POST', null, pin, 409);
  await call('/login', 'POST', null, pin, 401);
  await call('/users/' + fresh.id, 'PATCH', a.token, { active: true });
  await log(pin.email, pin.password);

  await t.test('page titles reject blanks and trim valid input', async () => {
    await call('/pages', 'POST', e.token, { title: '   ' }, 400);
    await call(
      '/pages',
      'POST',
      e.token,
      { title: ' ' + 'x'.repeat(200) },
      400
    );
    const created = await call(
      '/pages',
      'POST',
      e.token,
      { title: '  Test title  ' },
      201
    );
    assert.equal(created.title, 'Test title');
    const path = '/pages/' + created.id;
    await call(path, 'PATCH', e.token, { title: '   ' }, 400);
    assert.equal((await call(path, 'GET', e.token)).title, 'Test title');
    const updated = await call(path, 'PATCH', e.token, {
      title: '  Updated title  '
    });
    assert.equal(updated.title, 'Updated title');
    const published = await call(path, 'PATCH', e.token, { published: true });
    assert.equal(published.title, 'Updated title');
  });

  const p = await call(
    '/pages',
    'POST',
    e.token,
    { title: 'Private test page' },
    201
  );
  const p2 = await call(
    '/pages',
    'POST',
    e.token,
    { title: 'Second test page' },
    201
  );
  await call('/pages/' + p.id, 'GET', v.token, null, 403);
  await call('/pages/' + p.id + '/shares/' + v.id, 'PUT', e.token, {
    role: 'viewer'
  });
  await call('/pages/' + p.id, 'GET', v.token);

  const add = (type, data, pos = {}, tok = e.token, status = 201) =>
    call(
      '/pages/' + p.id + '/blocks',
      'POST',
      tok,
      { type, data, ...pos },
      status
    );
  await add('heading', { level: 4, text: 'bad' }, {}, e.token, 400);
  await add('text', { text: 'cannot edit' }, {}, v.token, 403);

  const tog = await add('toggle', { title: 'Topic', collapsed: false });
  const h = await add(
    'heading',
    { level: 1, text: 'nested' },
    { parent: tog.id }
  );
  const x = await add('text', { text: 'visible needle' }, { after: tog.id });
  await add('post', { title: 'Post', body: 'content', tags: ['tag'] });
  await add('checklist', { items: [{ text: 'a', done: false }] });
  assert.equal((await call('/search?q=needle', 'GET', v.token)).length, 1);

  await call('/blocks/' + x.id, 'PATCH', e.token, {
    version: 1,
    data: { text: 'changed needle' }
  });
  await call(
    '/blocks/' + x.id,
    'PATCH',
    e.token,
    { version: 1, data: { text: 'obsolete' } },
    409
  );
  await call(
    '/blocks/' + tog.id + '/move',
    'POST',
    e.token,
    { version: 1, parent: tog.id },
    400
  );

  let moved = await call('/blocks/' + tog.id + '/move', 'POST', e.token, {
    version: 1,
    page: p2.id
  });
  assert.deepEqual(
    (await call('/pages/' + p2.id, 'GET', e.token)).blocks[0].children.map(
      (q) => q.id
    ),
    [h.id]
  );
  await call(
    '/blocks/' + tog.id,
    'DELETE',
    e.token,
    { version: moved.version },
    204
  );
  assert.equal(
    (await call('/pages/' + p2.id, 'GET', e.token)).blocks.length,
    0
  );
  await call('/blocks/' + tog.id + '/restore', 'POST', e.token);
  assert.equal(
    (await call('/pages/' + p2.id, 'GET', e.token)).blocks[0].children[0].id,
    h.id
  );
  assert.ok(
    (await call('/blocks/' + tog.id + '/history', 'GET', e.token)).length >= 4
  );

  await t.test(
    'restore preserves order when earlier siblings were deleted',
    async () => {
      const page = await call(
        '/pages',
        'POST',
        e.token,
        { title: 'Restore order test' },
        201
      );
      const pageUrl = '/pages/' + page.id;
      const addText = (text, after = null) =>
        call(
          pageUrl + '/blocks',
          'POST',
          e.token,
          { type: 'text', data: { text }, after },
          201
        );
      const remove = (block) =>
        call(
          '/blocks/' + block.id,
          'DELETE',
          e.token,
          { version: block.version },
          204
        );
      const restore = (block) =>
        call('/blocks/' + block.id + '/restore', 'POST', e.token);
      const order = async () =>
        (await call(pageUrl, 'GET', e.token)).blocks.map(
          (block) => block.data.text
        );

      const first = await addText('A');
      const second = await addText('B', first.id);
      const third = await addText('C', second.id);
      const fourth = await addText('D', third.id);
      await addText('E', fourth.id);

      await remove(fourth);
      await restore(fourth);
      assert.deepEqual(await order(), ['A', 'B', 'C', 'D', 'E']);

      const current = (await call(pageUrl, 'GET', e.token)).blocks[3];
      await remove(current);
      await remove(third);
      await remove(second);
      await restore(current);
      assert.deepEqual(await order(), ['A', 'D', 'E']);
    }
  );

  await t.test(
    'restore rejects a subtree if the parent moved too deep',
    async () => {
      const page = await call(
        '/pages',
        'POST',
        e.token,
        { title: 'Restore depth test' },
        201
      );
      const pageUrl = '/pages/' + page.id;
      const addToggle = (title, parent = null) =>
        call(
          pageUrl + '/blocks',
          'POST',
          e.token,
          { type: 'toggle', data: { title, collapsed: false }, parent },
          201
        );
      const originalParent = await addToggle('Original parent');
      const removed = await addToggle('Removed subtree', originalParent.id);
      await addToggle('Child inside removed subtree', removed.id);
      const outer = await addToggle('Outer');
      const inner = await addToggle('Inner', outer.id);

      await call(
        '/blocks/' + removed.id,
        'DELETE',
        e.token,
        { version: removed.version },
        204
      );
      const moved = await call(
        '/blocks/' + originalParent.id + '/move',
        'POST',
        e.token,
        {
          version: originalParent.version,
          parent: inner.id
        }
      );
      const restoreUrl = '/blocks/' + removed.id + '/restore';
      await call(restoreUrl, 'POST', e.token, null, 400);
      const current = await call(pageUrl, 'GET', e.token);
      assert.deepEqual(current.blocks[0].children[0].children[0].children, []);

      await call('/blocks/' + originalParent.id + '/move', 'POST', e.token, {
        version: moved.version,
        parent: null
      });
      await call(restoreUrl, 'POST', e.token);
      const restored = await call(pageUrl, 'GET', e.token);
      assert.equal(restored.blocks[0].children[0].id, removed.id);
      assert.equal(restored.blocks[0].children[0].children.length, 1);
    }
  );

  await t.test(
    'restore anchors survive moves to another page or toggle',
    async (sub) => {
      const createPage = async (title) =>
        (await call('/pages', 'POST', e.token, { title }, 201)).id;
      const destination = await createPage('Restore anchor moves');
      const remove = (row) =>
        call(
          '/blocks/' + row.id,
          'DELETE',
          e.token,
          { version: row.version },
          204
        );
      const move = (row, pos) =>
        call('/blocks/' + row.id + '/move', 'POST', e.token, {
          version: row.version,
          ...pos
        });

      for (const scenario of [
        'previous moved',
        'next removed',
        'both edges lost',
        'within toggle'
      ]) {
        await sub.test(scenario, async () => {
          const id = await createPage(scenario);
          const path = '/pages/' + id;
          const add = (text, after, parent) =>
            call(
              path + '/blocks',
              'POST',
              e.token,
              { type: 'text', data: { text }, after, parent },
              201
            );
          const toggle =
            scenario === 'within toggle'
              ? await call(
                  path + '/blocks',
                  'POST',
                  e.token,
                  {
                    type: 'toggle',
                    data: { title: 'Group', collapsed: false }
                  },
                  201
                )
              : null;
          const parent = toggle?.id ?? null;
          const a = await add('A', null, parent);
          const b = await add('B', a.id, parent);
          const c = await add('C', b.id, parent);
          const d = await add('D', c.id, parent);
          await add('E', d.id, parent);

          await remove(c);
          await move(
            b,
            scenario === 'within toggle'
              ? { parent: null }
              : { page: destination }
          );
          if (scenario === 'next removed' || scenario === 'both edges lost')
            await remove(d);
          if (scenario === 'both edges lost')
            await move(a, { page: destination });
          if (scenario === 'previous moved') {
            await stop();
            await start();
          }
          await call('/blocks/' + c.id + '/restore', 'POST', e.token);
          const result = await call(path, 'GET', e.token);
          const siblings = toggle
            ? result.blocks.find((row) => row.id === toggle.id).children
            : result.blocks;
          const expected =
            scenario === 'both edges lost'
              ? ['C', 'E']
              : scenario === 'next removed'
                ? ['A', 'C', 'E']
                : ['A', 'C', 'D', 'E'];
          assert.deepEqual(
            siblings.map((row) => row.data.text),
            expected
          );
        });
      }
    }
  );

  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+Xf1sAAAAASUVORK5CYII=',
    'base64'
  );
  const f = new FormData();
  f.set('image', new Blob([png], { type: 'image/png' }), 'sample.png');
  f.set('alt', 'test');
  const img = await call('/pages/' + p.id + '/images', 'POST', e.token, f, 201);
  const uri = img.data.url;
  assert.deepEqual(await call(uri, 'GET', v.token), png);
  await call(uri, 'GET', null, null, 401);

  await stop();

  await start();
  assert.deepEqual(await call(uri, 'GET', v.token), png);
  await call('/pages/' + p.id, 'PATCH', e.token, { published: true });
  await call('/published/' + p.id);
  assert.deepEqual(await call(uri), png);
  await call('/pages/' + p.id, 'PATCH', e.token, { published: false });
  await call('/published/' + p.id, 'GET', null, null, 404);
  await call(uri, 'GET', null, null, 401);

  // Logging out invalidates only the token used for that request.
  const secondEditorSession = await log(
    'editor@example.test',
    'editor-test-only'
  );

  await call('/logout', 'POST', null, null, 401);
  await call('/logout', 'POST', e.token, null, 204);
  await call('/pages', 'GET', e.token, null, 401);
  await call('/pages', 'GET', secondEditorSession.token);
});
