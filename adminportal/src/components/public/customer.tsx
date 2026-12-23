import React, { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { URL_SIGN_IN_PAGE } from '@/routes';
import { usePublicApi } from './api';
import { clearSession, useToken } from './session';

/** What a customer keeps. The backend knows it by their sign-in. */
export interface Mine {
  firstName?: string;
  clubIds: string[];
  gigIds: string[];
  cancelled: { id: string; name: string; clubName: string; startDateTime: string }[];
}

type Kind = 'club' | 'gig';

const LISTS = { club: 'clubIds', gig: 'gigIds' } as const;
const ACTIONS = {
  club: { add: 'FollowClub', remove: 'UnfollowClub' },
  gig: { add: 'PlanGig', remove: 'UnplanGig' },
} as const;

// What somebody tapped before signing in, so they do not have to tap it again
const WAITING = 'gg-after-sign-in';

interface Customer {
  /** Not known yet */
  checking: boolean;
  signedIn: boolean;
  mine?: Mine;
  problem?: string;
  has: (kind: Kind, id: string) => boolean;
  toggle: (kind: Kind, id: string) => Promise<void>;
  reload: () => Promise<void>;
  signOut: () => void;
}

const CustomerContext = createContext<Customer | undefined>(undefined);

export const useCustomer = () => {
  const customer = useContext(CustomerContext);
  if (!customer) throw new Error('useCustomer needs a CustomerProvider');
  return customer;
};

export const CustomerProvider = ({ children }: PropsWithChildren) => {
  const api = usePublicApi();
  const router = useRouter();
  const pathname = usePathname();
  const { checking, token } = useToken();
  const [mine, setMine] = useState<Mine>();
  const [problem, setProblem] = useState<string>();

  const reload = useCallback(async () => {
    try {
      setMine(await api.get<Mine>('Customer/GetMine'));
      setProblem(undefined);
    } catch (error) {
      setProblem((error as Error).message);
    }
  }, [api]);

  useEffect(() => {
    if (!token) {
      setMine(undefined);
      return;
    }
    const start = async () => {
      const waiting = sessionStorage.getItem(WAITING);
      sessionStorage.removeItem(WAITING);
      if (waiting) await api.post(`Customer/${waiting}`, {}).catch((error: Error) => setProblem(error.message));
      await reload();
    };
    void start();
  }, [token, api, reload]);

  const customer = useMemo<Customer>(() => {
    const has = (kind: Kind, id: string) => Boolean(mine?.[LISTS[kind]].includes(id));

    return {
      checking,
      signedIn: Boolean(token),
      mine,
      problem,
      has,
      reload,
      toggle: async (kind, id) => {
        const adding = !has(kind, id);
        const request = `${ACTIONS[kind][adding ? 'add' : 'remove']}?id=${id}`;
        if (!token) {
          sessionStorage.setItem(WAITING, request);
          router.push(`${URL_SIGN_IN_PAGE}?returnTo=${encodeURIComponent(pathname)}`);
          return;
        }

        const change = (add: boolean) => setMine((now) => now && {
          ...now,
          [LISTS[kind]]: add ? [...now[LISTS[kind]], id] : now[LISTS[kind]].filter((other) => other !== id),
        });
        setProblem(undefined);
        change(adding);
        try {
          await api.post(`Customer/${request}`, {});
        } catch (error) {
          change(!adding);
          setProblem((error as Error).message);
        }
      },
      signOut: () => {
        clearSession();
        router.push('/gigs');
      },
    };
  }, [api, checking, mine, pathname, problem, reload, router, token]);

  return <CustomerContext.Provider value={customer}>{children}</CustomerContext.Provider>;
};
