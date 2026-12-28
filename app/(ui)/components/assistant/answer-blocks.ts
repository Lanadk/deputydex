const ITEM = /^\s*(?:[-*•]|\d+\.)\s+/;
const ROW = /^\s*\|(.*)\|\s*$/;
/** La ligne « |---|:--| » sous l'en-tête d'un tableau. */
const RULE = /^[\s|:-]+$/;

export type AnswerBlock =
    | { kind: "paragraph" | "list"; lines: string[] }
    | { kind: "table"; rows: string[][] };

/** Les lignes qui se suivent, réunies en paragraphes, en listes ou en tableaux. */
export function toBlocks(text: string): AnswerBlock[] {
    const blocks: AnswerBlock[] = [];
    let afterBlank = true;
    for (const line of text.split("\n")) {
        if (!line.trim()) {
            afterBlank = true;
            continue;
        }
        const last = blocks.at(-1);
        const [, row] = ROW.exec(line) ?? [];
        if (row !== undefined) {
            const cells = row.split("|").map((cell) => cell.trim());
            if (last?.kind !== "table") blocks.push({ kind: "table", rows: [cells] });
            else if (!RULE.test(line)) last.rows.push(cells);
        } else {
            const kind = ITEM.test(line) ? "list" : "paragraph";
            const content = line.replace(ITEM, "");
            // Une ligne vide entre deux puces ne coupe pas la liste.
            if (last?.kind === kind && (kind === "list" || !afterBlank)) last.lines.push(content);
            else blocks.push({ kind, lines: [content] });
        }
        afterBlank = false;
    }
    return blocks;
}