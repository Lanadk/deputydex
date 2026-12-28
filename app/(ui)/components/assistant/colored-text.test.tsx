import { render, screen } from "@testing-library/react";
import { coloredText } from "@/app/(ui)/components/assistant/colored-text";

const NOBODY = { names: [], groupPages: {} };

const colored = (text: string) => {
    const { container } = render(<p>{coloredText(text, NOBODY)}</p>);
    expect(container.textContent).toBe(text.replace(/\{\{groupe ([\w-]+)\}\}/g, "$1"));
    return [...container.querySelectorAll("span")].map((span) => span.textContent);
};

it.each([
    ["Le RN et LFI-NFP, puis ({{groupe SOC}}).", ["RN", "LFI-NFP", "SOC"]],
    ["Le groupe {{groupe EPR}} défend l'EPR de Flamanville.", ["EPR"]],
    ["Texte adopté : 135 pour, 64 contre et 89 abstentions.", ["adopté", "135 pour", "64 contre", "89 abstentions"]],
    ["La motion est rejetée", ["rejetée"]],
])("colore « %s »", (text, expected) => expect(colored(text)).toEqual(expected));

it("mène les députés et les groupes nommés à leur fiche", () => {
    const names = [
        { name: "Ada Martin", url: "/deputes/PA1", groupCode: "SOC" },
        { name: "Ada Martin-Roy", url: "/deputes/PA2", groupCode: null },
    ];
    render(<p>{coloredText("Ada Martin-Roy et Ada Martin ({{groupe SOC}}) face au RN.", { names, groupPages: { SOC: "/groupes/SOC" } })}</p>);

    expect(screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
        ["Ada Martin-Roy", "/deputes/PA2"], ["Ada Martin", "/deputes/PA1"], ["SOC", "/groupes/SOC"],
    ]);
});

it.each(["61,4 % contre 58,5 %", "120 contre 90 membres", "120 pour le groupe", "350 amendements adoptés", "ADRESSE, BRNO, PA-RN"])(
    "laisse « %s » sans couleur",
    (text) => expect(colored(text)).toEqual([]),
);
