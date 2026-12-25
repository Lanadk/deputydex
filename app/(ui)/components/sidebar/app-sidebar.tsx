"use client";

import {useLayoutEffect, useRef} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {PanelLeftOpen, PanelLeftClose, Menu} from "lucide-react";
import {isPageInterieure} from "@/app/(ui)/components/navigation/back-navigation";
import {PageBackLink} from "@/app/(ui)/components/navigation/page-back-link";
import {useSidebar} from "@/app/(ui)/providers/sidebar-provider";
import {ButtonLib} from "@/app/(ui)/component-library/atoms/button/button-lib";
import {SpanLib} from "@/app/(ui)/component-library/atoms/span/span-lib";
import {TooltipLib} from "@/app/(ui)/component-library/molecules/tooltip/tooltip-lib";
import {isNavItemActive, NAVITEMS, SITE_LABEL} from "@/app/(ui)/components/sidebar/nav-items";
import {readSidebarOpen, writeSidebarOpen} from "@/app/(ui)/components/sidebar/sidebar-preference";
import {LegislatureSelector} from "@/app/(ui)/components/legislatures/legislature-selector";
import {ThemeSwitcherLib} from "@/app/(ui)/component-library/molecules/theme-switcher/theme-switcher-lib";
import {useMediaQuery} from "@/app/(ui)/component-library/_core/hooks/use-media-query";
import {MEDIA_QUERIES} from "@/app/(ui)/component-library/_core/hooks/use-breakpoint";


