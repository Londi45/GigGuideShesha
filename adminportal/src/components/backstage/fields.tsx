import React, { InputHTMLAttributes, PropsWithChildren, ReactNode, useEffect, useId, useState } from 'react';
import { useNavigationGuard } from 'next-navigation-guard';
import { Option } from './options';
import styles from './backstage.module.css';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
}

export const Field = ({ label, value, onChange, hint, className, ...input }: FieldProps) => (
  <label className={`${styles.field} ${className ?? ''}`}>
    <span>{label}</span>
    <input {...input} value={value} onChange={(e) => onChange(e.target.value)} />
    {hint && <small>{hint}</small>}
  </label>
);

interface LongFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
}

export const LongField = ({ label, value, onChange, maxLength }: LongFieldProps) => (
  <label className={`${styles.field} ${styles.wide}`}>
    <span>{label}</span>
    <textarea rows={4} value={value} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
  </label>
);

interface ChoiceProps {
  label: string;
  options: Option[];
  value?: number;
  onChange: (value?: number) => void;
}

/** Pick one, or tap it again for none. */
export const Choice = ({ label, options, value, onChange }: ChoiceProps) => (
  <fieldset className={`${styles.choice} ${styles.wide}`}>
    <legend>{label}</legend>
    {options.map(([option, text]) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        onClick={() => onChange(value === option ? undefined : option)}
      >
        {text}
      </button>
    ))}
  </fieldset>
);

export const Tick = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className={styles.tick}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    {label}
  </label>
);

export const Section = ({ title, children, note, wide }: PropsWithChildren<{ title: string; note?: ReactNode; wide?: boolean }>) => {
  const id = useId();
  return (
    <section className={`${styles.section} ${wide ? styles.wide : ''}`} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {note && <p className={styles.soft}>{note}</p>}
      {children}
    </section>
  );
};

export const Problem = ({ children }: PropsWithChildren) =>
  children ? <p className={styles.problem} role="alert">{children}</p> : null;

/** A new picture is shown at once and uploaded when the page is saved. */
export const usePickedPicture = () => {
  const [picked, setPicked] = useState<{ file: File; url: string }>();

  useEffect(() => () => {
    if (picked) URL.revokeObjectURL(picked.url);
  }, [picked]);

  const pick = (file?: File) => setPicked(file && { file, url: URL.createObjectURL(file) });
  return { file: picked?.file, url: picked?.url, pick };
};

export const PictureButton = ({ children, onPick }: PropsWithChildren<{ onPick: (file: File) => void }>) => (
  <label className={styles.quiet}>
    <input
      className={styles.hidden}
      type="file"
      accept=".jpg,.jpeg,.png,.webp"
      onChange={(e) => {
        if (e.target.files?.[0]) onPick(e.target.files[0]);
        e.target.value = '';
      }}
    />
    {children}
  </label>
);

interface ConfirmProps {
  children: string;
  question: string;
  yes: string;
  no: string;
  onYes: () => void;
}

/** Asks first, for what cannot be undone. */
export const ConfirmButton = ({ children, question, yes, no, onYes }: ConfirmProps) => {
  const [asking, setAsking] = useState(false);

  if (!asking) return <button type="button" className={styles.plain} onClick={() => setAsking(true)}>{children}</button>;
  return (
    <div className={styles.confirm} role="alertdialog" aria-label={question}>
      <p>{question}</p>
      <button
        type="button"
        className={styles.danger}
        onClick={() => {
          setAsking(false);
          onYes();
        }}
      >
        {yes}
      </button>
      <button type="button" className={styles.plain} autoFocus onClick={() => setAsking(false)}>{no}</button>
    </div>
  );
};

interface SaveBarProps {
  changed: boolean;
  saving: boolean;
  problem?: string;
  saveLabel?: string;
  onUndo: () => void;
}

/** Slides in when there is something to save. Belongs inside the form it saves. */
export const SaveBar = ({ changed, saving, problem, saveLabel = 'Save changes', onUndo }: SaveBarProps) => {
  useNavigationGuard({
    enabled: changed && !saving,
    // eslint-disable-next-line no-alert
    confirm: () => window.confirm('Leave this page? Your changes are not saved.'),
  });

  if (!changed) return null;
  return (
    <div className={styles.saveBar}>
      <p role={problem ? 'alert' : undefined}>{problem ?? 'Not saved yet'}</p>
      <button type="button" className={styles.plain} onClick={onUndo} disabled={saving}>Undo</button>
      <button type="submit" className={styles.primary} disabled={saving}>{saving ? 'Saving' : saveLabel}</button>
    </div>
  );
};
