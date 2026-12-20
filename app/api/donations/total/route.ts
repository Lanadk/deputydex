import {cachedResult} from "@/app/_shared/cache/cached-response";
import {resultToResponse} from "@/app/_shared/result-pattern/result-to-response";
import {getDonationsTotalUseCase} from "@/app/domains/donations/use-cases/get-donations-total.use-case";
import {stripeDonationsTotalRepository} from "@/app/infrastructure/donations/repositories/stripe-donations-total.repository";

export async function GET() {
    const result = await cachedResult(
        () => getDonationsTotalUseCase(stripeDonationsTotalRepository),
        ["donations-total"]
    );
    return resultToResponse(result, {DB_ERROR: "Le total des dons est momentanément indisponible"});
}