import React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { mockMatchMedia } from "@/app/(ui)/component-library/_core/hooks/match-media.mock";
import { InstallPrompt } from "@/app/(ui)/components/pwa/install-prompt";
import { INSTALL_PROMPT_DELAY_MS, INSTALL_PROMPT_STORAGE_KEY } from "@/app/(ui)/components/pwa/install-prompt.rules";

const mockUsePathname = jest.fn(() => "/");
jest.mock("next/navigation", () => ({ usePathname: () => mockUsePathname() }));

const SAFARI_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
const CHROME_ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36";
const DAY = 24 * 60 * 60 * 1000;
const PHONE_WIDTH = 390;

const setUserAgent = (value: string) => Object.defineProperty(window.navigator, "userAgent", { value, configurable: true });

const banner = () => screen.queryByRole("region", { name: "Installer DéputéDex" });

/** Rend le composant puis simule une 2e page vue. */
function renderAfterTwoPages() {
    const view = render(<InstallPrompt />);
    mockUsePathname.mockReturnValue("/deputes");
    view.rerender(<InstallPrompt />);
    return view;
}

function fireBeforeInstallPrompt(outcome: "accepted" | "dismissed") {
    const event = new Event("beforeinstallprompt", { cancelable: true });
    const prompt = jest.fn(() => Promise.resolve());
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome }) });
    act(() => { window.dispatchEvent(event); });
    return { event, prompt };
}

beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
    window.localStorage.clear();
    mockMatchMedia(PHONE_WIDTH);
    setUserAgent(SAFARI_IPHONE);
});

describe("InstallPrompt — iPhone (Safari)", () => {
    it("pas dès la première page", () => {
        render(<InstallPrompt />);
        expect(banner()).not.toBeInTheDocument();
    });

    it("à la 2e page vue : instructions, sans bouton d'installation", () => {
        renderAfterTwoPages();
        expect(banner()).toHaveTextContent("Sur l'écran d'accueil");
        expect(screen.queryByRole("button", { name: "Installer l'application" })).not.toBeInTheDocument();
    });

    it("après 30 secondes sur la première page", () => {
        jest.useFakeTimers();
        try {
            render(<InstallPrompt />);
            act(() => { jest.advanceTimersByTime(INSTALL_PROMPT_DELAY_MS); });
            expect(banner()).toBeInTheDocument();
        } finally {
            jest.useRealTimers();
        }
    });

    it("« Plus tard » : masqué, et seule la date de fermeture est enregistrée", async () => {
        renderAfterTwoPages();
        await userEvent.click(screen.getByRole("button", { name: "Plus tard" }));

        expect(banner()).not.toBeInTheDocument();
        expect(Object.keys(window.localStorage)).toEqual([INSTALL_PROMPT_STORAGE_KEY]);
        expect(Number(window.localStorage.getItem(INSTALL_PROMPT_STORAGE_KEY))).toBeGreaterThan(0);
    });

    it("fermé il y a 4 jours : masqué ; il y a 6 jours : reproposé", () => {
        window.localStorage.setItem(INSTALL_PROMPT_STORAGE_KEY, String(Date.now() - 4 * DAY));
        const recent = renderAfterTwoPages();
        expect(banner()).not.toBeInTheDocument();
        recent.unmount();

        mockUsePathname.mockReturnValue("/");
        window.localStorage.setItem(INSTALL_PROMPT_STORAGE_KEY, String(Date.now() - 6 * DAY));
        renderAfterTwoPages();
        expect(banner()).toBeInTheDocument();
    });

    it("sur tablette ou ordinateur : jamais", () => {
        mockMatchMedia(1280);
        renderAfterTwoPages();
        expect(banner()).not.toBeInTheDocument();
    });

    it("déjà ouvert depuis l'écran d'accueil : jamais", () => {
        Object.defineProperty(window.navigator, "standalone", { value: true, configurable: true });
        try {
            renderAfterTwoPages();
            expect(banner()).not.toBeInTheDocument();
        } finally {
            Object.defineProperty(window.navigator, "standalone", { value: undefined, configurable: true });
        }
    });
});

describe("InstallPrompt — Android (Chrome)", () => {
    beforeEach(() => setUserAgent(CHROME_ANDROID));

    it("sans événement d'installation du navigateur : rien", () => {
        renderAfterTwoPages();
        expect(banner()).not.toBeInTheDocument();
    });

    it("remplace le bandeau du navigateur, puis ouvre sa fenêtre d'installation", async () => {
        renderAfterTwoPages();
        const { event, prompt } = fireBeforeInstallPrompt("accepted");
        expect(event.defaultPrevented).toBe(true);

        await userEvent.click(screen.getByRole("button", { name: "Installer l'application" }));
        expect(prompt).toHaveBeenCalledTimes(1);
        expect(banner()).not.toBeInTheDocument();
        expect(window.localStorage.getItem(INSTALL_PROMPT_STORAGE_KEY)).toBeNull();
    });

    it("installation refusée dans la fenêtre du navigateur : en pause 5 jours", async () => {
        renderAfterTwoPages();
        fireBeforeInstallPrompt("dismissed");

        await userEvent.click(screen.getByRole("button", { name: "Installer l'application" }));
        expect(window.localStorage.getItem(INSTALL_PROMPT_STORAGE_KEY)).not.toBeNull();

        fireBeforeInstallPrompt("dismissed");
        expect(banner()).not.toBeInTheDocument();
    });
});