export default function AppSidebar() {
    const pathname = usePathname();
    const isDesktop = useMediaQuery(MEDIA_QUERIES.lg);
    const isMobile = isDesktop === null ? null : !isDesktop;
    const previousMobile = useRef<boolean | null>(null);
    const {isOpen, toggle, setOpen} = useSidebar();
    const activeItem = NAVITEMS.find(item => isNavItemActive(item.href, pathname));
    const sectionLabel = activeItem?.label ?? SITE_LABEL;

    // Grand écran seulement : sur mobile le menu est un volet qui se referme de lui-même, on ne le mémorise pas.
    const toggleAndRemember = () => {
        toggle();
        if (isMobile === false) writeSidebarOpen(!isOpen);
    };

    // Tant que `isMobile` vaut null (rendu serveur et hydratation), le rendu suit uniquement les
    // classes Tailwind responsive ci-dessous (ouvert en desktop, replié en mobile) donc le SSR
    // et le tout premier paint client sont identiques : pas de flash "ouvert" sur mobile.
    // Layout effect : isOpen vaut true au départ ; un effet passif laisserait peindre une frame
    // "mobile + ouvert" (menu visible qui se referme en glissant) avant de le fermer.
    useLayoutEffect(() => {
        if (isMobile === null) return;
        if (previousMobile.current === null) setOpen(isMobile ? false : (readSidebarOpen() ?? true)); // 1er rendu : choix mémorisé (ouvert par défaut) en desktop / fermé en mobile
        else if (isMobile && !previousMobile.current) setOpen(false); // on passe en mobile -> on referme
        previousMobile.current = isMobile;
    }, [isMobile, setOpen]);

    return (
        <>
            {/* Bandeau mobile. Ouvert depuis l'écran d'accueil de l'iPhone, il passe sous la barre d'état
                (safe-area-inset-top) et la colore ; ailleurs, ces marges valent 0. */}
            <div className="lg:hidden fixed top-0 left-0 right-0 h-[var(--barre-mobile-hauteur)] pt-[env(safe-area-inset-top)] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] z-40 bg-surface-2 border-b border-main flex items-center gap-3">
                <ButtonLib
                    icon={Menu}
                    variant="tertiary"
                    size="small"
                    onClick={toggle}
                />
                {isPageInterieure(pathname)
                    ? <PageBackLink/>
                    : <SpanLib className="min-w-0 truncate text-sm font-semibold">{sectionLabel}</SpanLib>}
                <div className="ml-auto shrink-0">
                    <LegislatureSelector/>
                </div>
            </div>

            <aside className={`fixed left-0 top-0 h-full z-50 bg-surface-2 border-r border-main pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]
                      flex flex-col
                      ${isMobile === null
                          // overflow-hidden : isOpen vaut true ici, et le titre déborderait du menu replié hors écran.
                          ? "w-14 -translate-x-full overflow-hidden lg:w-56 lg:translate-x-0"
                          : `transition-[width,transform] duration-300 ease-in-out ${isOpen ? "w-56 shadow-2xl translate-x-0" : "w-14 -translate-x-full lg:translate-x-0"}`}`}>
                {/* Bouton toggle */}
                <div className="h-14 flex items-center shrink-0 border-b border-main">
                    <div className="w-14 flex items-center justify-center shrink-0">
                        <SpanLib onClick={toggleAndRemember} ariaLabel={isOpen ? "Replier le menu" : "Déplier le menu"}>
                            {isOpen ? <PanelLeftClose/> : <PanelLeftOpen/>}
                        </SpanLib>
                    </div>
                    {isOpen && (
                        <SpanLib
                            className="font-bold text-sm tracking-widest uppercase"
                            style={{animation: "fadeIn 0.15s ease 0.15s both"}}
                        >
                            DeputyDex
                        </SpanLib>
                    )}
                </div>

                {/* Nav */}
                <nav className="flex flex-col gap-1 p-2 pt-3 flex-1 overflow-y-auto min-h-0">
                    {NAVITEMS.map((item, i) => {
                        const Icon = item.icon;
                        const isActive = isNavItemActive(item.href, pathname);
                        const showSeparator = i > 0 && NAVITEMS[i - 1]?.section !== item.section;

                        return (
                            <div key={item.href}>
                                {showSeparator && (
                                    <div className="h-8 flex items-center px-3">
                                        <div className="w-full h-px"/>
                                    </div>
                                )}
                                <TooltipLib content={item.label} disabled={isOpen} placement="right">
                                    <Link
                                        href={item.href}
                                        // Replié, le lien n'a que son icône : le libellé devient son nom accessible.
                                        aria-label={isOpen ? undefined : item.label}
                                        onClick={() => { if (isMobile) toggle(); }}
                                        className={`flex items-center gap-3 px-2.5 py-2.5 rounded-lg sidebar-link
                                                ${isActive ? "sidebar-link--active" : ""}`}
                                    >
                                        <Icon className="w-5 h-5 shrink-0"/>

                                        {isOpen && (
                                            <SpanLib
                                                className="whitespace-nowrap overflow-hidden"
                                                style={{animation: "fadeIn 0.15s ease 0.15s both"}}
                                            >
                                                {item.label}
                                            </SpanLib>
                                        )}
                                    </Link>
                                </TooltipLib>
                            </div>
                        );
                    })}
                </nav>

                {/* Thème (Light / Dark / Accessible) : ici plutôt qu'en bouton flottant, qui recouvrait les notifications. */}
                <div className={`p-2 border-t border-main shrink-0 flex items-center ${isOpen ? "gap-3 pl-4.5" : "justify-center"}`}>
                    {isOpen && (
                        <SpanLib
                            className="flex-1 text-sm whitespace-nowrap overflow-hidden text-subtitle-accent"
                            style={{animation: "fadeIn 0.15s ease 0.15s both"}}
                        >
                            Thème
                        </SpanLib>
                    )}
                    <ThemeSwitcherLib orientation={isOpen ? "horizontal" : "vertical"}/>
                </div>

                {/* Copyright / mentions légales */}
                <TooltipLib content="Mentions légales" disabled={isOpen} placement="right">
                    <Link
                        href="/mentions-legales"
                        aria-label={isOpen ? undefined : "Mentions légales"}
                        onClick={() => { if (isMobile) toggle(); }}
                        className="flex items-center gap-2 px-4 py-3 border-t border-main text-xs text-subtitle-accent hover:underline shrink-0"
                    >
                        {isOpen ? (
                            <SpanLib
                                className="whitespace-nowrap overflow-hidden"
                                style={{animation: "fadeIn 0.15s ease 0.15s both"}}
                            >
                                © {new Date().getFullYear()} Députédex
                            </SpanLib>
                        ) : (
                            <SpanLib>©</SpanLib>
                        )}
                    </Link>
                </TooltipLib>
            </aside>

            {/* Backdrop mobile : un clic à côté du menu le ferme (vrai bouton, nommé pour les lecteurs d'écran). */}
            {isMobile === true && isOpen && (
                <button
                    type="button"
                    aria-label="Fermer le menu"
                    className="lg:hidden fixed inset-0 z-40 cursor-default bg-transparent border-0 p-0"
                    onClick={toggle}
                />
            )}

            {/* Spacer desktop */}
            <div className={`hidden lg:block shrink-0 transition-[width] duration-300 ${isOpen ? "w-56" : "w-14"}`}/>
        </>
    );
}