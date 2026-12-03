export type Lead = {
  phoneNumber: string;
  dateToCall: string;
  name?: string;
  email?: string;
  idNumber?: string;
  package?: string;
  location?: string;
  apartmentName?: string;
  estateName?: string;
  ownCompound?: boolean;
  userId?: string;
};


type Request = {
  method: string;
  headers?: Record<string, string | undefined>;
  body?: unknown;
  bodyJson?: unknown;
};


type Response = {
  json: (
    body: unknown,
    statusCode?: number,
    headers?: Record<string, string>,
  ) => unknown;
  empty: (statusCode?: number, headers?: Record<string, string>) => unknown;
};


type FunctionContext = {
  req: Request;
  res: Response;
  log: (message: string) => void;
  error: (message: string) => void;
};




