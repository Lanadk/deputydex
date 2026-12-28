/** Prototype local : sans `ASSISTANT_ENABLED=true`, la page, son API et le lien vers elles n'existent pas. */
export const isAssistantEnabled = () => process.env.ASSISTANT_ENABLED === "true";
