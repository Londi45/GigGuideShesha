import { useCallback, useEffect, useState } from 'react';
import { useHttpClient } from '@shesha-io/reactjs';

const CRUD_URL = '/api/dynamic/PrivaateEnterPrice.GigGuide';
const MAX_ITEMS = 8;

export interface UpcomingEvent {
  id: string;
  name: string;
  startDateTime: string;
  endDateTime: string;
  status: number;
  capacity?: number;
  club?: { id: string; name: string };
}

export interface ClubSummary {
  id: string;
  name: string;
}

interface Page<T> {
  totalCount: number;
  items: T[];
}

interface HomeData {
  events: Page<UpcomingEvent>;
  clubs: Page<ClubSummary>;
}

const localNow = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
};

/** Events that have not ended yet, soonest first, and the active clubs. */
export const useHomeData = () => {
  const http = useHttpClient();
  const [data, setData] = useState<HomeData>();
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const getAll = async <T,>(entity: string, properties: string, sorting: string, filter: object) => {
        const query = new URLSearchParams({
          properties,
          sorting,
          filter: JSON.stringify(filter),
          maxResultCount: String(MAX_ITEMS),
        });
        const response = await http.get<{ result: Page<T> }>(`${CRUD_URL}/${entity}/Crud/GetAll?${query}`);
        return response.data.result;
      };

      const [events, clubs] = await Promise.all([
        getAll<UpcomingEvent>(
          'Event',
          'id name startDateTime endDateTime status capacity club { id name }',
          'startDateTime asc',
          { and: [{ '>=': [{ var: 'endDateTime' }, localNow()] }] }
        ),
        getAll<ClubSummary>('Club', 'id name', 'name asc', { and: [{ '==': [{ var: 'isActive' }, true] }] }),
      ]);
      setData({ events, clubs });
    } catch (error) {
      console.error('Could not load the home page', error);
      setFailed(true);
    }
  }, [http]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, failed, reload: load };
};
