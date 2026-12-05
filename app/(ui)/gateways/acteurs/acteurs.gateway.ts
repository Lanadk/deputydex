import {IActeursGateway} from "@/app/domains/acteurs/gateways/IActeursGateway";
import {ActeurDTO} from "@/app/domains/acteurs/dto/acteur.dto";
import type {PaginatedResult} from "@/app/_shared/pagination/paginated-result";
import {getJson, getJsonOrNull} from "@/app/(ui)/_shared/http/get-json";

export const acteursGateway: IActeursGateway = {
    async search(query, page = 1, pageSize = 20): Promise<PaginatedResult<ActeurDTO>> {
        const res = await fetch("/api/acteurs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query, page, pageSize }),
        });

        if (!res.ok) throw new Error("Failed to search acteurs");
        return res.json();
    },

    getById: (id) => getJsonOrNull<ActeurDTO>(`/api/acteurs/${id}`, { errorMessage: "Failed to get acteur" }),

    searchDeputies(search) {
        const qs = search ? `?search=${encodeURIComponent(search)}` : "";
        return getJson<ActeurDTO[]>(`/api/acteurs/deputies${qs}`, { errorMessage: "Failed to search deputies" });
    },
};