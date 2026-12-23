import React, { FormEvent, ReactNode, useState } from 'react';
import { EntityName, useBackstageApi } from './api';
import { Problem } from './fields';
import styles from './backstage.module.css';

interface LinesProps<T extends { id: string }, D> {
  entity: EntityName;
  gigId: string;
  items: T[];
  /** What a customer reads: the name, the small line under it and what stands on the right. */
  show: (item: T) => { name: string; details?: string; right?: ReactNode; lead?: boolean };
  addLabel: string;
  empty: string;
  toDraft: (item?: T) => D;
  toValues: (draft: D) => object;
  /** Returns what is wrong, if anything. */
  check?: (draft: D) => string | undefined;
  fields: (draft: D, change: (part: Partial<D>) => void) => ReactNode;
  onChanged: () => Promise<void>;
}

/** The artists, prices or specials of a gig. Tap a line to change it; each line saves by itself. */
export const Lines = <T extends { id: string }, D>(props: LinesProps<T, D>) => {
  const { entity, gigId, items, show, addLabel, empty, toDraft, toValues, check, fields, onChanged } = props;
  const api = useBackstageApi();
  const [open, setOpen] = useState<{ id?: string; draft: D }>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  const edit = (item?: T) => {
    setProblem(undefined);
    setOpen({ id: item?.id, draft: toDraft(item) });
  };

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setProblem(undefined);
    try {
      await work();
      await onChanged();
      setOpen(undefined);
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!open) return;
    const wrong = check?.(open.draft);
    if (wrong) setProblem(wrong);
    else void run(() => api.save(entity, { id: open.id, ...toValues(open.draft), ...(!open.id && { event: { id: gigId } }) }));
  };

  const form = open && (
    <form className={styles.lineForm} onSubmit={save}>
      <div className={styles.fields}>
        {fields(open.draft, (part) => setOpen({ ...open, draft: { ...open.draft, ...part } }))}
      </div>
      <Problem>{problem}</Problem>
      <div className={styles.actions}>
        <button type="submit" className={styles.primary} disabled={busy}>{open.id ? 'Save' : 'Add'}</button>
        <button type="button" className={styles.plain} onClick={() => setOpen(undefined)} disabled={busy}>Close</button>
        {open.id && (
          <button type="button" className={`${styles.plain} ${styles.remove}`} disabled={busy} onClick={() => run(() => api.remove(entity, open.id ?? ''))}>
            Remove
          </button>
        )}
      </div>
    </form>
  );

  return (
    <div>
      {items.length === 0 && !open && <p className={styles.soft}>{empty}</p>}
      <ul className={styles.lines}>
        {items.map((item) => {
          if (open?.id === item.id) return <li key={item.id}>{form}</li>;
          const { name, details, right, lead } = show(item);
          return (
            <li key={item.id}>
              <button type="button" className={`${styles.line} ${lead ? styles.lead : ''}`} onClick={() => edit(item)}>
                <span>{name}{details && <small>{details}</small>}</span>
                <span className={styles.lineRight}>{right}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {open && !open.id ? form : (
        <button type="button" className={styles.add} onClick={() => edit()}>{addLabel}</button>
      )}
    </div>
  );
};
