import React from "react";
import { render, waitFor } from "@testing-library/react";
import { ThemeColorSync } from "@/app/(ui)/components/pwa/theme-color-sync";

const themeColor = () => document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content;

describe("ThemeColorSync", () => {
    afterEach(() => {
        document.documentElement.className = "";
        document.documentElement.style.removeProperty("--surface-2");
        document.querySelector('meta[name="theme-color"]')?.remove();
    });

    it("reprend la couleur du bandeau, puis la suit au changement de thème", async () => {
        document.documentElement.style.setProperty("--surface-2", "#ffffff");
        render(<ThemeColorSync />);
        expect(themeColor()).toBe("#ffffff");

        document.documentElement.style.setProperty("--surface-2", "#2b5aa6");
        document.documentElement.className = "dark";
        await waitFor(() => expect(themeColor()).toBe("#2b5aa6"));
    });
});
