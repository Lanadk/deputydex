import type { SearchHitEntity } from "@/app/domains/search/entities/search-hit.entity";
import { mapEntityToSearchHitDTO } from "@/app/domains/search/mappers/search-hit.mapper";

const hit = (over: Partial<SearchHitEntity>): SearchHitEntity => ({
    id: "10", kind: "speeches", title: "", excerpt: "", category: null, author: null, groupCodes: [], legislature: 17, date: null,
    answered: null, results: [], copies: null, votes: null, position: null, companionPosition: null, url: "/debats/seance/17/CR1", ...over,
});

it("mène une intervention à son débat, et les autres contenus à leur adresse", () => {
    expect(mapEntityToSearchHitDTO(hit({})).url).toBe("/debats/intervention/10");
    expect(mapEntityToSearchHitDTO(hit({ kind: "ballots", url: "/scrutins/V1" })).url).toBe("/scrutins/V1");
});
