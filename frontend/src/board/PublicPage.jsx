import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
import { Blocks } from './Blocks.jsx';
export function PublicPage({ pageId }) {
  const [page, setPage] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    request('/published/' + encodeURIComponent(pageId), {
      signal: controller.signal
    })
      .then(setPage)
      .catch((failure) => {
        if (!controller.signal.aborted)
          setError(
            failure.status === 404
              ? 'This page is not published or no longer exists.'
              : failure.message
          );
      });
    return () => controller.abort();
  }, [pageId]);
  return (
    <main className="mx-auto grid max-w-4xl gap-4 px-4 py-8">
      <a className="w-fit text-emerald-800 underline" href="./">
        Open workspace
      </a>
      <article className={ui.panel + ' grid gap-4 break-words'}>
        <p className={ui.eyebrow}>Block Pages / Public read-only</p>
        {error && (
          <p className={ui.error} role="alert">
            {error}
          </p>
        )}
        {!page && !error && <p role="status">Loading published page...</p>}
        {page && (
          <>
            <h1 className={ui.title}>{page.title}</h1>
            {page.blocks.length ? (
              <Blocks blocks={page.blocks} />
            ) : (
              <p className={ui.hint}>This page has no blocks yet.</p>
            )}
          </>
        )}
      </article>
    </main>
  );
}
