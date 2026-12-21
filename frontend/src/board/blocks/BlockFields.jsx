import { ui } from '../../shared/ui.js';
import { IMAGE_TYPES } from './model.js';

function TextField({
  label,
  value,
  onChange,
  maxLength,
  required = false,
  multiline = false
}) {
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <label className={ui.label}>
      {label}
      <Tag
        className={ui.field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={maxLength}
        required={required}
        rows={multiline ? 4 : undefined}
      />
    </label>
  );
}

function ChecklistFields({ items, setItems }) {
  function change(index, fields) {
    setItems(
      items.map((item, n) => (index === n ? { ...item, ...fields } : item))
    );
  }

  return (
    <fieldset className="grid gap-2">
      <legend className="mb-2 font-medium">Checklist items</legend>
      {items.map((item, i) => (
        <div
          key={i}
          className="grid gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end"
        >
          <TextField
            label={'Item ' + (i + 1)}
            value={item.text}
            onChange={(text) => change(i, { text })}
            maxLength={1000}
            required
          />
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              checked={item.done}
              onChange={(event) => change(i, { done: event.target.checked })}
            />
            Done
          </label>
          <button
            type="button"
            className={ui.secondary}
            aria-label={'Remove item ' + (i + 1)}
            onClick={() => setItems(items.filter((_, n) => n !== i))}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        type="button"
        className={ui.secondary + ' justify-self-start'}
        disabled={items.length >= 50}
        onClick={() => setItems([...items, { text: '', done: false }])}
      >
        Add checklist item
      </button>
    </fieldset>
  );
}

export function BlockFields({
  type,
  data,
  setData,
  editing,
  onImage,
  imageName
}) {
  const set = (field, value) => setData({ ...data, [field]: value });
  const field = (
    label,
    key,
    maxLength,
    required = false,
    multiline = false
  ) => (
    <TextField
      label={label}
      value={data[key]}
      onChange={(value) => set(key, value)}
      maxLength={maxLength}
      required={required}
      multiline={multiline}
    />
  );

  switch (type) {
    case 'heading':
      return (
        <>
          {field('Heading text', 'text', 200, true)}
          <label className={ui.label}>
            Heading level
            <select
              className={ui.field}
              value={data.level}
              onChange={(event) => set('level', Number(event.target.value))}
            >
              {[1, 2, 3].map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </label>
        </>
      );
    case 'text':
      return field('Block text', 'text', 10000, true, true);
    case 'post':
      return (
        <>
          {field('Post title', 'title', 200, true)}
          {field('Post body', 'body', 10000, false, true)}
          {field('Tags (comma separated, up to 5)', 'tags', 505)}
        </>
      );
    case 'image':
      return (
        <>
          {!editing && (
            <div className="grid gap-2">
              <label className={ui.label}>
                Image file (JPEG, PNG or WebP; up to 5 MiB)
                <input
                  className={ui.field}
                  type="file"
                  accept={IMAGE_TYPES}
                  onChange={(event) => onImage(event.target.files[0] ?? null)}
                />
              </label>
              <label className={ui.label}>
                Or paste an image
                <textarea
                  className={ui.field + ' resize-none'}
                  rows={1}
                  placeholder="Click here and paste an image"
                  value=""
                  onChange={() => {}}
                  onPaste={(event) => {
                    event.preventDefault();
                    const image = Array.from(event.clipboardData.files).find(
                      (item) => item.type.startsWith('image/')
                    );
                    if (image) onImage(image);
                  }}
                />
              </label>
              {imageName && (
                <p className={ui.hint} role="status">
                  Selected image: {imageName}
                </p>
              )}
            </div>
          )}
          {field('Alternative text', 'alt', 500)}
          {field('Caption', 'caption', 1000)}
        </>
      );
    case 'checklist':
      return (
        <ChecklistFields
          items={data.items}
          setItems={(items) => set('items', items)}
        />
      );
    case 'toggle':
      return (
        <>
          {field('Section title', 'title', 200, true)}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={data.collapsed}
              onChange={(event) => set('collapsed', event.target.checked)}
            />{' '}
            Start collapsed
          </label>
        </>
      );
    default:
      return null;
  }
}
