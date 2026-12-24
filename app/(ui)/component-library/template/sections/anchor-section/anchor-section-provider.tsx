"use client";

import React, { createContext, useContext, useRef, useState } from "react";

type AnchorSectionContextType = {
    activeId: string;
    setActiveId: React.Dispatch<React.SetStateAction<string>>;
    /** Entrée choisie au clic : elle reste surlignée tant qu'on ne défile pas soi-même. */
    pinnedRef: React.RefObject<string | null>;
};

const AnchorSectionContext = createContext<AnchorSectionContextType>({
    activeId: "",
    setActiveId: () => {},
    pinnedRef: { current: null },
});

export function AnchorSectionProvider({
                                          initialId,
                                          children,
                                      }: {
    initialId?: string;
    children: React.ReactNode;
}) {
    const [activeId, setActiveId] = useState<string>(initialId ?? "");

    const pinnedRef = useRef<string | null>(null);

    return (
        <AnchorSectionContext.Provider value={{ activeId, setActiveId, pinnedRef }}>
            {children}
        </AnchorSectionContext.Provider>
    );
}

export const useAnchorSection = () => useContext(AnchorSectionContext);