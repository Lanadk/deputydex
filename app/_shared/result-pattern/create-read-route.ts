import { err, isErr, ok, Result } from "@/app/_shared/result-pattern/result";
import { AppError } from "@/app/_shared/result-pattern/app-error";
import { resultToResponse } from "@/app/_shared/result-pattern/result-to-response";
import { cachedResult } from "@/app/_shared/cache/cached-response";

/** Paramètre d'URL refusé : `INVALID_INPUT` avec le message par défaut, ou avec un message propre. */
export type ParamError = "INVALID_INPUT" | { message: string };

export function invalidParam(message: string): Result<never, ParamError> {
    return err({ message });
}

/** Lit le paramètre de query `date` (AAAA-MM-JJ) ; absent ou invalide → `INVALID_INPUT`. */
export function parseDateQueryParam(req: Request): Result<{ date: Date; dateParam: string }, ParamError> {
    const dateParam = new URL(req.url).searchParams.get("date");
    const date = dateParam ? new Date(dateParam) : null;
    if (!dateParam || !date || Number.isNaN(date.getTime())) return invalidParam("Paramètre date absent ou invalide");
    return ok({ date, dateParam });
}

type Messages<E extends AppError> = Partial<Record<E, string>>;

type ReadConfig<A, T, E extends AppError> = {
    /** Le use-case, avec son repository concret. */
    run: (args: A) => Promise<Result<T, E>>;
    /** Identifiant de l'endpoint suivi de tous les arguments qui font varier le résultat. */
    cacheKey: (args: A) => (string | number)[];
    /** Remplace le message par défaut d'une erreur du use-case (ex. « Groupe introuvable »). */
    messages?: Messages<E> | ((args: A) => Messages<E>);
};

export type ReadRouteConfig<P, A, T, E extends AppError> = ReadConfig<A, T, E> & {
    /** Valide les segments d'URL (et la query, via `req`) ; les arguments obtenus sont passés à `run`. */
    parseParams: (params: P, req: Request) => Result<A, ParamError>;
};

export type StaticReadRouteConfig<A, T, E extends AppError> = ReadConfig<A, T, E> & {
    /** Arguments calculés à chaque requête (ex. la date du jour). */
    args?: () => A;
};

async function read<A, T, E extends AppError>(config: ReadConfig<A, T, E>, args: A): Promise<Response> {
    const result = await cachedResult(() => config.run(args), config.cacheKey(args).map(String));
    const messages = typeof config.messages === "function" ? config.messages(args) : config.messages;
    return resultToResponse(result, messages);
}

/**
 * Handler `GET` d'une route de lecture : valide les paramètres, lit le use-case
 * à travers le cache serveur (`cachedResult`) et convertit le `Result` en réponse
 * HTTP (`resultToResponse`).
 */
export function createReadRoute<P, A, T, E extends AppError>(config: ReadRouteConfig<P, A, T, E>) {
    return async function GET(req: Request, { params }: { params: Promise<P> }): Promise<Response> {
        const parsed = config.parseParams(await params, req);
        if (isErr(parsed)) {
            const { error } = parsed;
            return typeof error === "string"
                ? resultToResponse(err(error))
                : resultToResponse(err("INVALID_INPUT"), { INVALID_INPUT: error.message });
        }
        return read(config, parsed.data);
    };
}

/** `createReadRoute` pour une route sans segment dynamique. */
export function createStaticReadRoute<A, T, E extends AppError>(config: StaticReadRouteConfig<A, T, E>) {
    return async function GET(): Promise<Response> {
        return read(config, config.args?.() as A);
    };
}
