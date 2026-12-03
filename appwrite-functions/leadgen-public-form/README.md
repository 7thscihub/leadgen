# Public lead submission function

This TypeScript function runs on Appwrite's `bun-1.2` runtime. Its deployment
configuration is `../appwrite.config.json`, and its entry point is
`src/main.ts`. It accepts `POST` requests with a JSON body containing a
`leadData` object; browser origins must be listed in `ALLOWED_ORIGINS`.

Configure these server-side function variables:

- `APPWRITE_API_KEY` — server API key with database read and write access.
- `LEADS_DATABASE_ID`
- `LEADS_TABLE_ID`
- `AGENTS_TABLE_ID`
- `PUSH_DEVICES_TABLE_ID` — table with `userId`, `deviceId`, and `pushToken`
  string columns.
- `DEFAULT_USER_ID` — fallback agent row ID when `leadData.userId` is missing or
  does not identify a row in the `agents` table.
- `ALLOWED_ORIGINS` — comma-separated exact browser origins. Requests without
  an `Origin` header are also accepted.

Appwrite supplies `APPWRITE_FUNCTION_API_ENDPOINT` and
`APPWRITE_FUNCTION_PROJECT_ID`.

The `POST /agent/push-device` route requires `X-Appwrite-User-JWT`, validates
the session, and creates or updates that user's device row. Configure the
`pushDevices` table with row security and a unique index on `userId` and
`deviceId`. The function API key needs database read and write access.
