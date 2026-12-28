import { ok, type Result } from "@/app/_shared/result-pattern/result";

export type ToolResult = Result<{ content: Record<string, unknown>; failed: boolean }, "DB_ERROR">;

export const done = (content: Record<string, unknown>): ToolResult => ok({ content, failed: false });

/** Appel impossible : le modèle reçoit l'explication et corrige. */
export const refused = (...problems: string[]): ToolResult => ok({ content: { erreurs: problems }, failed: true });
