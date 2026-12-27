import { Club } from './ClubLine';

export const CLUB_PROPERTIES = 'id name email isActive logo coverImage logoUrl coverImageUrl address { suburb town } owner { fullName }';

const has = (property: string, value: unknown) => ({ '==': [{ var: property }, value] });

export const clubsThatAre = (isActive: boolean, search = '') => ({
  and: [
    has('isActive', isActive),
    ...(search ? [{ or: ['name', 'email', 'address.suburb', 'address.town'].map((property) => ({ in: [search, { var: property }] })) }] : []),
  ],
});

/** For a club that is not live: somebody signed up with it and waits, or it was imported and nobody owns it yet. */
export const standingOf = ({ owner }: Club) => (owner ? `${owner.fullName} is waiting` : 'Imported, no owner yet');
