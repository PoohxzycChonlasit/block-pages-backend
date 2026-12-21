export const TYPES = {
  heading: 'Heading',
  text: 'Text',
  post: 'Post',
  image: 'Image',
  checklist: 'Checklist',
  toggle: 'Toggle section'
};

export const IMAGE_LIMIT = 5 * 1024 * 1024;
export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp';

export function labelFor(block) {
  const d = block.data ?? {};
  const text = d.title || d.text || d.caption || d.alt || d.items?.[0]?.text;
  return TYPES[block.type] + (text ? ': ' + text.slice(0, 48) : '');
}

export function flatten(blocks, depth = 0) {
  return blocks.flatMap((block) => [
    { block, depth },
    ...flatten(block.children ?? [], depth + 1)
  ]);
}

export function childrenAt(blocks, parent) {
  return parent
    ? (flatten(blocks).find(({ block }) => block.id === parent)?.block
        .children ?? [])
    : blocks;
}

export function emptyData(type, data = {}) {
  switch (type) {
    case 'heading':
      return { text: '', level: 2, ...data };
    case 'text':
      return { text: '', ...data };
    case 'post':
      return {
        ...data,
        title: data.title ?? '',
        body: data.body ?? '',
        tags: (data.tags ?? []).join(', ')
      };
    case 'image':
      return { alt: '', caption: '', ...data };
    case 'checklist':
      return {
        items: data.items?.map((item) => ({ ...item })) ?? [
          { text: '', done: false }
        ]
      };
    case 'toggle':
      return { title: '', collapsed: false, ...data };
    default:
      return {};
  }
}

export function formDataFor(type, data) {
  if (type === 'post') {
    const tags = data.tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    if (!data.title.trim()) throw Error('Enter a post title.');
    if (tags.length > 5 || tags.some((tag) => tag.length > 100)) {
      throw Error('Use up to five tags, at most 100 characters each.');
    }
    return { title: data.title.trim(), body: data.body, tags };
  }
  if (type === 'image') return { alt: data.alt, caption: data.caption };
  if (type === 'checklist') {
    if (data.items.some((item) => !item.text.trim()))
      throw Error('Fill in every checklist item or remove the empty rows.');
    return data;
  }
  if (type === 'toggle') {
    if (!data.title.trim()) throw Error('Enter a section title.');
    return { ...data, title: data.title.trim() };
  }
  if (type === 'heading' || type === 'text') {
    if (!data.text.trim()) throw Error('Enter some text first.');
  }
  return data;
}
