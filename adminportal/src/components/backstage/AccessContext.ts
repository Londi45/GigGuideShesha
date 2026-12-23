import { createContext, useContext } from 'react';

/** The signed-in person's club. Every backstage page is inside this. */
export const AccessContext = createContext({ clubId: '', isOwner: false });

export const useMyClub = () => useContext(AccessContext);
