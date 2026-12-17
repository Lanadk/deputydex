"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Share, SquarePlus } from "lucide-react";
import { InstallPromptLib } from "@/app/(ui)/component-library/molecules/install-prompt/install-prompt-lib";
import { useBreakpoint } from "@/app/(ui)/component-library/_core/hooks/use-breakpoint";
import { APP_NAME } from "@/app/_shared/seo/seo.config";
import { useMediaQuery } from "@/app/(ui)/component-library/_core/hooks/use-media-query";
import {
    INSTALL_PROMPT_DELAY_MS,
    INSTALL_PROMPT_STORAGE_KEY,
    type InstallPlatform,
    isIosSafari,
    parseDismissedAt,
    shouldShowInstallPrompt,
} from "@/app/(ui)/components/pwa/install-prompt.rules";

/** Événement de Chrome et de ses dérivés, absent des types du DOM. */
interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subscribeNever = () => () => {};

const uiIcon = "install-prompt-lib__ui-icon";

/** Libellés de Safari en français ; depuis iOS 26, Partager peut être rangé dans le menu ⋯. */
const IOS_SAFARI_STEPS: React.ReactNode[] = [
    <>Touchez <Share className={uiIcon} aria-hidden="true" /><strong>Partager</strong> (dans le menu <strong>⋯</strong> s&apos;il n&apos;est pas visible)</>,
    <>Choisissez <SquarePlus className={uiIcon} aria-hidden="true" /><strong>Sur l&apos;écran d&apos;accueil</strong></>,
    <>Touchez <strong>Ajouter</strong>, en haut à droite</>,
];

function readDismissedAt(): number | null {
    if (typeof window === "undefined") return null;
    try {
        return parseDismissedAt(window.localStorage.getItem(INSTALL_PROMPT_STORAGE_KEY));
    } catch {
        return null;
    }
}

function writeDismissedAt(value: number): void {
    try {
        window.localStorage.setItem(INSTALL_PROMPT_STORAGE_KEY, String(value));
    } catch {
        // Stockage refusé (navigation privée stricte) : le bandeau reviendra à la prochaine visite.
    }
}

/**
 * Propose, sur téléphone, d'ajouter l'application à l'écran d'accueil. Règles d'affichage :
 * `install-prompt.rules.ts`. À poser une fois, dans le layout racine.
 */
export function InstallPrompt() {
    const pathname = usePathname();
    const breakpoint = useBreakpoint();
    const isPhone = breakpoint === null ? null : breakpoint === "phone";
    const isStandaloneDisplay = useMediaQuery("(display-mode: standalone)") === true;
    const isIosStandalone = useSyncExternalStore(
        subscribeNever,
        () => (navigator as Navigator & { standalone?: boolean }).standalone === true,
        () => false,
    );
    const iosSafari = useSyncExternalStore(subscribeNever, () => isIosSafari(navigator.userAgent), () => false);

    const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
    const [dismissedAt, setDismissedAt] = useState<number | null>(readDismissedAt);
    const [now] = useState(() => Date.now());
    const [delayElapsed, setDelayElapsed] = useState(false);
    const [visitedPaths, setVisitedPaths] = useState<string[]>([]);

    // Pages distinctes vues pendant cette visite, en mémoire seulement.
    if (!visitedPaths.includes(pathname)) setVisitedPaths([...visitedPaths, pathname]);

    useEffect(() => {
        const timer = setTimeout(() => setDelayElapsed(true), INSTALL_PROMPT_DELAY_MS);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        const onBeforeInstallPrompt = (event: Event) => {
            // Remplace le bandeau du navigateur par le nôtre, montré quand nos règles le permettent.
            event.preventDefault();
            setInstallEvent(event as BeforeInstallPromptEvent);
        };
        const onInstalled = () => setInstallEvent(null);
        window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
        window.addEventListener("appinstalled", onInstalled);
        return () => {
            window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    const platform: InstallPlatform | null = installEvent ? "one-tap" : iosSafari ? "ios-safari" : null;

    const visible = shouldShowInstallPrompt({
        platform,
        isPhone,
        isStandalone: isStandaloneDisplay || isIosStandalone,
        dismissedAt,
        pagesViewed: visitedPaths.length,
        delayElapsed,
        now,
    });

    if (!visible) return null;

    const dismiss = () => {
        const at = Date.now();
        writeDismissedAt(at);
        setDismissedAt(at);
    };

    const install = async () => {
        if (!installEvent) return;
        // Un événement ne sert qu'une fois : le navigateur en renverra un si l'app n'est pas installée.
        setInstallEvent(null);
        await installEvent.prompt();
        const { outcome } = await installEvent.userChoice;
        if (outcome === "dismissed") dismiss();
    };

    return (
        // z-30 : sous le menu mobile et son voile (z-40, z-50), qui le recouvrent une fois ouverts.
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <InstallPromptLib
                icon={<Image src="/icons/icon-192.png" alt="" width={52} height={52} />}
                title={`Installer ${APP_NAME}`}
                description="Ouvrez-le depuis votre écran d'accueil, en plein écran, comme une application."
                steps={platform === "ios-safari" ? IOS_SAFARI_STEPS : undefined}
                pointsDown={platform === "ios-safari"}
                action={platform === "one-tap" ? { label: "Installer l'application", onClick: () => void install() } : undefined}
                onDismiss={dismiss}
            />
        </div>
    );
}
