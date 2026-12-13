import {
    type InstallPromptState,
    isIosSafari,
    isSnoozed,
    parseDismissedAt,
    shouldShowInstallPrompt,
} from "@/app/(ui)/components/pwa/install-prompt.rules";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 13);

const SAFARI_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const CHROME_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/138.0.0.0 Mobile/15E148 Safari/604.1";
const INSTAGRAM_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 380.0.0.0";
const CHROME_ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36";
const SAFARI_MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";

const READY: InstallPromptState = {
    platform: "ios-safari",
    isPhone: true,
    isStandalone: false,
    dismissedAt: null,
    pagesViewed: 2,
    delayElapsed: false,
    now: NOW,
};

describe("isSnoozed", () => {
    it("jamais fermé : pas en pause", () => {
        expect(isSnoozed(null, NOW)).toBe(false);
    });

    it.each([
        [0, true],
        [4, true],
        [4.99, true],
        [5, false],
        [6, false],
    ])("fermé il y a %s jours : en pause = %s", (days, expected) => {
        expect(isSnoozed(NOW - days * DAY, NOW)).toBe(expected);
    });
});

describe("parseDismissedAt", () => {
    it.each([
        [null, null],
        ["", null],
        ["abc", null],
        ["-5", null],
        [String(NOW), NOW],
    ])("%p → %p", (raw, expected) => {
        expect(parseDismissedAt(raw)).toBe(expected);
    });
});

describe("isIosSafari", () => {
    it.each([
        ["Safari sur iPhone", SAFARI_IPHONE, true],
        ["Chrome sur iPhone", CHROME_IPHONE, false],
        ["navigateur intégré d'Instagram", INSTAGRAM_IPHONE, false],
        ["Chrome sur Android", CHROME_ANDROID, false],
        ["Safari sur Mac", SAFARI_MAC, false],
    ])("%s → %s", (_, userAgent, expected) => {
        expect(isIosSafari(userAgent)).toBe(expected);
    });
});

describe("shouldShowInstallPrompt", () => {
    it("téléphone, navigateur compatible, 2 pages vues : affiché", () => {
        expect(shouldShowInstallPrompt(READY)).toBe(true);
    });

    it("une seule page, mais 30 secondes passées : affiché", () => {
        expect(shouldShowInstallPrompt({ ...READY, pagesViewed: 1, delayElapsed: true })).toBe(true);
    });

    it("installation en un geste (Android) : affiché aussi", () => {
        expect(shouldShowInstallPrompt({ ...READY, platform: "one-tap" })).toBe(true);
    });

    it.each<[string, Partial<InstallPromptState>]>([
        ["première page, moins de 30 secondes", { pagesViewed: 1, delayElapsed: false }],
        ["navigateur qui ne sait pas installer", { platform: null }],
        ["tablette ou ordinateur", { isPhone: false }],
        ["largeur pas encore connue", { isPhone: null }],
        ["déjà ouvert depuis l'écran d'accueil", { isStandalone: true }],
        ["fermé il y a 4 jours", { dismissedAt: NOW - 4 * DAY }],
    ])("%s : masqué", (_, override) => {
        expect(shouldShowInstallPrompt({ ...READY, ...override })).toBe(false);
    });

    it("fermé il y a 6 jours : reproposé", () => {
        expect(shouldShowInstallPrompt({ ...READY, dismissedAt: NOW - 6 * DAY })).toBe(true);
    });
});
