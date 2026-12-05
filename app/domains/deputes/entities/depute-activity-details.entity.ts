import { ActivityDetailLinkColumns } from "@/app/domains/activity/activity-detail-links";
import { ActivityDetailMeta } from "@/app/domains/activity/activity-detail-meta";

export type DeputeActivityDetailsEntity = ActivityDetailLinkColumns & {
    activity_date: Date;
    domain: string;
    ref_id: string;
    meta: ActivityDetailMeta;
};
