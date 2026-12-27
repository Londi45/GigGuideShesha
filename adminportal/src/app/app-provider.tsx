"use client";

import React, { FC, PropsWithChildren } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { BackendUrlContext } from "@/components/public/api";

// Customer pages: they skip Shesha and open much faster on a phone.
const PUBLIC_PAGES = ["/gigs", "/clubs", "/join", "/sign-in", "/login", "/register", "/change-password", "/forgot-password", "/my-nights"];

const SheshaProvider = dynamic(() => import("./shesha-provider"));

export interface IAppProviderProps {
  backendUrl: string;
}

export const AppProvider: FC<PropsWithChildren<IAppProviderProps>> = ({
  children,
  backendUrl,
}) => {
  const pathname = usePathname();
  const isPublic = PUBLIC_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));

  return isPublic ? (
    <BackendUrlContext.Provider value={backendUrl}>{children}</BackendUrlContext.Provider>
  ) : (
    <SheshaProvider backendUrl={backendUrl}>{children}</SheshaProvider>
  );
};
