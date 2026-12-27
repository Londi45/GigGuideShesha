import { useCallback, useEffect, useMemo, useState } from 'react';
import { useHttpClient } from '@shesha-io/reactjs';

const MODULE = 'PrivaateEnterPrice.GigGuide';
const CRUD = `/api/dynamic/${MODULE}`;
const SERVICES = '/api/services/GigGuide';
const EVERYTHING = '1000';

export type EntityName = 'Club' | 'ClubMember' | 'Event' | 'Artist' | 'EntryType' | 'Discount' | 'StaffAssignment' | 'DoorEntry';

/** Times of day are seconds since midnight, dates are local and without a time zone. */
export interface Artist {
  id: string;
  name: string;
  setTime?: number;
  isHeadliner: boolean;
  link?: string;
  photo?: string;
  /** The part of the photo that the poster shows */
  photoX?: number;
  photoY?: number;
  photoZoom?: number;
}

export interface EntryType {
  id: string;
  name: string;
  price: number;
  availableQuantity: number;
  fromTime?: number;
  untilTime?: number;
  description?: string;
}

export interface Special {
  id: string;
  discountType: string;
  discountValue: number;
  valueType: number;
  validFrom?: string;
  validUntil?: string;
  description?: string;
}

export interface Person { id: string; fullName: string; emailAddress1?: string; mobileNumber1?: string }

export interface Member { id: string; role: number; person: Person }

export interface Gig {
  id: string;
  name: string;
  description?: string;
  startDateTime: string;
  endDateTime: string;
  lastEntryTime?: number;
  genre?: number;
  dressCode?: number;
  ageRestriction?: number;
  capacity: number;
  maleRatio: number;
  status: number;
  liveMaleCount: number;
  liveFemaleCount: number;
  image?: string;
  imageUrl?: string;
}

export const GIG_PROPERTIES =
  'id name description startDateTime endDateTime lastEntryTime genre dressCode ageRestriction capacity maleRatio status liveMaleCount liveFemaleCount image imageUrl';

const messageOf = (error: any): string => {
  const details = error?.response?.data?.error;
  const messages = details?.validationErrors?.map((e: { message: string }) => e.message);
  return (messages?.length && [...new Set(messages)].join(' '))
    || details?.message
    || 'That did not reach Gig Guide. Check your connection, then try again.';
};

/** The message can be shown as it is. */
const readable = async <T>(request: Promise<{ data: { result: T } }>): Promise<T> => {
  try {
    return (await request).data.result;
  } catch (error) {
    throw new Error(messageOf(error));
  }
};

/** Everything the backstage pages ask the backend. Its answers hold only the user's own club. */
export const useBackstageApi = () => {
  const http = useHttpClient();

  return useMemo(() => ({
    get: <T>(entity: EntityName, id: string, properties: string) =>
      readable<T>(http.get(`${CRUD}/${entity}/Crud/Get?${new URLSearchParams({ id, properties })}`)),

    getAll: async <T>(entity: EntityName, properties: string, filter?: object, sorting = '') => {
      const query = new URLSearchParams({ properties, sorting, maxResultCount: EVERYTHING });
      if (filter) query.set('filter', JSON.stringify(filter));
      return (await readable<{ items: T[] }>(http.get(`${CRUD}/${entity}/Crud/GetAll?${query}`))).items;
    },

    /** One page of a long list, with how many there are in all. */
    getPage: <T>(entity: EntityName, properties: string, filter: object, sorting: string, maxResultCount: number) =>
      readable<{ totalCount: number; items: T[] }>(http.get(`${CRUD}/${entity}/Crud/GetAll?${new URLSearchParams({
        properties, sorting, filter: JSON.stringify(filter), maxResultCount: String(maxResultCount),
      })}`)),

    /** Our own services that only read. */
    ask: <T>(path: string, query: Record<string, string> = {}) =>
      readable<T>(http.get(`${SERVICES}/${path}?${new URLSearchParams(query)}`)),

    /** Without an id it is new. Only the given values change. */
    save: (entity: EntityName, values: { id?: string; [property: string]: unknown }) =>
      readable<{ id: string }>(
        values.id
          ? http.put(`${CRUD}/${entity}/Crud/Update`, values)
          : http.post(`${CRUD}/${entity}/Crud/Create`, values)
      ),

    remove: (entity: EntityName, id: string) =>
      readable<void>(http.delete(`${CRUD}/${entity}/Crud/Delete?${new URLSearchParams({ id })}`)),

    call: (path: string, query: Record<string, string>, body: object = {}) =>
      readable<void>(http.post(`${SERVICES}/${path}?${new URLSearchParams(query)}`, body)),

    /** How many customers say they are going. Never who. */
    countGoing: async (gigId: string) =>
      (await readable<{ going: number }>(http.get(`${SERVICES}/Public/GetGig?${new URLSearchParams({ id: gigId })}`))).going,

    uploadPicture: (entity: EntityName, id: string, property: string, file: File) => {
      const form = new FormData();
      form.append('file', file);
      form.append('ownerId', id);
      form.append('ownerType.name', entity);
      form.append('ownerType.module', MODULE);
      form.append('propertyName', property);
      return readable<unknown>(http.post('/api/StoredFile/Upload', form));
    },
  }), [http]);
};

export const ofClub = (id: string) => ({ '==': [{ var: 'club.id' }, id] });

export const ofGig = (id: string) => ({ '==': [{ var: 'event.id' }, id] });

/** Loads data for a page. Pass a function made with useCallback: it loads again whenever that function changes. */
export const useLoaded = <T>(load: () => Promise<T>) => {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();

  const reload = useCallback(async () => {
    try {
      setData(await load());
      setError(undefined);
    } catch (problem) {
      setError((problem as Error).message);
    }
  }, [load]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, reload };
};

/**
 * Uploaded pictures need the user's sign-in, so an <img> cannot fetch them by itself.
 * A replaced picture keeps its id: pass another version to load it again.
 */
export const useUploadedPicture = (fileId?: string, version = 0) => {
  const http = useHttpClient();
  const [url, setUrl] = useState<string>();

  useEffect(() => {
    let current = true;
    let made: string | undefined;
    if (fileId)
      http.get<Blob>(`/api/StoredFile/Download?id=${fileId}`, { responseType: 'blob' }).then(
        ({ data }) => {
          if (!current) return;
          made = URL.createObjectURL(data);
          setUrl(made);
        },
        (error) => console.error('A picture could not be loaded', error)
      );
    return () => {
      current = false;
      setUrl(undefined);
      if (made) URL.revokeObjectURL(made);
    };
  }, [http, fileId, version]);

  return url;
};
