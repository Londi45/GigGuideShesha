"use client";

import { useEffect } from 'react';
import { useTheme } from '@shesha-io/reactjs';

const PRIMARY = '#4b3fd8';

/**
 * Applies the Gig Guide colours to every Shesha form, button and link.
 * This wins over the colour picked in Shesha's own theme settings; remove it to go back to those.
 */
export const AppTheme = () => {
  const { theme, changeTheme } = useTheme();

  useEffect(() => {
    if (theme?.application?.primaryColor === PRIMARY) return;

    changeTheme(
      {
        ...theme,
        application: {
          ...theme?.application,
          primaryColor: PRIMARY,
          infoColor: PRIMARY,
          errorColor: '#c22f45',
          warningColor: '#b7791f',
          successColor: '#1f7a50',
        },
      },
      true
    );
  }, [theme, changeTheme]);

  return null;
};
