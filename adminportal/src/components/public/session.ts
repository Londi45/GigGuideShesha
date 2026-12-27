import { useEffect, useState } from 'react';

// Shesha keeps its sign-in here. The customer pages use the same place and format, so one sign-in works everywhere.
const STORED_AS = 'xDFcxiooPQxazdndDsdRSerWQPlincytLDCarcxVxv';
const CHANGED = 'gg-session';

export interface Session {
  accessToken: string;
  expireInSeconds: number;
  expireOn: string;
}

const announce = () => window.dispatchEvent(new Event(CHANGED));

export const readToken = () => {
  try {
    const { accessToken, expireOn } = JSON.parse(atob(localStorage.getItem(STORED_AS) ?? '')) as Session;
    return new Date(expireOn) > new Date() ? accessToken : undefined;
  } catch {
    return undefined;
  }
};

export const saveSession = ({ accessToken, expireInSeconds, expireOn }: Session) => {
  localStorage.setItem(STORED_AS, btoa(JSON.stringify({ accessToken, expireInSeconds, expireOn, nonce: crypto.randomUUID() })));
  announce();
};

export const clearSession = () => {
  localStorage.removeItem(STORED_AS);
  announce();
};

/** The token of whoever is signed in. "checking" only during the first moment of a page. */
export const useToken = () => {
  const [state, setState] = useState<{ checking: boolean; token?: string }>({ checking: true });

  useEffect(() => {
    const read = () => setState({ checking: false, token: readToken() });
    read();
    window.addEventListener(CHANGED, read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener(CHANGED, read);
      window.removeEventListener('storage', read);
    };
  }, []);

  return state;
};
