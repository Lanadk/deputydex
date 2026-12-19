import Link from "next/link";
import { getCanonicalGroupTheme } from "@/app/(ui)/theme/parliament-groups/group-theme.helpers";

/**
 * Cellule "Groupe" cliquable, colorée avec le thème du groupe (même palette
 * que `GroupCard`/les charts "parliament-group") — renvoie vers sa fiche
 * `/groupes/[code]`, pour ne pas juste balancer un classement à plat sans
 * pouvoir aller creuser un groupe précis.
 *
 * Affiche le sigle (`RN`, `LFI-NFP`…) pour garder les colonnes étroites ; le
 * nom complet reste en info-bulle et dans le nom accessible.
 */
export function GroupCell({ code, label }: { code: string; label?: string | null }) {
    const theme = getCanonicalGroupTheme(code);
    const nomComplet = label && label !== code ? label : undefined;
    return (
        <Link
            href={`/groupes/${code}`}
            title={nomComplet}
            aria-label={nomComplet ? `${code} (${nomComplet})` : undefined}
            className="inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-sm font-medium transition-opacity hover:opacity-80"
            style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
        >
            {/* Sigle sur une ligne, tronqué si la colonne est plus étroite : la pastille garde sa forme */}
            <span className="min-w-0 truncate">{code}</span>
        </Link>
    );
}
