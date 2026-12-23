import { render, screen } from "@testing-library/react";
import { PersonListLib } from "@/app/(ui)/component-library/molecules/person/person-lib";

describe("PersonListLib", () => {
    it("liste les personnes et signale celles qui ne sont pas montrées", () => {
        render(<PersonListLib ariaLabel="Orateurs" more="+4" people={[{ id: "1", name: "Anne", tag: "Groupe A" }]} />);

        expect(screen.getByRole("list", { name: "Orateurs" })).toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(2);
        expect(screen.getByText("Groupe A")).toBeInTheDocument();
        expect(screen.getByText("+4")).toBeInTheDocument();
    });
});
