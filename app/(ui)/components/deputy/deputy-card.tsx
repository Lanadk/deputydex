"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { PHOTO_DEPUTE } from "@/app/(ui)/_shared/image/photo-depute";
import { CardBody, CardContainer, CardItem } from "@/app/(ui)/component-library/external/3d-card/3d-card";
import {getCanonicalGroupCode, getGroupCardTheme} from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";
import {CardHoloOverlay} from "@/app/(ui)/components/holo-effect/card-holo-overlay";

const HexRF = ({ cx, cy, size }: { cx: number; cy: number; size: number }) => {
    const s = size / 220;
    const tx = cx - size / 2;
    const ty = cy - size / 2;

    return (
        <g transform={`translate(${tx},${ty}) scale(${s})`}>
            <path d="M110 18 L186 62 L186 158 L110 202 L34 158 L34 62 Z" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="6" />
            <path d="M110 28 L178 66 L178 154 L110 192 L42 154 L42 66 Z" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="3" />
            <path d="M110 34 L171 70 L171 150 L110 186 L49 150 L49 70 Z" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="2" />
            <path d="M110 44 L164 76 L164 144 L110 176 L56 144 L56 76 Z" fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="1" />
            <text
                x="110"
                y="132"
                fontSize="64"
                textAnchor="middle"
                fontFamily="Arial, Helvetica, sans-serif"
                fontWeight="800"
                fill="currentColor"
                fillOpacity=".35"
            >
                RF
            </text>
        </g>
    );
};

interface DeputyCardProps {
    uid: string;
    nom: string;
    groupe: string;
    image: string;
    role?: string | null;
}

export default function DeputyCard({
                                       uid,
                                       nom,
                                       groupe,
                                       image,
                                       role,
                                   }: DeputyCardProps) {

    const groupTheme = getGroupCardTheme(getCanonicalGroupCode(groupe));

    return (
        <Link href={`/deputes/${uid}`}>
        <CardContainer>
            <CardBody
                className="deputy-card-shell card-holo-host relative group/card w-full aspect-5/7 rounded-xl p-3 cursor-pointer flex flex-col justify-between"
                style={{
                    border: `4px solid ${groupTheme.border}`,
                    background: `linear-gradient(135deg, ${groupTheme.holo[0]} 0%, ${groupTheme.holo[1]} 50%, ${groupTheme.holo[2]} 100%)`,
                }}
            >
                <CardHoloOverlay/>
                <CardItem translateZ="0" className="deputy-card-nameplate-text absolute inset-0 w-full h-full pointer-events-none">
                    <svg viewBox="0 0 192 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                        <HexRF cx={96} cy={140} size={220} />
                    </svg>
                </CardItem>

                <CardItem
                    translateZ="50"
                    className="font-bold w-full text-center rounded-lg z-10 py-1 px-2"
                    style={{
                        background: `linear-gradient(90deg, ${groupTheme.bg[0]}, ${groupTheme.bg[1]}, ${groupTheme.bg[2]})`,
                        color: groupTheme.text,
                    }}
                >
                    {groupe}
                </CardItem>

                <CardItem translateZ="100" className="w-full flex-1 flex items-center justify-center py-2 z-10">
                    <div className="w-3/4 aspect-3/4">
                        {image && (
                            <Image
                                src={image}
                                alt={nom}
                                {...PHOTO_DEPUTE}
                                className="w-full h-full object-contain"
                            />
                        )}
                    </div>
                </CardItem>

                <CardItem translateZ={50} className="w-full text-center z-10 pb-1">
                    <p className="deputy-card-nameplate-text font-bold text-xs leading-tight truncate w-full">
                        {nom}
                    </p>
                    <p className="deputy-card-nameplate-muted text-xs mt-0.5 truncate">
                        {role ?? "Député"}
                    </p>
                </CardItem>
            </CardBody>
        </CardContainer>
        </Link>
    );
}