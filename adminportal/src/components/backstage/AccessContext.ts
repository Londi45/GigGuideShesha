import { createContext, useContext } from 'react';
import { URL_ADMIN_CLUBS_PAGE, URL_ADMIN_GIGS_PAGE, URL_BACKSTAGE_GIG_PAGE, URL_BACKSTAGE_PAGE } from '@/routes';

/** Stands where a gig's id will be once it is saved */
export const NEW_GIG = 'new';

export interface MyClub {
  clubId: string;
  /** May change the club and its team. Admins may too. */
  isOwner: boolean;
  /** Where this club's gigs are listed, and where one of them opens */
  gigsUrl: string;
  gigUrl: (gigId: string) => string;
}

export const ownClub = (clubId: string, isOwner: boolean): MyClub => ({
  clubId,
  isOwner,
  gigsUrl: URL_BACKSTAGE_PAGE,
  gigUrl: (gigId) => `${URL_BACKSTAGE_GIG_PAGE}/${gigId}`,
});

/** An admin works on a club with the same screens as its owner. */
export const clubForAdmin = (clubId: string): MyClub => ({
  clubId,
  isOwner: true,
  gigsUrl: `${URL_ADMIN_CLUBS_PAGE}/${clubId}/gigs`,
  // Only a new gig still needs to know its club
  gigUrl: (gigId) => (gigId === NEW_GIG ? `${URL_ADMIN_CLUBS_PAGE}/${clubId}/gigs/${NEW_GIG}` : `${URL_ADMIN_GIGS_PAGE}/${gigId}`),
});

/** The club that is worked on. Every backstage screen is inside this. */
export const AccessContext = createContext<MyClub>(ownClub('', false));

export const useMyClub = () => useContext(AccessContext);
