import React, { FormEvent, useState } from 'react';
import { Member, useBackstageApi } from './api';
import { ConfirmButton, Field, Problem } from './fields';
import { ROLE } from './options';
import styles from './backstage.module.css';

interface TeamProps {
  clubId: string;
  members: Member[];
  isOwner: boolean;
  onChanged: () => Promise<void>;
}

const NOBODY = { firstName: '', lastName: '', emailAddress: '', mobileNumber: '', password: '' };

/** The people who run the club. Only the owner adds or removes them. */
export const Team = ({ clubId, members, isOwner, onChanged }: TeamProps) => {
  const api = useBackstageApi();
  const [person, setPerson] = useState<typeof NOBODY>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [added, setAdded] = useState<string>();

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!person) return;
    setBusy(true);
    setProblem(undefined);
    try {
      await api.call('StaffAccount/Create', { clubId }, { ...person, mobileNumber: person.mobileNumber || undefined });
      setAdded(person.emailAddress);
      setPerson(undefined);
      await onChanged();
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setProblem(undefined);
    try {
      await api.remove('ClubMember', id);
      await onChanged();
    } catch (error) {
      setProblem((error as Error).message);
    }
  };

  const field = (name: keyof typeof NOBODY) => ({
    value: person?.[name] ?? '',
    onChange: (value: string) => person && setPerson({ ...person, [name]: value }),
  });

  return (
    <div>
      <ul className={styles.lines}>
        {members.map(({ id, role, person: { fullName, emailAddress1, mobileNumber1 } }) => (
          <li key={id} className={styles.member}>
            <span>{fullName}<small>{[role === ROLE.owner ? 'Owner' : 'Staff', emailAddress1, mobileNumber1].filter(Boolean).join(', ')}</small></span>
            {isOwner && role === ROLE.staff && (
              <ConfirmButton question={`Remove ${fullName}? They can no longer open your club.`} yes="Remove" no="Keep" onYes={() => remove(id)}>
                Remove
              </ConfirmButton>
            )}
          </li>
        ))}
      </ul>
      {added && <p className={styles.good} role="status">{added} can now sign in. Give them the password you chose. They pick their own the first time.</p>}
      {!person && <Problem>{problem}</Problem>}
      {isOwner && !person && (
        <button
          type="button"
          className={styles.add}
          onClick={() => {
            setAdded(undefined);
            setProblem(undefined);
            setPerson(NOBODY);
          }}
        >
          Add somebody to the team
        </button>
      )}
      {person && (
        <form className={styles.lineForm} onSubmit={add}>
          <div className={styles.fields}>
            <Field label="First name" required maxLength={50} autoFocus {...field('firstName')} />
            <Field label="Last name" required maxLength={50} {...field('lastName')} />
            <Field label="Email address" type="email" required maxLength={100} autoComplete="off" hint="They sign in with this" {...field('emailAddress')} />
            <Field label="Mobile number" type="tel" maxLength={20} {...field('mobileNumber')} />
            <Field label="First password" type="password" required minLength={8} maxLength={100} autoComplete="new-password" hint="At least 8 characters" {...field('password')} />
          </div>
          <Problem>{problem}</Problem>
          <div className={styles.actions}>
            <button type="submit" className={styles.primary} disabled={busy}>Add to the team</button>
            <button type="button" className={styles.plain} onClick={() => setPerson(undefined)} disabled={busy}>Close</button>
          </div>
        </form>
      )}
    </div>
  );
};
