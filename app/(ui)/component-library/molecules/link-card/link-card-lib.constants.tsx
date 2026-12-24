import React from "react";
import { LinkCardLib } from "@/app/(ui)/component-library/molecules/link-card/link-card-lib";
import { PersonLib } from "@/app/(ui)/component-library/molecules/person/person-lib";
import { BadgeLib } from "@/app/(ui)/component-library/atoms/badge/badge-lib";

export const getLinkCardSections = () => [
    {
        title: "Titre et description",
        code: `<LinkCardLib href="#" title="Livraisons" description="128 commandes" />`,
        component: <LinkCardLib href="#" title="Livraisons" description="128 commandes" />,
    },
    {
        title: "Avec une personne et un pied",
        code: `<LinkCardLib href="#" title="Retard de livraison" subtitle="12 mars"
  media={<PersonLib name="Alice Martin" />} footer={<BadgeLib text="Traitée" />} action="Lire" />`,
        component: (
            <LinkCardLib
                href="#"
                title="Retard de livraison"
                subtitle="12 mars"
                media={<PersonLib name="Alice Martin" />}
                footer={<BadgeLib text="Traitée" variant="primary" />}
                action="Lire"
            />
        ),
    },
];
