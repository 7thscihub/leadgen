# Lead-created push notification

This function sends an Expo push notification when a row is created in the
configured leads table. It targets the lead's `userId` and sends to valid Expo
tokens in the configured push-devices table.

## Appwrite setup

Create a `pushDevices` table in the leads database with string columns
`userId`, `deviceId`, and `pushToken`. Have the app's authenticated
`/agent/push-device` endpoint create or update rows in this table. Keep this
table row-secured; the function reads it with its server API key.

Add a string `userId` column to the leads table. Both lead-writing paths should
store the Appwrite user ID in this column.

Set these function variables:

- `APPWRITE_API_KEY` — server API key with database read access.
- `LEADS_DATABASE_ID`
- `LEADS_TABLE_ID`
- `PUSH_DEVICES_TABLE_ID`

Appwrite supplies `APPWRITE_FUNCTION_API_ENDPOINT` and
`APPWRITE_FUNCTION_PROJECT_ID`. The function is configured for row-create
events and filters wildcard events to the configured leads table.
