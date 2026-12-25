import React from "react";
import { render, screen } from "@testing-library/react";
import { CodeViewerLib } from "@/app/(ui)/component-library/molecules/code-viewer/code-viewer-lib";

jest.mock("react-syntax-highlighter", () => ({
    Prism: ({ children, lineProps }: { children: string; lineProps?: (n: number) => object }) => (
        <pre>{children.split("\n").map((line, i) => <div key={i} {...lineProps?.(i + 1)}>{line}</div>)}</pre>
    ),
}));
jest.mock("react-syntax-highlighter/dist/esm/styles/prism", () => ({ vscDarkPlus: {} }), { virtual: true });

const CODE = "a\n    b\n    c\nd";

it("surligne les lignes demandées", () => {
    const { container } = render(<CodeViewerLib code={CODE} language="sql" fileName="dir/f.sql" highlight={[2, 3]} />);
    expect([...container.querySelectorAll("[data-highlighted]")].map((l) => l.getAttribute("data-line"))).toEqual(["2", "3"]);
    expect(screen.getByText("f.sql")).toBeInTheDocument();
});

it("en extrait, ne montre que le passage", () => {
    render(<CodeViewerLib code={CODE} language="sql" fileName="f.sql" highlight={[2, 3]} excerpt />);
    expect(screen.getByLabelText("Extrait de f.sql, lignes 2 à 3").textContent).not.toContain("a");
});

it("dit qu'il charge tant que le code manque", () => {
    render(<CodeViewerLib code={null} language="sql" fileName="f.sql" />);
    expect(screen.getByText("Chargement du code…")).toBeInTheDocument();
});
