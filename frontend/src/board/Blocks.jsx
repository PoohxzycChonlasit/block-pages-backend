import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';

function BlockImage({ pageId, blockId, alt, caption, token }) {
  const [source, setSource] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl;
    const path =
      '/pages/' +
      encodeURIComponent(pageId) +
      '/images/' +
      encodeURIComponent(blockId);

    request(path, { token, signal: controller.signal, asImage: true })
      .then((image) => {
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(image);
        setSource(objectUrl);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [pageId, blockId, token]);

  return (
    <figure>
      {failed ? (
        <p className={ui.hint}>Image unavailable.</p>
      ) : source ? (
        <img
          className="h-auto max-h-[26rem] max-w-full rounded-lg object-contain"
          src={source}
          alt={alt ?? ''}
        />
      ) : (
        <p className={ui.hint}>Loading image…</p>
      )}
      {caption && <figcaption className={ui.hint}>{caption}</figcaption>}
    </figure>
  );
}

function Block({ block, token, renderActions }) {
  const data = block.data ?? {};

  switch (block.type) {
    case 'heading': {
      const Heading = data.level === 3 ? 'h4' : data.level === 2 ? 'h3' : 'h2';
      return <Heading className="text-lg font-semibold">{data.text}</Heading>;
    }
    case 'text':
      return <p className="whitespace-pre-wrap">{data.text}</p>;
    case 'post':
      return (
        <article>
          <h2 className="text-lg font-semibold">{data.title}</h2>
          <p className="whitespace-pre-wrap">{data.body}</p>
          {data.author && <p className={ui.hint}>By {data.author}</p>}
        </article>
      );
    case 'image':
      return (
        <BlockImage
          pageId={block.page}
          blockId={block.id}
          alt={data.alt}
          caption={data.caption}
          token={token}
        />
      );
    case 'checklist':
      return (
        <ul className="ml-5 list-disc">
          {(data.items ?? []).map((item, index) => (
            <li key={index}>
              <span className={ui.hint}>{item.done ? 'Done' : 'To do'}:</span>{' '}
              {item.text}
            </li>
          ))}
        </ul>
      );
    case 'toggle':
      return (
        <details
          className="rounded-lg border border-emerald-200 p-3"
          open={!data.collapsed}
        >
          <summary className={ui.focus + ' cursor-pointer font-medium'}>
            {data.title}
          </summary>
          <Blocks
            blocks={block.children ?? []}
            token={token}
            renderActions={renderActions}
          />
        </details>
      );
    default:
      return (
        <p className={ui.hint}>This block type is not supported by the demo.</p>
      );
  }
}

export function Blocks({ blocks, token, renderActions }) {
  return (
    <div className="grid gap-3 py-2">
      {blocks.map((block) => (
        <div
          key={block.id}
          className={
            renderActions ? 'rounded-lg border border-slate-200 p-3' : undefined
          }
        >
          <Block block={block} token={token} renderActions={renderActions} />
          {renderActions?.(block)}
        </div>
      ))}
    </div>
  );
}
