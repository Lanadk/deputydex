"use client"

import { AvatarLib } from "@/app/(ui)/component-library/atoms/badge-avatar/avatar-picture-lib";

export const AVATAR_CODE_SIZES = `<div className="flex gap-6 items-center">
    <AvatarLib
        src="/nico.svg"
        name="Alice Martin"
        size="small"
    />
    <AvatarLib
        src="/nico.svg"
        name="Bruno Petit"
        size="medium"
    />
    <AvatarLib
        src="/nico.svg"
        name="Chloé Durand"
        size="large"
    />
</div>`;

export const AVATAR_CODE_PICTURE = `<div className="flex gap-8">
  <AvatarLib name="David Leroy" size="picture" />
  <AvatarLib 
    src="https://hostname.domain/monimage"
    name="Emma Moreau" 
    size="picture" 
  />
</div>`;

export const AVATAR_CODE_WITH_IMAGE = `<AvatarLib
  src="https://hostname.domain/monimage"
  name="Jeanne Exemple"
  size="medium"
/>`;

export const AVATAR_CODE_WITHOUT_IMAGE = `<div className="flex gap-4">
  <AvatarLib name="Farid Simon" size="medium" />
  <AvatarLib name="Gaëlle Laurent" size="medium" />
  <AvatarLib name="Emma Moreau" size="medium" />
</div>`;

export const AVATAR_CODE_BROKEN_IMAGE = `<AvatarLib
  src=""
  name="Hugo Michel"
  size="medium"
/>`;

export const AVATAR_CODE_USE_CASE = `<div className="space-y-3">
  <div className="flex items-center gap-3">
    <AvatarLib name="David Leroy" size="medium" />
    <div>
      <p className="font-semibold">David Leroy</p>
      <p className="text-sm opacity-70">Design • Lyon</p>
    </div>
  </div>
  {/* Répéter pour les autres personnes */}
</div>`;

export const getAvatarSections = () => [
    {
        title: "Sizes",
        code: AVATAR_CODE_SIZES,
        component: (
            <div className="flex gap-6 items-center">
                <AvatarLib
                    src="/nico.svg"
                    name="Alice Martin"
                    size="small"
                />
                <AvatarLib
                    src="/nico.svg"
                    name="Bruno Petit"
                    size="medium"
                />
                <AvatarLib
                    src="/nico.svg"
                    name="Chloé Durand"
                    size="large"
                />
            </div>
        )
    },
    {
        title: "Picture (format profil)",
        code: AVATAR_CODE_PICTURE,
        component: (
            <div className="flex gap-8 items-start">
                <AvatarLib
                    src="/nico.svg"
                    name="David Leroy"
                    size="picture"
                />
            </div>
        )
    },
    {
        title: "Avec image",
        code: AVATAR_CODE_WITH_IMAGE,
        component: (
            <AvatarLib
                src="/nico.svg"
                name="Jeanne Exemple"
                size="medium"
            />
        )
    },
    {
        title: "Sans image (initiales)",
        code: AVATAR_CODE_WITHOUT_IMAGE,
        component: (
            <div className="flex gap-4">
                <AvatarLib
                    name="Farid Simon"
                    size="medium"
                />
                <AvatarLib
                    name="Gaëlle Laurent"
                    size="medium"
                />
                <AvatarLib
                    name="Emma Moreau"
                    size="medium"
                />
            </div>
        )
    },
    {
        title: "Image cassée (fallback auto)",
        code: AVATAR_CODE_BROKEN_IMAGE,
        component: (
            <AvatarLib
                name="Hugo Michel"
                size="medium"
            />
        )
    },
    {
        title: "Cas d'usage (liste de personnes)",
        code: AVATAR_CODE_USE_CASE,
        component: (
            <div className="space-y-3">
                <div className="flex items-center gap-3">
                    <AvatarLib
                        src="/nico.svg"
                        name="David Leroy"
                        size="medium"
                    />
                    <div>
                        <p className="font-semibold">David Leroy</p>
                        <p className="text-sm opacity-70">Design • Lyon</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <AvatarLib
                        src="/nico.svg"
                        name="Inès Garcia"
                        size="medium"
                    />
                    <div>
                        <p className="font-semibold">Inès Garcia</p>
                        <p className="text-sm opacity-70">Produit • Lille</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <AvatarLib
                        src="/nico.svg"
                        name="Julien Roux"
                        size="medium"
                    />
                    <div>
                        <p className="font-semibold">Julien Roux</p>
                        <p className="text-sm opacity-70">Marketing • Nice</p>
                    </div>
                </div>
            </div>
        )
    }
];