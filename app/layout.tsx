import type {Metadata, Viewport} from "next";
import "./globals.css";
import {ThemeProvider} from "next-themes";
import {LanaProvider} from "@/app/(ui)/providers/lana-provider";
import {MuiProvider} from "@/app/(ui)/providers/mui-provider";
import AppSidebar from "@/app/(ui)/components/sidebar/app-sidebar";
import {ParliamentUIProvider} from "@/app/(ui)/providers/parliament-ui-provider";
import {SidebarProvider} from "@/app/(ui)/providers/sidebar-provider";
import {LegislatureProvider} from "@/app/(ui)/providers/legislature-provider";
import { NotificationProvider } from "lana-ui";
import {DEV_PERF_ENABLED} from "@/app/_shared/dev-perf/dev-perf.config";
import {DevPerfRecorder} from "@/app/(ui)/_shared/dev-perf/dev-perf-recorder";
import {APP_BACKGROUND_COLOR, APP_NAME, DEFAULT_DESCRIPTION, DEFAULT_KEYWORDS, DEFAULT_TITLE, SITE_NAME, SITE_URL} from "@/app/_shared/seo/seo.config";
import {InstallPrompt} from "@/app/(ui)/components/pwa/install-prompt";
import {NavigationHistoryProvider} from "@/app/(ui)/components/navigation/navigation-history-provider";
import {ThemeColorSync} from "@/app/(ui)/components/pwa/theme-color-sync";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: DEFAULT_TITLE,
        template: `%s | ${SITE_NAME}`,
    },
    description: DEFAULT_DESCRIPTION,
    keywords: DEFAULT_KEYWORDS,
    applicationName: SITE_NAME,
    authors: [{name: SITE_NAME}],
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
        },
    },
    alternates: {
        canonical: "/",
    },
    openGraph: {
        type: "website",
        locale: "fr_FR",
        url: SITE_URL,
        siteName: SITE_NAME,
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
    },
    twitter: {
        card: "summary_large_image",
        title: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
    },
    // iPhone, ajouté à l'écran d'accueil : plein écran, barre d'état transparente au-dessus du
    // bandeau du haut, qui la colore ainsi dans les trois thèmes (voir safe-area dans app-sidebar).
    appleWebApp: {
        capable: true,
        title: APP_NAME,
        statusBarStyle: "black-translucent",
    },
};

// viewport-fit=cover : la page occupe tout l'écran, encoche et barre d'accueil comprises ;
// les marges env(safe-area-inset-*) gardent le contenu hors de ces zones.
// themeColor : valeur du thème clair au premier affichage, puis ThemeColorSync suit le thème choisi.
export const viewport: Viewport = {
    viewportFit: "cover",
    themeColor: APP_BACKGROUND_COLOR,
};

const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: "DeputeDex",
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
    inLanguage: "fr-FR",
    about: {
        "@type": "Thing",
        name: "Députés français de l'Assemblée nationale",
    },
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="fr" suppressHydrationWarning>
        <head>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
            />
        </head>
        <body
            className="antialiased overflow-y-scroll"
        >
            <ThemeProvider
                attribute="class"
                defaultTheme="light"
                enableSystem={false}
                themes={['light', 'dark', 'accessible']}
            >
                <MuiProvider>
                    <LanaProvider>
                    <ParliamentUIProvider>
                    <SidebarProvider>
                        <NotificationProvider>
                        <LegislatureProvider>
                        <NavigationHistoryProvider>
                        {/* Outil de perf, dev seulement (NEXT_PUBLIC_DEV_PERF=true) : voir docs/6.DEV-PERF.md */}
                        {DEV_PERF_ENABLED && <DevPerfRecorder />}
                        {/* Premier élément focusable : saute la sidebar (seul landmark main = celui-ci) */}
                        <a href="#contenu" className="skip-link">Aller au contenu</a>
                        <div className="flex min-h-screen">
                            <AppSidebar />
                            {/* min-w-0 : sans lui, un élément flexible ne rétrécit pas sous la largeur de son
                                contenu le plus large (tableau, bloc de code…) et toute la page déborde de l'écran sur mobile. */}
                            <main id="contenu" tabIndex={-1} className="flex-1 min-w-0 pt-[var(--barre-mobile-hauteur)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
                                {children}
                            </main>
                        </div>
                        <ThemeColorSync />
                        <InstallPrompt />
                        </NavigationHistoryProvider>
                        </LegislatureProvider>
                        </NotificationProvider>
                    </SidebarProvider>
                    </ParliamentUIProvider>
                    </LanaProvider>
                </MuiProvider>
            </ThemeProvider>
        </body>
        </html>
    );
}
