import React, { FormEvent, useState } from 'react';
import { useBackstageApi } from '@/components/backstage/api';
import backstage from '@/components/backstage/backstage.module.css';
import { ConfirmButton, Field, Problem } from '@/components/backstage/fields';
import styles from './admin.module.css';

export interface Account {
  userId: number;
  name: string;
  emailAddress: string;
  mobileNumber?: string;
  role: string;
  isActive: boolean;
  isMe: boolean;
  lastSignIn?: string;
}

const day = (value: string) => new Intl.DateTimeFormat('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));

interface PersonLineProps { account: Account; isOpen: boolean; onOpen: () => void; onChanged: () => Promise<void> }

/** Tap somebody to help them back in, or to keep them out. */
export const PersonLine = ({ account, isOpen, onOpen, onChanged }: PersonLineProps) => {
  const api = useBackstageApi();
  const { userId, name, emailAddress, mobileNumber, role, isActive, isMe, lastSignIn } = account;
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [done, setDone] = useState<string>();

  const run = async (action: string, values: object, message: string) => {
    setBusy(true);
    setProblem(undefined);
    setDone(undefined);
    try {
      await api.call(`People/${action}`, {}, { userId, ...values });
      setDone(message);
      setPassword('');
      await onChanged();
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const givePassword = (e: FormEvent) => {
    e.preventDefault();
    void run('SetPassword', { newPassword: password }, `Give ${name} this password. They choose their own after signing in.`);
  };

  return (
    <li className={styles.person}>
      <button type="button" className={styles.personHead} aria-expanded={isOpen} onClick={onOpen}>
        <span>
          <strong>{name}</strong>
          <small>{emailAddress}</small>
        </span>
        <span className={isActive ? styles.role : styles.notLive}>{isActive ? role : 'Switched off'}</span>
      </button>
      {isOpen && (
        <div className={styles.personBody}>
          <p className={backstage.soft}>
            {[!isActive && role, mobileNumber, lastSignIn ? `Last here on ${day(lastSignIn)}` : 'Never signed in'].filter(Boolean).join(', ')}
          </p>
          {isMe ? <p>This is you. Change your password in the menu at the top.</p> : (
            <>
              <form className={styles.password} onSubmit={givePassword}>
                <Field label="New password for them" required minLength={8} maxLength={100} autoComplete="off" hint="At least 8 characters. Everywhere they are signed in now, they are signed out." value={password} onChange={setPassword} />
                <button type="submit" className={backstage.quiet} disabled={busy}>Set password</button>
              </form>
              {isActive ? (
                <ConfirmButton question={`Switch ${name} off? They are signed out and cannot sign in.`} yes="Switch off" no="Keep on" onYes={() => run('Switch', { isActive: false }, `${name} cannot sign in any more.`)}>
                  Switch this account off
                </ConfirmButton>
              ) : (
                <button type="button" className={backstage.primary} disabled={busy} onClick={() => run('Switch', { isActive: true }, `${name} can sign in again.`)}>Switch it back on</button>
              )}
            </>
          )}
          <Problem>{problem}</Problem>
          {done && <p className={backstage.good} role="status">{done}</p>}
        </div>
      )}
    </li>
  );
};
