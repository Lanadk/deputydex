"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { DeputydexUIProvider } from "@lanadk/deputydex-ui";

/** Donne aux cartes de député et de groupe les liens et les images de Next, et l'emblème du site. */
export function ParliamentUIProvider({ children }: { children: React.ReactNode }) {
    return <DeputydexUIProvider Link={Link} Image={Image} emblemSrc="/assets/imgs/ASS.svg">{children}</DeputydexUIProvider>;
}
