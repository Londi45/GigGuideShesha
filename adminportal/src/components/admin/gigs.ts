import { Gig, GIG_PROPERTIES } from '@/components/backstage/api';
import { STATUS } from '@/components/backstage/options';

export type AdminGig = Gig & { club?: { name: string } };

export const ADMIN_GIG_PROPERTIES = `${GIG_PROPERTIES} club { name }`;

export type GigList = 'now' | 'coming' | 'drafts' | 'past';

/** The backend keeps local times without a time zone. */
const localNow = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
};

const status = (value: number) => ({ '==': [{ var: 'status' }, value] });
const isRunning = () => ({ '>=': [{ var: 'endDateTime' }, localNow()] });

const LISTS: Record<GigList, () => object[]> = {
  now: () => [status(STATUS.published), isRunning(), { '<=': [{ var: 'startDateTime' }, localNow()] }],
  coming: () => [status(STATUS.published), isRunning()],
  drafts: () => [status(STATUS.draft)],
  past: () => [{ or: [
    { and: [status(STATUS.published), { '<': [{ var: 'endDateTime' }, localNow()] }] },
    status(STATUS.cancelled),
    status(STATUS.completed),
  ] }],
};

export const gigsThatAre = (list: GigList, search = '') => ({
  and: [
    ...LISTS[list](),
    ...(search ? [{ or: ['name', 'club.name'].map((property) => ({ in: [search, { var: property }] })) }] : []),
  ],
});
