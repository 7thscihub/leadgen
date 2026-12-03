import { Request } from "../types/types.ts"
import { RequestError } from "../errors/request-errors.ts"


export function getAllowedOrigins() {
  return (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}


export function getCorsHeaders(origin: string, allowedOrigins: string[]) {
    const headers: Record<string, string> = {
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers":
        "Content-Type, Authorization, X-Requested-With",
        "Access-Control-Max-Age": "86400",
        Vary: "Origin",
    };
    if (origin && allowedOrigins.includes(origin)) {
        headers["Access-Control-Allow-Origin"] = origin;
    }
    return headers;
}


export function getBody(req: Request): Record<string, unknown> {
    if ( req.bodyJson && typeof req.bodyJson === "object" && ( 
            !Array.isArray(req.bodyJson)
    )) {
        return req.bodyJson as Record<string, unknown>;
    }

    if (typeof req.body === "string" && req.body) {
        let parsed: unknown;
        try {
            parsed = JSON.parse(req.body);
        } catch {
            throw new RequestError("Request body must contain valid JSON.");
        }
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            return parsed as Record<string, unknown>;
        }
        throw new RequestError("Request body must be a JSON object.");
    }

    if (req.body && typeof req.body === "object" && !Array.isArray(req.body)) {
        return req.body as Record<string, unknown>;
    }
    return {};
}


export function getErrorStatus(error: unknown) {
    if (error instanceof RequestError) return error.statusCode;
    if (error && typeof error === "object" && "code" in error) {
        const code = error.code;
        if (typeof code === "number" && code >= 400 && code < 500) return code;
    }
    return 500;
}


