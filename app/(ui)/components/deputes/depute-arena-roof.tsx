import React from "react";
import { PhotoDepute } from "@/app/(ui)/components/deputes/photo-depute";
import { DeputeIdentityDTO } from "@/app/domains/deputes/dto/depute-identity.dto";

/**
 * Identité du député posée sur le toit du cadre d'arène (fiche en arène) :
 * photo, nom, groupe et circonscription, étiquettes. Couleurs : celles du toit
 * (`--arena-roof-*`), donc lisible sur la couleur du groupe.
 */
export function DeputeArenaRoof({ identity }: { identity: DeputeIdentityDTO }) {
    const circonscription = [identity.numCirco ? `${identity.numCirco}e circ.` : null, identity.departement, identity.region]
        .filter(Boolean)
        .join(" · ");
    const genre = identity.civilite === "M." ? "Homme" : identity.civilite === "Mme" ? "Femme" : null;
    const etiquettes = [
        identity.groupeCode,
        identity.groupeCode && !identity.groupeActif ? "Mandat terminé" : null,
        genre,
        identity.age ? `${identity.age} ans${identity.ageFinDeLegislature ? " à la fin de la législature" : ""}` : null,
        identity.professionLibelle,
    ].filter((e): e is string => Boolean(e));

    return (
        <div className="fiche-arena-roof">
            <div className="fiche-arena-roof__photo">
                <PhotoDepute
                    src={identity.photoUrl}
                    nom={`${identity.prenom} ${identity.nom}`}
                    priority
                    className="w-full h-full object-cover"
                />
            </div>

            <div className="fiche-arena-roof__identite">
                <h1 className="fiche-arena-roof__nom">
                    {identity.prenom} {identity.nom}
                </h1>
                <p className="fiche-arena-roof__sous-titre">
                    {[identity.groupeLabel, circonscription].filter(Boolean).join(" · ")}
                </p>
                <ul className="fiche-arena-roof__etiquettes">
                    {etiquettes.map((e) => (
                        <li key={e} className="fiche-arena-roof__etiquette">{e}</li>
                    ))}
                    <li>
                        <a href={identity.lienAN} target="_blank" rel="noopener noreferrer" className="fiche-arena-roof__etiquette fiche-arena-roof__lien">
                            Fiche AN ↗
                        </a>
                    </li>
                </ul>
            </div>
        </div>
    );
}
