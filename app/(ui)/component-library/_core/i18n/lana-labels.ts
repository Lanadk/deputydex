/**
 * Textes affichés par les composants de la lib. `LANA_LABELS_FR` est le jeu par
 * défaut ; un projet en fournit un autre (ou une partie) via `LanaUIProvider`.
 */
export interface LanaLabels {
    backLink: { ariaLabel: (destination: string) => string };
    mobileDisclosure: { show: string; hide: string };
    stepper: { previous: string; next: string; position: (step: number, total: number) => string };
    thresholdBars: { threshold: (name: string) => string };
    codeViewer: { loading: string; error: string; lines: (start: number, end: number) => string; excerptOf: (file: string, start: number, end: number) => string };
    common: {
        noData: string;
        loading: string;
        value: string;
        cancel: string;
        close: string;
        choose: string;
        apply: string;
        reset: string;
    };
    chart: {
        legendGroup: string;
        showAll: string;
        pointColor: string;
        radarSelect: string;
    };
    callout: { note: string; info: string; warning: string };
    codeBlock: { show: string; hide: string };
    comingSoon: string;
    difficulty: {
        levels: [string, string, string, string, string];
        ariaLabel: (label: string, level: number) => string;
    };
    conversation: {
        participants: (count: number) => string;
        readMore: string;
        readLess: string;
        showMore: (remaining: number) => string;
    };
    errorState: { message: string; retry: string };
    matchNavigator: {
        previous: string;
        next: string;
        total: (count: number) => string;
        position: (current: number, count: number) => string;
    };
    expandableCard: {
        empty: string;
        loadError: string;
        readMore: string;
        readLess: string;
        showMore: (remaining: number) => string;
    };
    filterBar: {
        sortTitle: string;
        filtersTitle: string;
        addFilter: string;
        pendingChanges: string;
        removeFilter: (field: string) => string;
        valuePlaceholder: string;
        operators: Record<"contains" | "startsWith" | "endsWith" | "equals" | "after" | "before" | "greaterThan" | "lessThan", string>;
    };
    filterPanel: { seeResults: string; trigger: (activeCount: number) => string };
    formula: { equals: string; over: string; subscript: string; superscript: string };
    infoTip: { ariaLabel: (subject: string) => string; moreInfo: string };
    installPrompt: { dismiss: string };
    notification: { close: string };
    orgChart: {
        expand: (title: string) => string;
        collapse: (title: string) => string;
        expandAll: string;
        collapseAll: string;
        layoutGroup: string;
        layouts: { arbre: string; pyramide: string };
    };
    pageHeader: { readMore: string; readLess: string };
    scrollProgress: { ariaLabel: string };
    sections: { navLabel: string; navAriaLabel: (label: string) => string };
    select: { placeholder: string };
    table: {
        empty: string;
        exportCsv: string;
        exportJson: string;
        exporting: string;
        first: string;
        previous: string;
        next: string;
        last: string;
        pageInfo: (page: number, pageCount: number) => string;
        totalInfo: (total: number) => string;
        loadingInfo: string;
    };
    targetTotal: {
        total: (formatted: string) => string;
        excess: (formatted: string) => string;
        missing: (formatted: string) => string;
        points: (formatted: string, n: number) => string;
    };
    themeSwitcher: { ariaLabel: string; light: string; dark: string; accessible: string };
    timeline: {
        ariaLabel: string;
        between: (start: string, end: string) => string;
        since: (start: string) => string;
        event: (date: string, label: string) => string;
    };
}

