import { useState } from 'react';
import { ui } from '../../shared/ui.js';
import { BlockFields } from './BlockFields.jsx';
import { Placement } from './Placement.jsx';
import {
  emptyData,
  formDataFor,
  IMAGE_LIMIT,
  IMAGE_TYPES,
  TYPES
} from './model.js';

export function BlockEditor({
  page,
  block,
  initialType = 'text',
  busy,
  onSave,
  onCancel
}) {
  const [type, setType] = useState(block?.type ?? initialType);
  const [data, setData] = useState(() => emptyData(type, block?.data));
  const [file, setFile] = useState(null);
  const [parent, setParent] = useState('');
  const [after, setAfter] = useState(page.blocks.at(-1)?.id ?? '');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const content = formDataFor(type, data);
      if (type === 'image' && !block) {
        if (!file) throw Error('Choose a file to upload.');
        if (!IMAGE_TYPES.split(',').includes(file.type))
          throw Error('Choose a JPEG, PNG or WebP image.');
        if (file.size > IMAGE_LIMIT) throw Error('Image file exceeds 5 MiB.');
        const form = new FormData();
        form.set('image', file);
        form.set('alt', content.alt);
        form.set('caption', content.caption);
        if (parent) form.set('parent', parent);
        if (after) form.set('after', after);
        await onSave(
          '/pages/' + encodeURIComponent(page.id) + '/images',
          'POST',
          form,
          'Image uploaded.'
        );
        return;
      }
      if (block) {
        await onSave(
          '/blocks/' + encodeURIComponent(block.id),
          'PATCH',
          { version: block.version, data: content },
          'Block updated.'
        );
      } else {
        await onSave(
          '/pages/' + encodeURIComponent(page.id) + '/blocks',
          'POST',
          {
            type,
            data: content,
            parent: parent || null,
            after: after || null
          },
          'Block added.'
        );
      }
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="grid min-w-0 gap-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 sm:p-4"
    >
      <fieldset disabled={busy} className="grid min-w-0 gap-3">
        <legend className="mb-2 font-semibold">
          {block ? 'Edit block' : 'New block'}
        </legend>
        {!block && (
          <label className={ui.label}>
            Block type
            <select
              className={ui.field}
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setData(emptyData(event.target.value));
                setFile(null);
                setError('');
              }}
            >
              {Object.entries(TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        <BlockFields
          type={type}
          data={data}
          setData={setData}
          editing={Boolean(block)}
          onImage={(image) => {
            setFile(image);
            setError('');
          }}
          imageName={file?.name}
        />
        {!block && (
          <Placement
            blocks={page.blocks}
            parent={parent}
            after={after}
            onChange={(nextParent, nextAfter) => {
              setParent(nextParent);
              setAfter(nextAfter);
            }}
          />
        )}
        {error && (
          <p className={ui.error} role="alert">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2 border-t border-emerald-100 pt-3">
          <button className={ui.primary} type="submit">
            {block
              ? 'Save block'
              : type === 'image'
                ? 'Upload image'
                : 'Add block'}
          </button>
          <button className={ui.secondary} type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  );
}
