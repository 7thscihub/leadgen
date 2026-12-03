# Leadgen

Minimal offline-first React Native/Expo implementation of the Leadgen specification.

## Run

```bash
npm install
npx expo start
```

Set:

```text
EXPO_PUBLIC_FORM_FUNCTION_URL=https://<your-appwrite-function-domain>
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
EXPO_PUBLIC_APPWRITE_PROJECT_ID=<your-project-id>
EXPO_PUBLIC_APPWRITE_DATABASE_ID=<your-database-id>
EXPO_PUBLIC_APPWRITE_LEADS_TABLE_ID=<your-leads-table-id>
EXPO_PUBLIC_WEB_APP_URL=https://<your-expo-static-site-domain>
```

Existing deployments may also use `EXPO_PUBLIC_APPWRITE_LEADS_DATABASE_ID`
and `EXPO_PUBLIC_APPWRITE_LEADS_TABLEID`; these are accepted as aliases.

## Architecture

- `database/` — SQLite source of truth.
- `appwrite/` — Appwrite client, authentication, and lead upload sync.
- `services/leads.ts` — lead CRUD and workflow rules.
- `services/notifications.ts` — OS notification scheduling.
- `services/forms.ts` — Appwrite public-form integration boundary.
- `app/` — UI only.

## Local database migrations

The SQLite schema is defined in `database/schema.ts`. Generate a migration with
`npm run db:generate`; migrations are applied automatically when the local
database is opened. The initial migration preserves existing `leadgen.db`
tables and data.

## Important

The public-form endpoints in `services/forms.ts` are intentionally small integration points. They expect the authenticated Appwrite side to provide:

- `POST /agent/form-token` → `{ "token": "..." }`
- `POST /agent/form-token/disable`
- `POST /agent/form-token/regenerate` → `{ "token": "..." }`

The public URL is always based on the opaque form token, never on an agent ID or push token.

The authenticated Appwrite side also receives device registration at `POST /agent/push-device` with `{ deviceId, pushToken }`.

Create an Appwrite table with `fullName`, `PhoneNumber`, `idNumber`,
`dateToCall`, `TimeToCall` (string array), `package`, `location`,
`apartmentName`, `estateName`, `status`, `createdAt`, `updatedAt`, `ownerId`,
and `userId` columns. Enable row security and allow authenticated users to
create rows. Do not grant broad table-level read, update, or delete access.
Lead sync stores the authenticated user's ID in both `ownerId` and `userId`,
and sets row-level read, update, and delete permissions only for that user.
Create an index on `userId` so cloud synchronization can query the user's rows.

Password reset is available through `sendPasswordResetOtp(email)` and
`resetPasswordWithOtp(userId, otp, newPassword)` in `appwrite/auth.ts`.
The email code is valid for 15 minutes; keep the returned `userId` while the
user enters the code and their new password.

The app provides signup, login, and password-reset screens, and requires an
authenticated Appwrite session to access lead management. Add the Android
package `com.leadgen.app` and iOS bundle ID `com.leadgen.app` as platforms in
your Appwrite project.

The public Wi-Fi application is available at `/apply?token=...` and does not
require an app login. Deploy the Expo web static export (`npx expo export
--platform web`) and set `EXPO_PUBLIC_WEB_APP_URL` to its origin before
building. Deploy `appwrite-functions/public-leads` as an Appwrite Function and
set `EXPO_PUBLIC_PUBLIC_FORM_FUNCTION_URL` to that function's endpoint
(`EXPO_PUBLIC_FORM_FUNCTION_URL` is accepted as a fallback). Configure its
server-only API key and token/leads table IDs as described in that function's
README; allow the deployed website origin in `PUBLIC_FORM_ORIGINS`.
