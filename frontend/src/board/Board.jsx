import { useCallback, useEffect, useState } from 'react';
import { request } from '../shared/api.js';
import { ui } from '../shared/ui.js';
import { PageSidebar } from './PageSidebar.jsx';
import { PageContent } from './PageContent.jsx';
import { BoardSearch } from './BoardSearch.jsx';
import { PAGE_TITLE_LIMIT } from './limits.js';

const PAGE_SIZE = 20;
const pagePath = (id) => '/pages/' + encodeURIComponent(id);

function listPages(token, offset = 0, signal) {
  return request('/pages?limit=' + PAGE_SIZE + '&offset=' + offset, {
    token,
    signal
  });
}

export function Board({ session, onSignOut, onManageUsers }) {
  const { token } = session;
  const [pagesOpen, setPagesOpen] = useState(false);
  const [pages, setPages] = useState([]);
  const [focusRequest, setFocusRequest] = useState(0);
  const [selectedPage, setSelectedPage] = useState(null);
  const [pageOffset, setPageOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [listFailed, setListFailed] = useState(false);
  const [listAttempt, setListAttempt] = useState(0);
  const onAuthExpired = useCallback(
    () => onSignOut('Your session expired. Sign in again.'),
    [onSignOut]
  );

  function replacePageList(items) {
    setPages(items);
    setPageOffset(items.length);
    setHasMore(items.length === PAGE_SIZE);
  }

  useEffect(() => {
    const controller = new AbortController();
    listPages(token, 0, controller.signal)
      .then(({ items }) => replacePageList(items))
      .catch((failure) => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) onAuthExpired();
        else {
          setListFailed(true);
          setPagesOpen(true);
          setError(failure.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [token, listAttempt, onAuthExpired]);

  async function run(action) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await action();
    } catch (failure) {
      if (failure.status === 401) onAuthExpired();
      else setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function reloadPage(id = selectedPage?.id) {
    if (!id) return;
    const page = await request(pagePath(id), { token });
    setSelectedPage(page);
    return page;
  }

  function openPage(id) {
    return run(async () => {
      await reloadPage(id);
      setFocusRequest((request) => request + 1);
      setPagesOpen(false);
    });
  }

  function loadMore() {
    run(async () => {
      const { items } = await listPages(token, pageOffset);
      setPages((existing) => [
        ...existing,
        ...items.filter((item) => !existing.some((page) => page.id === item.id))
      ]);
      setPageOffset((offset) => offset + items.length);
      setHasMore(items.length === PAGE_SIZE);
    });
  }

  function createPage(event) {
    event.preventDefault();
    if (!title.trim() || title.length > PAGE_TITLE_LIMIT) return;
    run(async () => {
      const page = await request('/pages', {
        token,
        method: 'POST',
        body: { title: title.trim() }
      });
      setTitle('');
      // Make the new page visible without resetting the current scroll position.
      setPages((existing) => [...existing, page]);
      await reloadPage(page.id);
      setPagesOpen(false);
      const { items } = await listPages(token);
      replacePageList(items);
      setNotice('Page created. Add a block to get started.');
    });
  }

  function savePage(body, message) {
    run(async () => {
      const updated = await request(pagePath(selectedPage.id), {
        token,
        method: 'PATCH',
        body
      });
      setPages((existing) =>
        existing.map((page) => (page.id === updated.id ? updated : page))
      );
      await reloadPage(updated.id);
      setNotice(message);
    });
  }

  function deletePage() {
    run(async () => {
      const id = selectedPage.id;
      await request(pagePath(id), { token, method: 'DELETE' });
      setSelectedPage(null);
      setPages((rows) => rows.filter((row) => row.id !== id));
      const { items } = await listPages(token);
      replacePageList(items);
      setNotice('Page deleted.');
    });
  }

  const visiblePages =
    selectedPage && !pages.some((page) => page.id === selectedPage.id)
      ? [...pages, selectedPage]
      : pages;

  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 border-b border-emerald-200 px-4 py-3 sm:px-6">
        <div>
          <p className={ui.eyebrow}>Workspace</p>
          <p className="text-lg font-semibold">Block Pages</p>
        </div>
        <details className="group relative">
          <summary className={ui.secondary + ' list-none cursor-pointer'}>
            Account{' '}
            <span
              aria-hidden="true"
              className="ml-1 group-open:rotate-180 inline-block"
            >
              ⌄
            </span>
          </summary>
          <nav
            aria-label="Account actions"
            className="absolute right-0 z-20 mt-1 grid min-w-40 gap-2 rounded-xl border border-emerald-200 bg-white p-2 shadow-sm"
          >
            {onManageUsers && (
              <button
                className={ui.secondary}
                type="button"
                onClick={onManageUsers}
              >
                Manage users
              </button>
            )}
            <button
              className={ui.secondary}
              disabled={busy}
              type="button"
              onClick={() =>
                run(async () => {
                  await request('/logout', { token, method: 'POST' });
                  onSignOut();
                })
              }
            >
              Sign out
            </button>
          </nav>
        </details>
      </header>
      <main className="mx-auto grid w-full max-w-6xl items-start gap-4 px-4 py-4 sm:px-6 md:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="flex items-start gap-2 md:col-span-2">
          <button
            type="button"
            aria-expanded={pagesOpen}
            aria-controls="workspace-pages"
            className={ui.secondary + ' shrink-0 md:hidden'}
            onClick={() => setPagesOpen((open) => !open)}
          >
            Pages
          </button>
          <div className="min-w-0 flex-1">
            <BoardSearch
              token={token}
              pages={visiblePages}
              disabled={busy}
              onOpen={openPage}
              onAuthExpired={onAuthExpired}
            />
          </div>
        </div>
        <div
          id="workspace-pages"
          className={pagesOpen ? 'min-w-0' : 'hidden md:block'}
        >
          <PageSidebar
            pages={visiblePages}
            selectedPageId={selectedPage?.id}
            hasMore={hasMore}
            title={title}
            busy={busy}
            listFailed={listFailed}
            onRetry={() => {
              setBusy(true);
              setError('');
              setListFailed(false);
              setListAttempt((attempt) => attempt + 1);
            }}
            onTitleChange={setTitle}
            onCreatePage={createPage}
            onOpenPage={openPage}
            onLoadMore={loadMore}
          />
        </div>
        <PageContent
          key={selectedPage?.id ?? 'empty'}
          focusRequest={focusRequest}
          page={selectedPage}
          pages={visiblePages}
          token={token}
          busy={busy}
          error={error}
          notice={notice}
          listFailed={listFailed}
          onStartPage={() => {
            setPagesOpen(true);
            requestAnimationFrame(() =>
              document.getElementById('new-page-title')?.focus()
            );
          }}
          onSave={savePage}
          onDelete={deletePage}
          onReload={reloadPage}
          onAuthExpired={onAuthExpired}
        />
      </main>
    </>
  );
}
