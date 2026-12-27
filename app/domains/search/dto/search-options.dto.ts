/** Les choix des filtres « groupe » et « député ». */
export interface SearchOptionsDTO {
    groups: { id: string; label: string; codes: string[] }[];
    deputies: { uid: string; name: string; groupCodes: string[] }[];
}
