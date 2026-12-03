# LeadGen public lead form

This is a standalone Vite site for submitting a lead without installing or opening
the LeadGen app. The Appwrite site configuration builds this directory directly.

## Configure

Copy `.env.example` to `.env` and set:

- `VITE_APPWRITE_ENDPOINT` to the Appwrite API endpoint.
- `VITE_APPWRITE_PROJECT_ID` to the project ID.
- `VITE_LEAD_FORM_FUNCTION_ID` to the deployed public lead function ID.

These are public client configuration values; do not put function secrets in
`VITE_*` variables. Configure any function execution permissions and allowed
site origins in Appwrite.

## Run locally

```sh
npm install
npm run dev
```

Build the static site with `npm run build`.

## Share links

Add the agent's Appwrite user ID as the `agentId` query parameter:

```text
https://your-public-site.example/?agentId=AGENT_USER_ID
```

The site submits the application to the configured function with the agent ID
as `leadData.userId`.
