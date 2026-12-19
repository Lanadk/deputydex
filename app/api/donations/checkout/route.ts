import {NextResponse} from "next/server";
import {isErr} from "@/app/_shared/result-pattern/result";
import {APP_ERROR_STATUS} from "@/app/_shared/result-pattern/result-to-response";
import {parseDonationCheckoutInput} from "@/app/domains/donations/donation-checkout-input";
import {createDonationCheckoutUseCase} from "@/app/domains/donations/use-cases/create-donation-checkout.use-case";
import {stripeDonationCheckoutRepository} from "@/app/infrastructure/donations/repositories/stripe-donation-checkout.repository";

const NO_STORE = {"Cache-Control": "no-store"};

export async function POST(req: Request) {
    const body: unknown = await req.json().catch(() => null);

    const input = parseDonationCheckoutInput(body);
    if (isErr(input)) {
        return NextResponse.json(
            {error: input.error, message: "Montant ou fréquence de don invalide"},
            {status: APP_ERROR_STATUS[input.error], headers: NO_STORE}
        );
    }

    const result = await createDonationCheckoutUseCase(stripeDonationCheckoutRepository, input.data);
    if (isErr(result)) {
        return NextResponse.json(
            {error: result.error, message: "Le paiement est momentanément indisponible"},
            {status: APP_ERROR_STATUS[result.error], headers: NO_STORE}
        );
    }
    return NextResponse.json(result.data, {headers: NO_STORE});
}
