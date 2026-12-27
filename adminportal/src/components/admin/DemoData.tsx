import React, { useCallback, useEffect, useState } from 'react';
import { useHttpClient } from '@shesha-io/reactjs';
import backstage from '@/components/backstage/backstage.module.css';
import { ConfirmButton, Problem, Section } from '@/components/backstage/fields';
import styles from './admin.module.css';

const SERVICE = '/api/services/GigGuide/DemoData';

interface DemoState {
  isEnabled: boolean;
  clubs: number;
  allClubs: number;
}

interface DemoLogins {
  password: string;
  logins: { role: string; emailAddress: string; shows: string }[];
}

const messageOf = (error: unknown) =>
  (error as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
  ?? 'That did not work. Check that the backend is running, then try again.';

/** Fills Gig Guide with invented clubs, gigs and people. Gone once DemoData is switched off in appsettings.json. */
export const DemoData = ({ onChanged }: { onChanged: () => void }) => {
  const http = useHttpClient();
  const [state, setState] = useState<DemoState>();
  const [added, setAdded] = useState<number>();
  const [clearing, setClearing] = useState(false);
  const [logins, setLogins] = useState<DemoLogins>();
  const [problem, setProblem] = useState<string>();
  const busy = clearing || added !== undefined;

  const load = useCallback(async () => {
    try {
      setState((await http.get<{ result: DemoState }>(`${SERVICE}/GetState`)).data.result);
    } catch (error) {
      console.error('Could not look for the demo data', error);
    }
  }, [http]);

  useEffect(() => {
    void load();
  }, [load]);

  const send = async <T,>(action: string) => (await http.post<{ result: T }>(`${SERVICE}/${action}`, {})).data.result;

  const run = async (work: () => Promise<void>) => {
    setProblem(undefined);
    setLogins(undefined);
    try {
      await work();
    } catch (error) {
      setProblem(messageOf(error));
    }
    setAdded(undefined);
    setClearing(false);
    await load();
    onChanged();
  };

  const add = (all: number) => run(async () => {
    setAdded(0);
    await send('Clear');
    let count = 0;
    while (count < all) {
      count = await send<number>(`AddClubs?skip=${count}`);
      setAdded(count);
    }
    setLogins(await send<DemoLogins>('AddPeople'));
  });

  const clear = () => run(async () => {
    setClearing(true);
    await send('Clear');
  });

  if (!state || (!state.isEnabled && state.clubs === 0)) return null;
  return (
    <Section
      title="Demo clubs"
      note={state.clubs > 0
        ? `${state.clubs} invented clubs with gigs and people. Renew them when their gigs are over.`
        : `${state.allClubs} invented clubs with gigs, pictures and people, to see Gig Guide full. Your own clubs stay as they are.`}
    >
      {added !== undefined && (
        <div role="status">
          <progress className={styles.progress} max={state.allClubs} value={added} />
          <p>{added < state.allClubs ? `${added} of ${state.allClubs} clubs added` : 'Adding the people'}</p>
        </div>
      )}
      <Problem>{problem}</Problem>
      {logins && (
        <div className={styles.logins}>
          <p><strong>Write this password down, it is shown only now:</strong> <code className={styles.once}>{logins.password}</code></p>
          <dl>
            {logins.logins.map(({ role, emailAddress, shows }) => (
              <div key={emailAddress}><dt>{role}</dt><dd><code>{emailAddress}</code><span>{shows}</span></dd></div>
            ))}
          </dl>
        </div>
      )}
      <div className={backstage.actions}>
        {state.isEnabled && (
          <button type="button" className={backstage.quiet} disabled={busy} onClick={() => add(state.allClubs)}>
            {state.clubs > 0 ? 'Renew demo clubs' : 'Add demo clubs'}
          </button>
        )}
        {state.clubs > 0 && !busy && (
          <ConfirmButton question="Remove the demo clubs, their gigs and people?" yes="Remove them" no="Keep them" onYes={clear}>Remove demo clubs</ConfirmButton>
        )}
      </div>
    </Section>
  );
};
