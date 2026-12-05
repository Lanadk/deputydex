import { ActivityDetailLinksDTO } from "@/app/domains/activity/activity-detail-links";
import { ActivityDetailMeta } from "@/app/domains/activity/activity-detail-meta";

export type GroupeActivityDetailsDTO = ActivityDetailLinksDTO & {
    date: string;
    domain: 'vote' | 'scrutin' | 'amendement' | 'amendement_co';
    refId: string;
    meta: ActivityDetailMeta;
};
