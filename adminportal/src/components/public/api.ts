import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const SERVICE = '/api/services/GigGuide';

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
  clubId: string;
  clubName: string;
  suburb?: string;
  town?: string;
}

export interface GigDetails extends Gig {
  description?: string;
  dressCode?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  entryTypes: { name: string; description?: string; price: number }[];
  discounts: { name: string; description?: string; value: number; isPercentage: boolean; validUntil?: string }[];
}

export interface Club {
  id: string;
  name: string;
  suburb?: string;
  town?: string;
  province?: string;
  logoUrl?: string;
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
  coverImageUrl?: string;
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
    const send = async <T>(path: string, init?: RequestInit): Promise<T> => {
      const response = await fetch(`${backendUrl}${SERVICE}/${path}`, init).catch(() => {
        throw new ApiError(NO_CONNECTION);
      });
      const body = await response.json().catch(() => undefined);
      if (response.ok) return body?.result as T;

      const problems = body?.error?.validationErrors?.map((e: { message: string }) => e.message).join(' ');
      throw new ApiError(problems || body?.error?.message || NO_CONNECTION);
    };

    return {
      get: <T>(path: string, query: Record<string, string | number | undefined> = {}) => {
        const filled = Object.entries(query).filter(([, value]) => value !== undefined && value !== '');
        return send<T>(`${path}?${new URLSearchParams(filled.map(([key, value]) => [key, String(value)]))}`);
      },
      post: <T>(path: string, data: object) =>
        send<T>(path, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }),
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
