import { useState } from 'react';
import { SignIn } from './auth/SignIn.jsx';
import { Board } from './board/Board.jsx';

export function App() {
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState('');

  function signOut(message = '') {
    setNotice(message);
    setSession(null);
  }

  if (session) {
    return <Board key={session.token} session={session} onSignOut={signOut} />;
  }

  return (
    <SignIn
      notice={notice}
      onDismissNotice={() => setNotice('')}
      onSignIn={setSession}
    />
  );
}
