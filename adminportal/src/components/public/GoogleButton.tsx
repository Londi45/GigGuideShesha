import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useLoad, usePublicApi } from './api';
import { Notice } from './Notice';
import { PasswordField } from './PasswordField';
import { useSignIn } from './signIn';
import styles from './public.module.css';

const SCRIPT = 'https://accounts.google.com/gsi/client';

interface GoogleIdentity {
  initialize: (options: { client_id: string; callback: (answer: { credential: string }) => void }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
}

const googleIdentity = () => (window as { google?: { accounts: { id: GoogleIdentity } } }).google?.accounts.id;

let script: Promise<GoogleIdentity> | undefined;

/** Google's own code, which draws the button. It comes from Google and is only asked for on the sign-in pages. */
const loadGoogle = () => {
  script ??= new Promise<GoogleIdentity>((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = SCRIPT;
    tag.async = true;
    tag.onload = () => {
      const identity = googleIdentity();
      if (identity) resolve(identity);
      else reject(new Error('Google did not answer.'));
    };
    tag.onerror = () => {
      script = undefined;
      tag.remove();
      reject(new Error('Google did not answer.'));
    };
    document.head.append(tag);
  });
  return script;
};

/** "Continue with Google". Shows nothing while the backend has no Google client ID, see appsettings.json. */
export const GoogleButton = () => {
  const api = usePublicApi();
  const { withGoogle } = useSignIn();
  const place = useRef<HTMLDivElement>(null);
  const [credential, setCredential] = useState<string>();
  const [emailAddress, setEmailAddress] = useState<string>();
  const [unreachable, setUnreachable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  // Without an answer people can still use their password
  const load = useCallback(() => api.googleClientId().catch(() => undefined), [api]);
  const clientId = useLoad(load).data;

  const signIn = useCallback(async (from: string, password?: string) => {
    setBusy(true);
    setProblem(undefined);
    setCredential(from);
    try {
      setEmailAddress(await withGoogle(from, password));
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  }, [withGoogle]);

  useEffect(() => {
    if (!clientId || emailAddress) return;
    loadGoogle().then(
      (google) => {
        if (!place.current) return;
        google.initialize({ client_id: clientId, callback: (answer) => void signIn(answer.credential) });
        place.current.replaceChildren();
        google.renderButton(place.current, {
          theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', width: Math.min(place.current.clientWidth, 400),
        });
      },
      (error: Error) => {
        console.error('The Google button could not be loaded', error);
        setUnreachable(true);
      }
    );
  }, [clientId, emailAddress, signIn]);

  const connect = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (credential) void signIn(credential, String(new FormData(e.currentTarget).get('password')));
  };

  if (!clientId || unreachable) return null;

  if (emailAddress)
    return (
      <form className={styles.connect} onSubmit={connect}>
        <p><strong>You already have an account with {emailAddress}.</strong> Enter its password once, and from then on Google is enough.</p>
        <PasswordField label="Your Gig Guide password" name="password" autoComplete="current-password" autoFocus />
        {problem && <Notice>{problem}</Notice>}
        <button type="submit" className={styles.primary} disabled={busy}>Connect Google</button>
      </form>
    );

  return (
    <>
      <div className={styles.google} ref={place} aria-busy={busy} />
      {problem && <Notice>{problem}</Notice>}
      <p className={styles.or}><span>or with your email</span></p>
    </>
  );
};
