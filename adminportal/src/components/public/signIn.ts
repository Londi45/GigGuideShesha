import { useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { URL_BACKSTAGE_PAGE, URL_GENERAL_DASHBOARD_PAGE, URL_MY_NIGHTS_PAGE } from '@/routes';
import { usePublicApi } from './api';
import { saveSession } from './session';

/** Only pages of this site: an address from a link must not lead somewhere else. */
export const safeReturn = (path: string | null) => (path && /^\/(?![/\\])/.test(path) ? path : undefined);

/** Signs somebody in and opens the page they came for, or their own. Owners and admins may sign in here too. */
export const useSignIn = () => {
  const api = usePublicApi();
  const router = useRouter();
  const returnTo = safeReturn(useSearchParams().get('returnTo'));

  return useCallback(async (emailAddress: string, password: string) => {
    saveSession(await api.authenticate(emailAddress.trim(), password));
    if (returnTo) {
      router.replace(returnTo);
      return;
    }
    const access = await api.get<{ isAdmin: boolean; clubId?: string; isWaitingForClub: boolean }>('MyAccess/Get');
    const isClub = access.clubId || access.isWaitingForClub;
    router.replace((access.isAdmin && URL_GENERAL_DASHBOARD_PAGE) || (isClub && URL_BACKSTAGE_PAGE) || URL_MY_NIGHTS_PAGE);
  }, [api, returnTo, router]);
};
