import { useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { URL_BACKSTAGE_PAGE, URL_CHANGE_PASSWORD, URL_GENERAL_DASHBOARD_PAGE, URL_MY_NIGHTS_PAGE } from '@/routes';
import { usePublicApi } from './api';
import { saveSession } from './session';

/** Only pages of this site: an address from a link must not lead somewhere else. */
export const safeReturn = (path: string | null) => (path && /^\/(?![/\\])/.test(path) ? path : undefined);

/** Opens the page somebody came for or, without one, the place that is theirs. */
export const useLanding = () => {
  const api = usePublicApi();
  const router = useRouter();
  const query = useSearchParams();
  // Shesha's own pages send people here with "returnUrl"
  const returnTo = safeReturn(query.get('returnTo') ?? query.get('returnUrl'));

  return useCallback(async () => {
    if (returnTo) {
      router.replace(returnTo);
      return;
    }
    const access = await api.get<{ isAdmin: boolean; clubId?: string; isWaitingForClub: boolean }>('MyAccess/Get');
    const isClub = access.clubId || access.isWaitingForClub;
    router.replace((access.isAdmin && URL_GENERAL_DASHBOARD_PAGE) || (isClub && URL_BACKSTAGE_PAGE) || URL_MY_NIGHTS_PAGE);
  }, [api, returnTo, router]);
};

/** Signs somebody in, whoever they are: a customer, a club or an admin. */
export const useSignIn = () => {
  const api = usePublicApi();
  const router = useRouter();
  const land = useLanding();

  const withPassword = useCallback(async (emailAddress: string, password: string) => {
    const session = await api.authenticate(emailAddress.trim(), password);
    saveSession(session);
    // Staff got their first password from the owner, and choose their own
    if (session.requiredChangePassword) router.replace(URL_CHANGE_PASSWORD);
    else await land();
  }, [api, land, router]);

  /** Gives back the email address when that account's password is needed first. */
  const withGoogle = useCallback(async (credential: string, password?: string): Promise<string | undefined> => {
    const account = await api.post<{ providerKey?: string; needsPassword: boolean; emailAddress: string }>(
      'GoogleSignIn/Prepare', { credential, password }
    );
    if (account.needsPassword || !account.providerKey) return account.emailAddress;
    saveSession(await api.authenticateWithGoogle(account.providerKey, credential));
    await land();
    return undefined;
  }, [api, land]);

  return { withPassword, withGoogle };
};
