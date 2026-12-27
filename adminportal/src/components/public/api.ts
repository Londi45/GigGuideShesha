import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { clearSession, readToken, Session } from './session';

const SERVICE = '/api/services/GigGuide';
const AUTHENTICATE = '/api/TokenAuth/Authenticate';
const PROVIDERS = '/api/TokenAuth/GetExternalAuthenticationProviders';
const AUTHENTICATE_EXTERNAL = '/api/TokenAuth/ExternalAuthenticate';
const GOOGLE = 'Google';

/** Customer pages run without Shesha, so they get the backend's address from here. */
export const BackendUrlContext = createContext('');

export interface Gig {
  id: string;
  name: string;
  startDateTime: string;
  endDateTime: string;
  genre?: string;
  ageRestriction?: string;
  imageUrl?: string;
  priceFrom?: number;
  /** priceFrom is only for those who arrive before this time, like 20:00:00 */
  priceUntil?: string;
  soldOut: boolean;
  /** Headliners first */
  artists: string[];
  /** How many customers say they are going */
  going: number;
  clubId: string;
  clubName: string;
  suburb?: string;
  town?: string;
  distanceKm?: number;
}

export interface GigDetails extends Gig {
  description?: string;
  dressCode?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  lastEntryTime?: string;
  maleRatio?: number;
  femaleRatio?: number;
  capacity?: number;
  /** Only once the gig has started */
  guestsInside?: number;
  lineUp: { name: string; setTime?: string; isHeadliner: boolean; link?: string; photoUrl?: string; photoX?: number; photoY?: number }[];
  entryTypes: { name: string; description?: string; price: number; soldOut: boolean; fromTime?: string; untilTime?: string }[];
  discounts: {
    name: string;
    description?: string;
    value: number;
    isPercentage: boolean;
    validFrom?: string;
    validUntil?: string;
  }[];
}

export interface Club {
  id: string;
  name: string;
  suburb?: string;
  town?: string;
  province?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  nextGigs?: Gig[];
}

export interface ClubDetails extends Club {
  description?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  openingTime?: string;
  closingTime?: string;
  dressCode?: string;
  hasParking: boolean;
  hasVipArea: boolean;
  facebookLink?: string;
  instagramLink?: string;
  twitterLink?: string;
  tiktokLink?: string;
}

export interface GenreCount {
  genre: number;
  gigs: number;
}

export interface Page<T> {
  totalCount: number;
  items: T[];
}

/** The message is written for customers and can be shown as it is. */
export class ApiError extends Error {}

const NO_CONNECTION = 'We could not reach Gig Guide. Check your connection, then try again.';

export const usePublicApi = () => {
  const backendUrl = useContext(BackendUrlContext);

  return useMemo(() => {
    const request = async <T>(url: string, init: RequestInit = {}): Promise<T> => {
      const response = await fetch(`${backendUrl}${url}`, init).catch(() => {
        throw new ApiError(NO_CONNECTION);
      });
      const body = await response.json().catch(() => undefined);
      if (response.ok) return body?.result as T;

      if (response.status === 401 && init.headers && 'Authorization' in init.headers) {
        clearSession();
        throw new ApiError('Sign in again to continue.');
      }

      const problems = body?.error?.validationErrors?.map((e: { message: string }) => e.message).join(' ');
      throw new ApiError(problems || (url === AUTHENTICATE && body?.error?.details) || body?.error?.message || NO_CONNECTION);
    };

    // Only the pages about the customer say who is asking
    const send = <T>(path: string, init: RequestInit = {}) => {
      const token = path.startsWith('Public/') ? undefined : readToken();
      return request<T>(`${SERVICE}/${path}`, {
        ...init,
        headers: { ...init.headers, ...(token && { Authorization: `Bearer ${token}` }) },
      });
    };

    const json = (data: object): RequestInit => ({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    return {
      get: <T>(path: string, query: Record<string, string | number | string[] | undefined> = {}) => {
        const filled = Object.entries(query).filter(([, value]) => value !== undefined && value !== '');
        const pairs = filled.flatMap(([key, value]) => [value].flat().map((one) => [key, String(one)]));
        return send<T>(`${path}?${new URLSearchParams(pairs)}`);
      },
      post: <T>(path: string, data: object) => send<T>(path, json(data)),
      authenticate: (userNameOrEmailAddress: string, password: string) =>
        request<Session & { requiredChangePassword: boolean }>(AUTHENTICATE, json({ userNameOrEmailAddress, password })),

      /** Empty while signing in with Google is switched off. */
      googleClientId: async () =>
        (await request<{ name: string; clientId: string }[]>(PROVIDERS)).find(({ name }) => name === GOOGLE)?.clientId,

      authenticateWithGoogle: async (providerKey: string, providerAccessCode: string): Promise<Session> => {
        const { accessToken, expireInSeconds } = await request<Omit<Session, 'expireOn'>>(
          AUTHENTICATE_EXTERNAL, json({ authProvider: GOOGLE, providerKey, providerAccessCode })
        );
        return { accessToken, expireInSeconds, expireOn: new Date(Date.now() + expireInSeconds * 1000).toISOString() };
      },

      /** Uploaded pictures come from the backend, other pictures are full web addresses. */
      picture: (url?: string) => (url?.startsWith('/') ? `${backendUrl}${url}` : url),
    };
  }, [backendUrl]);
};

interface Loaded<T> {
  data?: T;
  error?: string;
}

/** Loads data for a page. Pass a function made with useCallback: it loads again whenever that function changes. */
export const useLoad = <T>(load: () => Promise<T>) => {
  const [state, setState] = useState<Loaded<T>>({});
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    load().then(
      (data) => current && setState({ data }),
      (error: Error) => current && setState({ error: error.message })
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setState({});
    setAttempt((n) => n + 1);
  }, []);

  return { ...state, retry };
};
