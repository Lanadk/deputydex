import React from "react";
import Image from "next/image";
import { Share, SquarePlus } from "lucide-react";
import { InstallPromptLib } from "@/app/(ui)/component-library/molecules/install-prompt/install-prompt-lib";
import { DeviceFrameLib } from "@/app/(ui)/component-library/molecules/device-frame/device-frame-lib";

const CODE_IPHONE = `<InstallPromptLib
  icon={<Image src="/icons/icon-192.png" alt="" width={52} height={52} />}
  title="Installer Mon application"
  description="Ouvrez-le depuis votre écran d'accueil, en plein écran, comme une application."
  steps={[
    <>Touchez <Share className="install-prompt-lib__ui-icon" /><strong>Partager</strong></>,
    <>Choisissez <SquarePlus className="install-prompt-lib__ui-icon" /><strong>Sur l'écran d'accueil</strong></>,
    <>Touchez <strong>Ajouter</strong>, en haut à droite</>,
  ]}
  pointsDown
  onDismiss={dismiss}
/>
`;

const CODE_ANDROID = `<InstallPromptLib
  icon={<Image src="/icons/icon-192.png" alt="" width={52} height={52} />}
  title="Installer Mon application"
  description="Ouvrez-le depuis votre écran d'accueil, en plein écran, comme une application."
  action={{ label: "Installer l'application", onClick: install }}
  onDismiss={dismiss}
/>
`;

const icon = <Image src="/icons/icon-192.png" alt="" width={52} height={52} />;
const description = "Ouvrez-le depuis votre écran d'accueil, en plein écran, comme une application.";
const noop = () => {};
const uiIcon = "install-prompt-lib__ui-icon";

const IPHONE_STEPS: React.ReactNode[] = [
    <>Touchez <Share className={uiIcon} aria-hidden="true" /><strong>Partager</strong> (dans le menu <strong>⋯</strong> s&apos;il n&apos;est pas visible)</>,
    <>Choisissez <SquarePlus className={uiIcon} aria-hidden="true" /><strong>Sur l&apos;écran d&apos;accueil</strong></>,
    <>Touchez <strong>Ajouter</strong>, en haut à droite</>,
];

/** Le bandeau tel qu'il apparaît sur le site : en bas de l'écran, au-dessus de la page. */
const OnPhone = ({ children }: { children: React.ReactNode }) => (
    <DeviceFrameLib device="phone" style={{ "--device-width": "340px" } as React.CSSProperties}>
        <div className="relative flex h-full min-h-[600px] flex-col gap-3 p-4">
            <p className="text-lg font-bold">Articles</p>
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-lg border border-main bg-surface-2 p-3 text-sm">Article {i}</div>
            ))}
            <div className="absolute inset-x-0 bottom-0 px-2 pb-3">{children}</div>
        </div>
    </DeviceFrameLib>
);

export const getInstallPromptSections = () => [
    {
        title: "Mode iPhone — étapes numérotées, flèche vers la barre de Safari",
        code: CODE_IPHONE,
        component: (
            <OnPhone>
                <InstallPromptLib icon={icon} title="Installer Mon application" description={description} steps={IPHONE_STEPS} pointsDown onDismiss={noop} />
            </OnPhone>
        ),
    },
    {
        title: "Mode Android — le navigateur installe en un geste",
        code: CODE_ANDROID,
        component: (
            <OnPhone>
                <InstallPromptLib
                    icon={icon}
                    title="Installer Mon application"
                    description={description}
                    action={{ label: "Installer l'application", onClick: noop }}
                    onDismiss={noop}
                />
            </OnPhone>
        ),
    },
];
