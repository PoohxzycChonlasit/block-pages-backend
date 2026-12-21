import { useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
import { PageSidebar } from './PageSidebar.jsx';
import { PageContent } from './PageContent.jsx';
import { PAGE_TITLE_LIMIT, TEXT_BLOCK_LIMIT } from './limits.js';

const PAGE_SIZE = 20;
const pagePath = (id) => '/pages/' + encodeURIComponent(id);

function listPages(token, offset = 0, signal) {
  return request('/pages?limit=' + PAGE_SIZE + '&offset=' + offset, {
    token,
    signal
  });
}

export function Board({ session, onSignOut }) {
  const { token } = session;
  const [pages, setPages] = useState([]);
  const [selectedPage, setSelectedPage] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [listFailed, setListFailed] = useState(false);
  const [listAttempt, setListAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    listPages(token, 0, controller.signal)
      .then(({ items }) => {
        setPages(items);
        setHasMore(items.length === PAGE_SIZE);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.status === 401)
          onSignOut('Your session expired. Sign in again.');
        else {
          setListFailed(true);
          setError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });

    return () => controller.abort();
  }, [token, onSignOut, listAttempt]);

  async function run(action) {
    setBusy(true);
    setError('');
    setNotice('');

    try {
      await action();
    } catch (error) {
      if (error.status === 401)
        onSignOut('Your session expired. Sign in again.');
      else setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function openPage(id) {
    run(async () => {
      const page = await request(pagePath(id), { token });
      setSelectedPage(page);
      setText('');
    });
  }

  function loadMore() {
    run(async () => {
      const { items } = await listPages(token, pages.length);
      setPages([...pages, ...items]);
      setHasMore(items.length === PAGE_SIZE);
    });
  }

  function createPage(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || title.length > PAGE_TITLE_LIMIT) return;

    run(async () => {
      const page = await request('/pages', {
        token,
        method: 'POST',
        body: { title: cleanTitle }
      });
      const { items } = await listPages(token);
      setPages(items);
      setHasMore(items.length === PAGE_SIZE);
      setSelectedPage({ ...page, blocks: [] });
      setTitle('');
      setText('');
      setNotice('Page created. You can add your first block.');
    });
  }

  function addText(event) {
    event.preventDefault();
    const cleanText = text.trim();
    if (!selectedPage || !cleanText || text.length > TEXT_BLOCK_LIMIT) return;

    run(async () => {
      const path = pagePath(selectedPage.id);
      const lastBlock = selectedPage.blocks.at(-1);
      const body = { type: 'text', data: { text: cleanText } };
      if (lastBlock) body.after = lastBlock.id;

      await request(path + '/blocks', { token, method: 'POST', body });
      setText('');
      setSelectedPage(await request(path, { token }));
      setNotice('Text block added.');
    });
  }

  function signOut() {
    run(async () => {
      await request('/logout', { token, method: 'POST' });
      onSignOut();
    });
  }

  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <div>
          <p className={ui.eyebrow}>Workspace</p>
          <p className="text-lg font-semibold">Block Pages</p>
        </div>
        <button className={ui.secondary} onClick={signOut} disabled={busy}>
          Sign out
        </button>
      </header>

      <main className="mx-auto grid w-full max-w-6xl items-start gap-4 px-4 pb-6 md:grid-cols-[16rem_minmax(0,1fr)]">
        <PageSidebar
          pages={pages}
          selectedPageId={selectedPage?.id}
          hasMore={hasMore}
          listFailed={listFailed}
          onRetry={() => {
            setBusy(true);
            setError('');
            setListFailed(false);
            setListAttempt((attempt) => attempt + 1);
          }}
          title={title}
          busy={busy}
          onTitleChange={setTitle}
          onCreatePage={createPage}
          onOpenPage={openPage}
          onLoadMore={loadMore}
        />
        <PageContent
          selectedPage={selectedPage}
          session={session}
          text={text}
          busy={busy}
          error={error}
          notice={notice}
          listFailed={listFailed}
          onTextChange={setText}
          onAddText={addText}
        />
      </main>
    </>
  );
}
