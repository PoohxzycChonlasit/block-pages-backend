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

function PostBlock({ data }) {
  const created =
    typeof data.createdAt === 'string' ? new Date(data.createdAt) : null;
  const dateLabel =
    created && Number.isFinite(created.getTime())
      ? new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(created)
      : null;
  const tags = Array.isArray(data.tags)
    ? data.tags.filter((tag) => typeof tag === 'string' && tag.trim())
    : [];

  return (
    <article className="min-w-0 space-y-2 [overflow-wrap:anywhere]">
      <h2 className="text-lg font-semibold">{data.title}</h2>
      {(data.author || dateLabel) && (
        <p className={ui.hint + ' flex flex-wrap gap-x-3 gap-y-1'}>
          {data.author && <span>By {data.author}</span>}
          {dateLabel && (
            <span>
              Created <time dateTime={data.createdAt}>{dateLabel}</time>
            </span>
          )}
        </p>
      )}
      <p className="whitespace-pre-wrap">{data.body}</p>
      {tags.length > 0 && (
        <ul aria-label="Post tags" className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <li
              key={index}
              className="max-w-full rounded-md bg-slate-100 px-2 py-1 text-sm text-slate-700"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </article>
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
      return <PostBlock data={data} />;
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
          className="min-w-0 rounded-lg bg-emerald-50/50 p-2.5 sm:p-3"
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
    <div className="grid min-w-0 gap-2 py-1">
      {blocks.map((block) => (
        <div
          key={block.id}
          className={
            renderActions
              ? 'grid min-w-0 items-start gap-1 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-3'
              : 'min-w-0'
          }
        >
          <div className="min-w-0 wrap-anywhere">
            <Block block={block} token={token} renderActions={renderActions} />
          </div>
          {renderActions?.(block)}
        </div>
      ))}
    </div>
  );
}