export const LANA_LABELS_FR: LanaLabels = {
    backLink: { ariaLabel: (destination) => `Retour : ${destination}` },
    mobileDisclosure: { show: "Le détail +", hide: "Masquer le détail −" },
    stepper: { previous: "Étape précédente", next: "Étape suivante", position: (step, total) => `Étape ${step} sur ${total}` },
    thresholdBars: { threshold: (name) => `Trait en pointillés : ${name}.` },
    codeViewer: { loading: "Chargement du code…", error: "Le code n'a pas pu être chargé.", lines: (start, end) => `Lignes ${start} à ${end}`, excerptOf: (file, start, end) => `Extrait de ${file}, lignes ${start} à ${end}` },
    common: {
        noData: "Aucune donnée",
        loading: "Chargement…",
        value: "Valeur",
        cancel: "Annuler",
        close: "Fermer",
        choose: "— choisir —",
        apply: "Appliquer",
        reset: "Réinitialiser",
    },
    chart: {
        legendGroup: "Séries affichées : cliquer pour n'afficher que certaines",
        showAll: "Tout afficher",
        pointColor: "Couleur des points",
        radarSelect: "Afficher",
    },
    callout: { note: "Remarque", info: "Info", warning: "Attention" },
    codeBlock: { show: "▶ Show Code", hide: "▼ Hide Code" },
    comingSoon: "Disponible bientôt",
    difficulty: {
        levels: ["Facile", "Accessible", "Modéré", "Avancé", "Expert"],
        ariaLabel: (label, level) => `Difficulté : ${label} (${level}/5)`,
    },
    conversation: {
        participants: (n) => `${n} participant${n > 1 ? "s" : ""}`,
        readMore: "Lire la suite",
        readLess: "Réduire",
        showMore: (n) => `Afficher la suite (${n})`,
    },
    errorState: { message: "Impossible de charger ces données pour le moment.", retry: "Réessayer" },
    matchNavigator: {
        previous: "Occurrence précédente", next: "Occurrence suivante",
        total: (n) => `${n} occurrence${n > 1 ? "s" : ""}`, position: (i, n) => `${i} sur ${n}`,
    },
    expandableCard: { empty: "Aucun élément à afficher.", loadError: "Impossible de charger le détail.",
        readMore: "Lire la suite", readLess: "Réduire", showMore: (n) => `Afficher la suite (${n})`,
    },
    filterBar: {
        sortTitle: "Tri",
        filtersTitle: "Filtres",
        addFilter: "+ Ajouter un filtre",
        pendingChanges: "Modifications non appliquées",
        removeFilter: (field) => `Supprimer le filtre « ${field} »`,
        valuePlaceholder: "Valeur...",
        operators: {
            contains: "contient",
            startsWith: "commence par",
            endsWith: "finit par",
            equals: "égal à",
            after: "après le",
            before: "avant le",
            greaterThan: "supérieur à",
            lessThan: "inférieur à",
        },
    },
    filterPanel: { seeResults: "Voir les résultats", trigger: (n) => `Filtrer${n > 0 ? ` (${n})` : ""}` },
    formula: { equals: "égale", over: "divisé par", subscript: "indice", superscript: "exposant" },
    infoTip: { ariaLabel: (subject) => `Définition : ${subject}`, moreInfo: "Plus d'informations" },
    installPrompt: { dismiss: "Plus tard" },
    notification: { close: "Fermer la notification" },
    orgChart: {
        expand: (title) => `Déplier « ${title} »`,
        collapse: (title) => `Replier « ${title} »`,
        expandAll: "Tout déplier",
        collapseAll: "Tout replier",
        layoutGroup: "Affichage de l'organigramme",
        layouts: { arbre: "Arbre", pyramide: "Pyramide" },
    },
    pageHeader: { readMore: "En savoir plus", readLess: "Réduire" },
    scrollProgress: { ariaLabel: "Progression dans la page" },
    sections: { navLabel: "Sections", navAriaLabel: (label) => `Navigation — ${label}` },
    select: { placeholder: "Sélectionner une option" },
    table: {
        empty: "Aucun résultat",
        exportCsv: "Exporter CSV",
        exportJson: "Exporter JSON",
        exporting: "Export",
        first: "Première",
        previous: "Précédent",
        next: "Suivant",
        last: "Dernière",
        pageInfo: (page, pageCount) => `Page ${page} / ${pageCount}`,
        totalInfo: (total) => ` — ${total} résultat(s)`,
        loadingInfo: " — chargement...",
    },
    targetTotal: {
        total: (formatted) => `Total : ${formatted}`,
        excess: (formatted) => ` · ${formatted} de trop`,
        missing: (formatted) => ` · il manque ${formatted}`,
        points: (formatted, n) => `${formatted} point${n >= 2 ? "s" : ""}`,
    },
    themeSwitcher: { ariaLabel: "Thème", light: "Light", dark: "Dark", accessible: "Accessible" },
    timeline: {
        ariaLabel: "Frise chronologique",
        between: (start, end) => `du ${start} au ${end}`,
        since: (start) => `depuis le ${start}`,
        event: (date, label) => `${date} : ${label}`,
    },
};

