import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";

// react-syntax-highlighter (styles en ESM) : le code est rendu tel quel.
jest.mock("react-syntax-highlighter", () => ({
    Prism: ({ children }: { children: string }) => <pre>{children}</pre>,
}));
jest.mock("react-syntax-highlighter/dist/esm/styles/prism", () => ({ vscDarkPlus: {} }));

import { CodeBlockLib } from "@/app/(ui)/component-library/molecules/code-block/code-block-lib";
import { LanaUIProvider } from "@/app/(ui)/component-library/_core/i18n/lana-ui-provider";

describe("CodeBlockLib", () => {
    it("aperçu toujours visible, code affiché puis masqué au clic", () => {
        const { container } = render(<CodeBlockLib code="<Exemple />" className="ici"><span>Aperçu</span></CodeBlockLib>);
        expect(container.firstElementChild).toHaveClass("rounded-lg", "ici");
        expect(screen.getByText("Aperçu")).toBeInTheDocument();
        expect(screen.queryByText("<Exemple />")).toBeNull();

        fireEvent.click(screen.getByText("▶ Show Code"));
        expect(screen.getByText("<Exemple />")).toBeInTheDocument();

        fireEvent.click(screen.getByText("▼ Hide Code"));
        expect(screen.queryByText("<Exemple />")).toBeNull();
    });

    it("libellés du provider", () => {
        render(
            <LanaUIProvider labels={{ codeBlock: { show: "Voir le code", hide: "Masquer le code" } }}>
                <CodeBlockLib code="x">{null}</CodeBlockLib>
            </LanaUIProvider>,
        );
        fireEvent.click(screen.getByText("Voir le code"));
        expect(screen.getByText("Masquer le code")).toBeInTheDocument();
    });
});
