import React from "react";
import Image from "next/image";
import { GroupeInfosDTO } from "@/app/domains/groupes/dto/groupe-infos.dto";

/**
 * Identité du groupe posée sur le toit du cadre d'arène (fiche en arène) :
 * logo, nom, présidence et législature, étiquettes. Couleurs : celles du toit
 * (`--arena-roof-*`), donc lisible sur la couleur du groupe.
 */
export function GroupeArenaRoof({ groupeInfos }: { groupeInfos: GroupeInfosDTO }) {
    const etiquettes = [
        groupeInfos.groupeCode,
        groupeInfos.groupePosition,
        groupeInfos.groupeYearOfCreation ? `Fondé en ${groupeInfos.groupeYearOfCreation}` : null,
    ].filter((e): e is string => Boolean(e));

    return (
        <div className="fiche-arena-roof">
            <div className="fiche-arena-roof__photo fiche-arena-roof__photo--logo">
                {groupeInfos.groupeImg ? (
                    <Image
                        src={groupeInfos.groupeImg}
                        alt={groupeInfos.groupeLabel}
                        fill
                        sizes="90px"
                        fetchPriority="high"
                        loading="eager"
                        className="object-contain p-1.5"
                    />
                ) : (
                    <span className="fiche-arena-roof__initiales">{groupeInfos.groupeCode}</span>
                )}
            </div>

            <div className="fiche-arena-roof__identite">
                <h1 className="fiche-arena-roof__nom">{groupeInfos.groupeLabel}</h1>
                <p className="fiche-arena-roof__sous-titre">
                    {[`${groupeInfos.groupeQualitySexLabel} ${groupeInfos.groupePresidentFullName}`.trim(), `${groupeInfos.legislature}e législature`]
                        .filter(Boolean)
                        .join(" · ")}
                </p>
                <ul className="fiche-arena-roof__etiquettes">
                    {etiquettes.map((e) => (
                        <li key={e} className="fiche-arena-roof__etiquette">{e}</li>
                    ))}
                    {groupeInfos.groupeWebSite && (
                        <li>
                            <a href={groupeInfos.groupeWebSite} target="_blank" rel="noopener noreferrer" className="fiche-arena-roof__etiquette fiche-arena-roof__lien">
                                Site officiel ↗
                            </a>
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
}
