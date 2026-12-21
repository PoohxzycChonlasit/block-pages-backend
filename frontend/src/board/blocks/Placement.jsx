import { ui } from '../../shared/ui.js';
import { childrenAt, flatten, labelFor } from './model.js';

export function Placement({
  blocks,
  parent,
  after,
  onChange,
  exclude = new Set(),
  allowedDepth = 3
}) {
  const sections = flatten(blocks).filter(
    ({ block, depth }) =>
      block.type === 'toggle' && depth < allowedDepth && !exclude.has(block.id)
  );
  const siblings = childrenAt(blocks, parent).filter(
    (block) => !exclude.has(block.id)
  );

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className={ui.label}>
        Place in
        <select
          className={ui.field}
          value={parent}
          onChange={(event) => onChange(event.target.value, '')}
        >
          <option value="">Top level of page</option>
          {sections.map(({ block, depth }) => (
            <option key={block.id} value={block.id}>
              {'. '.repeat(depth) + labelFor(block)}
            </option>
          ))}
        </select>
      </label>
      <label className={ui.label}>
        Position
        <select
          className={ui.field}
          value={after}
          onChange={(event) => onChange(parent, event.target.value)}
        >
          <option value="">First in this group</option>
          {siblings.map((block) => (
            <option key={block.id} value={block.id}>
              After {labelFor(block)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
