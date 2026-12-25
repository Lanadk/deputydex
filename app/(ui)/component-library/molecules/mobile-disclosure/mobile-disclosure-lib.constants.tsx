import React from "react";
import { MobileDisclosureLib } from "@/app/(ui)/component-library/molecules/mobile-disclosure/mobile-disclosure-lib";

export const getMobileDisclosureSections = () => [
    {
        title: "Replié sous 1024 px, ouvert au-delà",
        code: `<MobileDisclosureLib><p>Le détail…</p></MobileDisclosureLib>`,
        component: <MobileDisclosureLib><p className="pt-2 text-sm">Le détail, visible d&apos;emblée sur grand écran.</p></MobileDisclosureLib>,
    },
];
