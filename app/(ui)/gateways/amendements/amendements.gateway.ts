import { IAmendementsGateway } from "@/app/domains/amendements/gateways/IAmendementsGateway";
import { AmendementsDTO } from "@/app/domains/amendements/dto/amendements.dto";
import { getJson } from "@/app/(ui)/_shared/http/get-json";

// Les sections d'une page se chargent ensemble : une seule requête pour toutes.
const enCours = new Map<number, Promise<AmendementsDTO>>();

export const amendementsGateway: IAmendementsGateway = {
    getAmendements: (legislature) => {
        const attente = enCours.get(legislature);
        if (attente) return attente;
        const requete = getJson<AmendementsDTO>(`/api/amendements/${legislature}`, {
            errorMessage: `Failed to get amendments of legislature ${legislature}`,
        }).finally(() => enCours.delete(legislature));
        enCours.set(legislature, requete);
        return requete;
    },
};
