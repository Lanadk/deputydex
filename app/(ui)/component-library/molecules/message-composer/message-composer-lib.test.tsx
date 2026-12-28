import { fireEvent, render, screen } from "@testing-library/react";
import { MessageComposerLib } from "@/app/(ui)/component-library/molecules/message-composer/message-composer-lib";

function setup(value: string, busy = false) {
    const onSend = jest.fn();
    render(<MessageComposerLib value={value} onChange={jest.fn()} onSend={onSend} ariaLabel="Message" sendLabel="Envoyer" busy={busy} />);
    return { onSend, field: screen.getByRole("textbox", { name: "Message" }), button: screen.getByRole("button", { name: "Envoyer" }) };
}

describe("MessageComposerLib", () => {
    it("envoie avec Entrée ou le bouton, sans les espaces autour", () => {
        const { onSend, field, button } = setup("  Bonjour ");

        fireEvent.keyDown(field, { key: "Enter" });
        fireEvent.click(button);

        expect(onSend.mock.calls).toEqual([["Bonjour"], ["Bonjour"]]);
    });

    it("va à la ligne avec Maj + Entrée", () => {
        const { onSend, field } = setup("Bonjour");

        fireEvent.keyDown(field, { key: "Enter", shiftKey: true });

        expect(onSend).not.toHaveBeenCalled();
    });

    it.each([["   ", false], ["Bonjour", true]])("n'envoie pas « %s » (réponse en cours : %s)", (value, busy) => {
        const { onSend, field, button } = setup(value, busy);

        fireEvent.keyDown(field, { key: "Enter" });

        expect(onSend).not.toHaveBeenCalled();
        expect(button).toBeDisabled();
    });
});
