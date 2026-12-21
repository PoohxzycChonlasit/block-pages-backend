const { assert, str } = require('../shared/http');

const shape = (t, d, u, old) => {
  assert(d && typeof d === 'object', 400, 'Invalid block data');

  switch (t) {
    case 'heading':
      assert(
        [1, 2, 3].includes(d.level) && str(d.text, 200),
        400,
        'Invalid heading'
      );
      return { level: d.level, text: d.text };

    case 'text':
      assert(str(d.text, 10000), 400, 'Invalid text');
      return { text: d.text };

    case 'post':
      assert(
        str(d.title, 200, 1) &&
          str(d.body ?? '', 10000) &&
          Array.isArray(d.tags ?? []) &&
          (d.tags ?? []).length <= 5 &&
          (d.tags ?? []).every((x) => str(x, 100, 1)),
        400,
        'Invalid post'
      );
      return {
        title: d.title,
        body: d.body ?? '',
        tags: d.tags ?? [],
        author: old?.author ?? u.username,
        createdAt: old?.createdAt ?? new Date().toISOString()
      };

    case 'image':
      assert(
        str(d.alt ?? '', 500) && str(d.caption ?? '', 1000),
        400,
        'Invalid caption or alt'
      );
      return { alt: d.alt ?? '', caption: d.caption ?? '' };

    case 'checklist':
      assert(
        Array.isArray(d.items) &&
          d.items.length <= 50 &&
          d.items.every(
            (x) => x && str(x.text, 1000) && typeof x.done === 'boolean'
          ),
        400,
        'Invalid checklist'
      );
      return { items: d.items.map(({ text, done }) => ({ text, done })) };

    case 'toggle':
      assert(
        str(d.title, 200, 1) && typeof d.collapsed === 'boolean',
        400,
        'Invalid toggle'
      );
      return { title: d.title, collapsed: d.collapsed };
    default:
      assert(false, 400, 'Unknown block type');
  }
};

module.exports = { shape };
