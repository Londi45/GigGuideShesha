import React, { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useHttpClient, withAuth } from '@shesha-io/reactjs';
import { URL_BACKSTAGE_PAGE, URL_MY_NIGHTS_PAGE } from '@/routes';

export interface Access {
  isAdmin: boolean;
  isOwner: boolean;
  /** Empty until an admin has made the club active. */
  clubId?: string;
  isWaitingForClub: boolean;
}

/** Works for a club, or will once an admin has made it active. Everybody else who is no admin is a customer. */
export const isCustomer = (access: Access) => !access.isAdmin && !access.clubId && !access.isWaitingForClub;

// One question per user is enough. Kept by username, because somebody else can sign in without a reload.
const known = new Map<string, Access>();

/** Who is signed in: an admin, a club's owner or its staff. Only decides what is shown, the backend guards the data. */
export const useAccess = () => {
  const http = useHttpClient();
  const userName = useAuth().loginInfo?.userName ?? '';
  const [access, setAccess] = useState(known.get(userName));
  const [failed, setFailed] = useState(false);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const { data } = await http.get<{ result: Access }>('/api/services/GigGuide/MyAccess/Get');
      // Somebody without a club is waiting for an admin, so that answer can change.
      if (data.result.isAdmin || data.result.clubId) known.set(userName, data.result);
      setAccess(data.result);
    } catch (error) {
      console.error('Could not find out who is signed in', error);
      setFailed(true);
    }
  }, [http, userName]);

  useEffect(() => {
    const answer = known.get(userName);
    if (answer) setAccess(answer);
    else void load();
  }, [userName, load]);

  return { access, failed, reload: load };
};

/** The admin pages. Clubs and customers have their own pages, so they are sent there. */
export const AdminOnly = withAuth<PropsWithChildren>(({ children }) => {
  const router = useRouter();
  const { access, failed, reload } = useAccess();
  const elsewhere = access && !access.isAdmin && (isCustomer(access) ? URL_MY_NIGHTS_PAGE : URL_BACKSTAGE_PAGE);

  useEffect(() => {
    if (elsewhere) router.replace(elsewhere);
  }, [elsewhere, router]);

  if (failed)
    return (
      <p style={{ padding: 40 }}>
        This page could not be opened. Check that the backend is running. <button type="button" onClick={reload}>Try again</button>
      </p>
    );
  return access?.isAdmin ? <>{children}</> : null;
});
