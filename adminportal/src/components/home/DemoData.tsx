import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Popconfirm, Progress } from 'antd';
import { useHttpClient } from '@shesha-io/reactjs';
import styles from './home.module.css';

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
    <section className={styles.demo}>
      <h2>Demo clubs</h2>
      <p>{state.clubs > 0
        ? `${state.clubs} invented clubs with gigs and people. Renew them when their gigs are over.`
        : `${state.allClubs} invented clubs with gigs, pictures and people, to see Gig Guide full. Your own clubs stay as they are.`}</p>
      {added !== undefined && (
        <div role="status">
          <Progress percent={Math.round((added / state.allClubs) * 100)} showInfo={false} />
          <p>{added < state.allClubs ? `${added} of ${state.allClubs} clubs added` : 'Adding the people'}</p>
        </div>
      )}
      {problem && <Alert type="error" showIcon title={problem} />}
      {logins && (
        <div className={styles.logins}>
          <p><strong>Write this password down, it is shown only now:</strong> <code className={styles.password}>{logins.password}</code></p>
          <dl>
            {logins.logins.map(({ role, emailAddress, shows }) => (
              <div key={emailAddress}><dt>{role}</dt><dd><code>{emailAddress}</code><span>{shows}</span></dd></div>
            ))}
          </dl>
        </div>
      )}
      <div className={styles.demoButtons}>
        {state.isEnabled && (
          <Button type="primary" loading={added !== undefined} disabled={clearing} onClick={() => add(state.allClubs)}>
            {state.clubs > 0 ? 'Renew demo clubs' : 'Add demo clubs'}
          </Button>
        )}
        {state.clubs > 0 && (
          <Popconfirm title="Remove the demo clubs, their gigs and people?" okText="Remove" cancelText="Keep" onConfirm={clear}>
            <Button loading={clearing} disabled={busy}>Remove demo clubs</Button>
          </Popconfirm>
        )}
      </div>
    </section>
  );
};
