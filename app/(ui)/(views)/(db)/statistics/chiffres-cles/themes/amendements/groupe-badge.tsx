import { GroupCell } from "@/app/(ui)/components/groups/group-cell";

/** Pastille aux couleurs du groupe, qui mène à sa fiche. */
export const groupeBadge = (code: string | null) => (code ? <GroupCell code={code} /> : "—");
