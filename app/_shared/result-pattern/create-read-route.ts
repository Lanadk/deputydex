import { err, isErr, Result } from "@/app/_shared/result-pattern/result";
import { AppError } from "@/app/_shared/result-pattern/app-error";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";

/** Paramètre d'URL refusé : `INVALID_INPUT` avec le message par défaut, ou avec un message propre. */
export type ParamError = "INVALID_INPUT" | { message: string };

export function invalidParam(message: string): Result<never, ParamError> {
    return err({ message });
}

export type ReadRouteConfig<P, A, T, E extends AppError> = {
    /** Valide les segments d'URL (et la query, via `req`) ; les arguments obtenus sont passés à `run`. */
    parseParams: (params: P, req: Request) => Result<A, ParamError>;
    /** Le use-case, avec son repository concret. */
    run: (args: A) => Promise<Result<T, E>>;
    /** Identifiant de l'endpoint suivi de tous les paramètres qui font varier le résultat. */
    cacheKey: (args: A, params: P) => (string | number)[];
    /** Remplace le message par défaut d'une erreur du use-case (ex. « Groupe introuvable »). */
    messages?: Partial<Record<E, string>>;
};

/**
 * Handler `GET` d'une route de lecture : valide les paramètres, lit le use-case
 * à travers le cache serveur (`cachedResult`) et convertit le `Result` en réponse
 * HTTP (`resultToResponse`).
 */
export function createReadRoute<P, A, T, E extends AppError>(config: ReadRouteConfig<P, A, T, E>) {
    return async function GET(req: Request, { params }: { params: Promise<P> }): Promise<Response> {
        const rawParams = await params;
        const parsed = config.parseParams(rawParams, req);
        if (isErr(parsed)) {
            const { error } = parsed;
            return typeof error === "string"
                ? resultToResponse(err(error))
                : resultToResponse(err("INVALID_INPUT"), { INVALID_INPUT: error.message });
        }

        const args = parsed.data;
        const result = await cachedResult(
            () => config.run(args),
            config.cacheKey(args, rawParams).map(String)
        );
        return resultToResponse(result, config.messages);
    };
}
