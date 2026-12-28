import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AnswerStatistics } from "@/app/(ui)/components/assistant/answer-statistics";
import type { AssistantSourceDTO } from "@/app/domains/assistant/dto/assistant-answer.dto";

jest.mock("@/app/(ui)/components/statistics/stat-viewer", () => ({
    StatViewer: ({ definition, context }: { definition: { id: string }; context: unknown }) => <p>{`${definition.id} ${JSON.stringify(context)}`}</p>,
}));

const source = (ref: number, statistic?: AssistantSourceDTO["statistic"]): AssistantSourceDTO => ({ ref, origin: "Statistique", title: `Source ${ref}`, detail: "", excerpt: null, url: null, statistic });

it("affiche la section d'une statistique citée, sur son sujet et sa législature", () => {
    render(<AnswerStatistics sources={[source(1), source(2, { id: "groupes.cohesion", legislature: 17, subjectId: "RN", subjectName: "RN" })]} />);

    expect(screen.getByText('groupes.cohesion {"entityId":"RN","filters":{"legislature":17,"entityLabel":"RN"}}')).toBeInTheDocument();
});

it("n'affiche rien sans section à montrer", () => {
    const { container } = render(
        <AnswerStatistics sources={[source(1), source(2, { id: "classement.deputes", legislature: 17 }), source(3, { id: "groupes.effectifs" })]} />,
    );

    expect(container).toBeEmptyDOMElement();
});

it("se limite aux trois premières", () => {
    render(<AnswerStatistics sources={[1, 2, 3, 4].map((ref) => source(ref, { id: "groupes.effectifs", legislature: 13 + ref }))} />);

    expect(screen.getAllByText(/^groupes\.effectifs/)).toHaveLength(3);
});
