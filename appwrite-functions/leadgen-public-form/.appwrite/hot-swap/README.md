# Public lead submission function

This TypeScript function runs on Appwrite's `bun-1.2` runtime. Its deployment
configuration is `../appwrite.config.json`, and its entry point is
`src/main.ts`. It accepts `POST` requests with a JSON body containing a
`leadData` object; browser origins must be listed in `ALLOWED_ORIGINS`.

Configure these server-side function variables:

- `APPWRITE_API_KEY` — secret API key with access to the configured database.
- `LEADS_FUNCTION_DATABASE_ID`
- `LEADS_FUNCTION_TABLE_ID`
- `DEFAULT_USER_ID` — fallback agent row ID when `leadData.userId` is missing or
  does not identify a row in the `agents` table.
- `ALLOWED_ORIGINS` — comma-separated exact browser origins. Requests without
  an `Origin` header are also accepted.

Appwrite supplies `APPWRITE_FUNCTION_API_ENDPOINT` and
`APPWRITE_FUNCTION_PROJECT_ID`.
