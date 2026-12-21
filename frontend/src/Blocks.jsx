import { useEffect, useState } from 'react';
import { request } from './api.js';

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
        <p className="hint">Image unavailable.</p>
      ) : source ? (
        <img src={source} alt={alt ?? ''} />
      ) : (
        <p className="hint">Loading image…</p>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Block({ block, token }) {
  const data = block.data ?? {};

  switch (block.type) {
    case 'heading': {
      const Heading = data.level === 3 ? 'h4' : data.level === 2 ? 'h3' : 'h2';
      return <Heading>{data.text}</Heading>;
    }
    case 'text':
      return <p className="preserve-lines">{data.text}</p>;
    case 'post':
      return (
        <article>
          <h2>{data.title}</h2>
          <p className="preserve-lines">{data.body}</p>
          {data.author && <p className="hint">By {data.author}</p>}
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
        <ul className="checklist">
          {(data.items ?? []).map((item, index) => (
            <li key={index}>
              <span className="hint">{item.done ? 'Done' : 'To do'}:</span>{' '}
              {item.text}
            </li>
          ))}
        </ul>
      );
    case 'toggle':
      return (
        <details open={!data.collapsed}>
          <summary>{data.title}</summary>
          <Blocks blocks={block.children ?? []} token={token} />
        </details>
      );
    default:
      return (
        <p className="hint">This block type is not supported by the demo.</p>
      );
  }
}

export function Blocks({ blocks, token }) {
  return (
    <div className="blocks">
      {blocks.map((block) => (
        <Block key={block.id} block={block} token={token} />
      ))}
    </div>
  );
}
