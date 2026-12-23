import React from 'react';
import { Suspense } from 'react';
import { AppProvider } from './app-provider';
import { unstable_noStore as noStore } from 'next/cache';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { NavigationGuardProvider } from 'next-navigation-guard';
import { Bricolage_Grotesque } from 'next/font/google';
import 'src/theme/global.css';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--gg-display' });

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    noStore();
    const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:21021';

    return (
        <html lang="en" className={display.variable}>
            <body>
                <Suspense>
                    <AntdRegistry>
                        <NavigationGuardProvider>
                            <AppProvider backendUrl={backendUrl}>
                                {children}
                            </AppProvider>
                        </NavigationGuardProvider>
                    </AntdRegistry>
                </Suspense>
            </body>
        </html>
    );
};