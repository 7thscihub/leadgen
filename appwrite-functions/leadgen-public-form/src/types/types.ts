export type Lead = {
    phoneNumber: string;
    dateToCall: string;
    name?: string;
    email?: string;
    idNumber?: string;
    package?: string;
    location?: string;
    residence?: "estate" | "apartment" | "ownCompound";
    apartmentName?: string;
    estateName?: string;
    ownCompound?: boolean;
    userId?: string;
};


export type Request = {
    method: string;
    path?: string;
    headers?: Record<string, string | undefined>;
    body?: unknown;
    bodyJson?: unknown;
};


export type Response = {
    json: (
        body: unknown,
        statusCode?: number,
        headers?: Record<string, string>,
    ) => unknown;
    empty: (statusCode?: number, headers?: Record<string, string>) => unknown;
};


export type FunctionContext = {
    req: Request;
    res: Response;
    log: (message: string) => void;
    error: (message: string) => void;
};