export const LANA_LABELS_EN: LanaLabels = {
    backLink: { ariaLabel: (destination) => `Back to ${destination}` },
    mobileDisclosure: { show: "Details +", hide: "Hide details −" },
    stepper: { previous: "Previous step", next: "Next step", position: (step, total) => `Step ${step} of ${total}` },
    thresholdBars: { threshold: (name) => `Dashed line: ${name}.` },
    codeViewer: { loading: "Loading code…", error: "The code could not be loaded.", lines: (start, end) => `Lines ${start} to ${end}`, excerptOf: (file, start, end) => `Excerpt of ${file}, lines ${start} to ${end}` },
    common: {
        noData: "No data",
        loading: "Loading…",
        value: "Value",
        cancel: "Cancel",
        close: "Close",
        choose: "— choose —",
        apply: "Apply",
        reset: "Reset",
    },
    chart: {
        legendGroup: "Displayed series: click to show only some of them",
        showAll: "Show all",
        pointColor: "Point color",
        radarSelect: "Show",
    },
    callout: { note: "Note", info: "Info", warning: "Warning" },
    codeBlock: { show: "▶ Show Code", hide: "▼ Hide Code" },
    comingSoon: "Coming soon",
    difficulty: {
        levels: ["Easy", "Accessible", "Moderate", "Advanced", "Expert"],
        ariaLabel: (label, level) => `Difficulty: ${label} (${level}/5)`,
    },
    conversation: {
        participants: (n) => `${n} participant${n > 1 ? "s" : ""}`,
        readMore: "Read more",
        readLess: "Show less",
        showMore: (n) => `Show more (${n})`,
    },
    errorState: { message: "This data cannot be loaded right now.", retry: "Retry" },
    matchNavigator: {
        previous: "Previous match", next: "Next match",
        total: (n) => `${n} match${n > 1 ? "es" : ""}`, position: (i, n) => `${i} of ${n}`,
    },
    expandableCard: {
        empty: "Nothing to show.", loadError: "Could not load the details.",
        readMore: "Read more", readLess: "Show less", showMore: (n) => `Show more (${n})`,
    },
    filterBar: {
        sortTitle: "Sort",
        filtersTitle: "Filters",
        addFilter: "+ Add a filter",
        pendingChanges: "Unapplied changes",
        removeFilter: (field) => `Remove the “${field}” filter`,
        valuePlaceholder: "Value...",
        operators: {
            contains: "contains",
            startsWith: "starts with",
            endsWith: "ends with",
            equals: "equals",
            after: "after",
            before: "before",
            greaterThan: "greater than",
            lessThan: "less than",
        },
    },
    filterPanel: { seeResults: "See results", trigger: (n) => `Filter${n > 0 ? ` (${n})` : ""}` },
    formula: { equals: "equals", over: "divided by", subscript: "subscript", superscript: "superscript" },
    infoTip: { ariaLabel: (subject) => `Definition: ${subject}`, moreInfo: "More information" },
    installPrompt: { dismiss: "Later" },
    notification: { close: "Close the notification" },
    orgChart: {
        expand: (title) => `Expand “${title}”`,
        collapse: (title) => `Collapse “${title}”`,
        expandAll: "Expand all",
        collapseAll: "Collapse all",
        layoutGroup: "Org chart layout",
        layouts: { arbre: "Tree", pyramide: "Pyramid" },
    },
    pageHeader: { readMore: "Read more", readLess: "Show less" },
    scrollProgress: { ariaLabel: "Reading progress" },
    sections: { navLabel: "Sections", navAriaLabel: (label) => `Navigation — ${label}` },
    select: { placeholder: "Select an option" },
    table: {
        empty: "No results",
        exportCsv: "Export CSV",
        exportJson: "Export JSON",
        exporting: "Exporting",
        first: "First",
        previous: "Previous",
        next: "Next",
        last: "Last",
        pageInfo: (page, pageCount) => `Page ${page} / ${pageCount}`,
        totalInfo: (total) => ` — ${total} result(s)`,
        loadingInfo: " — loading...",
    },
    targetTotal: {
        total: (formatted) => `Total: ${formatted}`,
        excess: (formatted) => ` · ${formatted} too many`,
        missing: (formatted) => ` · ${formatted} missing`,
        points: (formatted, n) => `${formatted} point${n === 1 ? "" : "s"}`,
    },
    themeSwitcher: { ariaLabel: "Theme", light: "Light", dark: "Dark", accessible: "Accessible" },
    timeline: {
        ariaLabel: "Timeline",
        between: (start, end) => `from ${start} to ${end}`,
        since: (start) => `since ${start}`,
        event: (date, label) => `${date}: ${label}`,
    },
};
