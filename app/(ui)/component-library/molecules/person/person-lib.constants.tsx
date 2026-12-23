import React from "react";
import { PersonLib, PersonListLib } from "@/app/(ui)/component-library/molecules/person/person-lib";

const people = [
    { id: "1", name: "Alice Martin", tag: "Design", tagColor: "var(--lana-chart-1)" },
    { id: "2", name: "Bruno Petit", tag: "Support", tagColor: "var(--lana-chart-2)" },
    { id: "3", name: "Chloé Roux" },
];

export const getPersonSections = () => [
    {
        title: "Une personne",
        code: `<PersonLib name="Alice Martin" tag="Design" tagColor="var(--lana-chart-1)" />`,
        component: <PersonLib name="Alice Martin" tag="Design" tagColor="var(--lana-chart-1)" />,
    },
    {
        title: "Une liste, côte à côte",
        code: `<PersonListLib ariaLabel="Équipe" people={people} />`,
        component: <PersonListLib ariaLabel="Équipe" people={people} />,
    },
];
