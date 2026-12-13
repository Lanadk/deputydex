import { fireEvent, render, screen } from "@testing-library/react";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";

describe("PhotoDepute", () => {
    it("shows the photo when there is one", () => {
        render(<PhotoDepute src="/tribun/17/photos/PA1.jpg" nom="Laurence Gardet" />);
        expect(screen.getByRole("img", { name: "Laurence Gardet" })).toHaveAttribute("src", expect.stringContaining("PA1.jpg"));
    });

    it("shows the initials, named like the photo, without a photo", () => {
        render(<PhotoDepute src={null} nom="Laurence Gardet" />);
        expect(screen.getByRole("img", { name: "Laurence Gardet" })).toHaveTextContent("LG");
    });

    it("falls back to the initials when the photo fails to load", () => {
        render(<PhotoDepute src="/introuvable.jpg" nom="Laurence Gardet" />);
        fireEvent.error(screen.getByRole("img"));
        expect(screen.getByText("LG")).toBeInTheDocument();
        expect(document.querySelector("img")).toBeNull();
    });

    it("hides decorative initials from assistive technologies", () => {
        render(<PhotoDepute src="" nom="Laurence Gardet" alt="" />);
        expect(screen.queryByRole("img")).toBeNull();
        expect(screen.getByText("LG").parentElement).toHaveAttribute("aria-hidden", "true");
    });
});