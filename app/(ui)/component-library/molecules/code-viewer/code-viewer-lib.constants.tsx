import React from "react";
import { CodeViewerLib } from "@/app/(ui)/component-library/molecules/code-viewer/code-viewer-lib";

const CODE = "SELECT groupe,\n       count(*) AS votes\nFROM scrutins\nGROUP BY groupe;";

export const getCodeViewerSections = () => [
    {
        title: "Fichier avec un passage surligné",
        code: `<CodeViewerLib code={sql} language="sql" fileName="votes.sql" highlight={[2, 3]} />`,
        component: <CodeViewerLib code={CODE} language="sql" fileName="votes.sql" highlight={[2, 3]} />,
    },
    {
        title: "Extrait seul",
        code: `<CodeViewerLib code={sql} language="sql" fileName="votes.sql" highlight={[2, 3]} excerpt />`,
        component: <CodeViewerLib code={CODE} language="sql" fileName="votes.sql" highlight={[2, 3]} excerpt />,
    },
];
