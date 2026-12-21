import { useCallback, useState } from 'react';
import { SignIn } from './auth/SignIn.jsx';
import { Register } from './auth/Register.jsx';
import { UserAdmin } from './auth/UserAdmin.jsx';
import { Board } from './board/Board.jsx';
import { PublicPage } from './board/PublicPage.jsx';

export function App() {
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState('');
  const [email, setEmail] = useState('');
  const [registering, setRegistering] = useState(false);
  const [managingUsers, setManagingUsers] = useState(false);
  const publishedPageId = new URLSearchParams(window.location.search)
    .get('published')
    ?.trim();

  const signOut = useCallback((message = '') => {
    setNotice(message);
    setSession(null);
    setManagingUsers(false);
  }, []);

  if (publishedPageId) {
    return <PublicPage pageId={publishedPageId} />;
  }

  if (session) {
    const isAdmin = session.role === 'admin';

    return (
      <>
        <div hidden={isAdmin && managingUsers}>
          <Board
            key={session.token}
            session={session}
            onSignOut={signOut}
            onManageUsers={isAdmin ? () => setManagingUsers(true) : undefined}
          />
        </div>
        {isAdmin && managingUsers && (
          <UserAdmin
            session={session}
            onBack={() => setManagingUsers(false)}
            onSignOut={signOut}
          />
        )}
      </>
    );
  }

  if (registering) {
    return (
      <Register
        onCancel={() => setRegistering(false)}
        onRegistered={(account) => {
          setEmail(account.email);
          setNotice(
            'Account created. Ask a Super Admin to activate it before signing in.'
          );
          setRegistering(false);
        }}
      />
    );
  }

  return (
    <SignIn
      notice={notice}
      initialEmail={email}
      onDismissNotice={() => setNotice('')}
      onSignIn={setSession}
      onRegister={() => {
        setNotice('');
        setRegistering(true);
      }}
    />
  );
}
