import {CalendarDays} from "lucide-react";
import { defineSection, makeRegistryHelper } from "@/app/(ui)/section-engine";
import type { ActivityCalendarConfig, RegistryEntry } from "@/app/(ui)/section-engine";
import {groupesGateway} from "@/app/(ui)/gateways/groupes/groupes.gateway";
import type {GroupeParams} from "@/app/(ui)/(views)/(db)/groupes/[code]/sections/groupe-params.types";

const ACTIVITY_CALENDARS = {
    'groupe-activity-calendar': {displayType: 'tooltip-and-href'}
} satisfies Record<string, RegistryEntry<ActivityCalendarConfig>>;

const activityCalendar = makeRegistryHelper(ACTIVITY_CALENDARS, "ActivityCalendarConfig");

export const GROUPE_ACTIVITE_SECTION = defineSection({
    id: 'groupe-activity',
    label: 'Activité du groupe',
    icon: CalendarDays,
    description: "Consulter l'activité du groupe parlementaire sur la derniere année",
    cols: 4,
    lazy: true,
    fetch: async ({ code, legislature }: GroupeParams) => {
        const data = await groupesGateway.getGroupeActivityCalendar(
            code,
            legislature
        );

        return {
            'groupe-activity-calendar': {
                data,
            },
        };
    },
    actions: {
        onActivityClick: async ({ date, code, legislature }) => {
            return groupesGateway.getGroupeActivityCalendarDetails(
                code,
                legislature,
                date
            );
        }
    },
    blocks: [
        {
            type: 'activity-calendar',
            colSpan: 4,
            config: activityCalendar('groupe-activity-calendar')
        }
    ],
});
