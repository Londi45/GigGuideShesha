import React from 'react';
import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { AppProvider } from './app-provider';
import { unstable_noStore as noStore } from 'next/cache';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { NavigationGuardProvider } from 'next-navigation-guard';
import localFont from 'next/font/local';
import { APP_NAME } from '@/app-constants';
import 'src/theme/global.css';

// One typeface for the whole app. It also comes in different widths: wide for names, normal for reading.
const archivo = localFont({
    src: '../theme/fonts/archivo.woff2',
    variable: '--gg-font',
    weight: '100 900',
    declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});

export const metadata: Metadata = {
    title: APP_NAME,
    description: 'Gigs and clubs near you.',
    icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = { themeColor: '#14103c' };

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    noStore();
    const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:21021';

    return (
        <html lang="en" className={archivo.variable}>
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
