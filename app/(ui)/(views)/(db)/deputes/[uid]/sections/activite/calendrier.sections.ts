import { TITRES_GRAPHIQUES } from "@/app/(ui)/components/methodologie/titres-graphiques";
import { CalendarDays } from "lucide-react";
import { deputesGateway } from "@/app/(ui)/gateways/deputes/deputes.gateway";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { RegistryEntry, ActivityCalendarConfig } from "@/app/(ui)/section-engine";
import type { DeputeParams } from "@/app/(ui)/(views)/(db)/deputes/[uid]/sections/depute-params.types";

const ACTIVITY_CALENDARS = {
    "depute-activity-calendar": { displayType: "tooltip-and-href", title: TITRES_GRAPHIQUES["calendrier-activite"] },
} satisfies Record<string, RegistryEntry<ActivityCalendarConfig>>;

const activityCalendar = makeRegistryHelper(ACTIVITY_CALENDARS, "ActivityCalendarConfig");

export const DEPUTE_CALENDRIER_ACTIVITE_SECTION = defineSection({
    id: "activite-calendrier",
    label: "Calendrier d'activité",
    icon: CalendarDays,
    description: "Jours d'activité du député sur cette législature : votes, amendements déposés ou co-signés",
    cols: 4,
    lazy: true,
    fetch: async ({ uid, legislature }: DeputeParams) => ({
        "depute-activity-calendar": {
            data: await deputesGateway.getDeputeActivityCalendar(uid, legislature),
        },
    }),
    actions: {
        onActivityClick: async ({ date, uid, legislature }) =>
            deputesGateway.getDeputeActivityCalendarDetails(uid, legislature, date),
    },
    blocks: [
        { type: "activity-calendar", colSpan: 4, config: activityCalendar("depute-activity-calendar"), comprendre: "calendrier-activite" },
    ],
});
