import { addLead, registerPushDevice } from "./db/db.ts";
import type { Lead, FunctionContext, Request, Response } from "./types/types.ts";
import { RequestError } from "./errors/request-errors.ts"
import { getBody, getErrorStatus } from "./util/util.ts"


export default async ({ req, res, log, error }: FunctionContext) => {
    try {
        if (req.method.toUpperCase() !== "POST") {
            return res.empty()
        }
        const body = getBody(req);
        if (req.path === "/agent/push-device") {
            const jwt = req.headers?.["x-appwrite-user-jwt"];
            if (!jwt) {
                throw new RequestError("An authenticated Appwrite session is required.", 401);
            }
            if (
                typeof body.deviceId !== "string" ||
                !body.deviceId.trim() ||
                typeof body.pushToken !== "string" ||
                !/^(Expo|Exponent)PushToken\[[^\]]+\]$/.test(body.pushToken)
            ) {
                throw new RequestError("A valid device ID and Expo push token are required.");
            }

            const created = await registerPushDevice(
                jwt,
                body.deviceId.trim(),
                body.pushToken,
            );
            return res.json({ success: true, created }, created ? 201 : 200);
        }

        const leadData = body.leadData;
        if (!leadData || typeof leadData !== "object" || Array.isArray(leadData)) {
            throw new RequestError("Lead data must be a JSON object.");
        }
        const data = leadData as Record<string, unknown>;
        if (
            typeof data.phoneNumber !== "string" ||
            typeof data.dateToCall !== "string"
        ) {
            throw new RequestError("Phone number and follow-up date are required.");
        }

        const { newLead, agentId } = await addLead(data as Lead);
        log(`Lead ${newLead.$id} created for agent ${agentId}.`);
        return res.json(
            { success: true, leadId: newLead.$id },
            201,
        );
 
    } catch (caught) {
        const statusCode = getErrorStatus(caught);
        const message =
            caught instanceof RequestError
                ? caught.message
                : statusCode < 500
                ? "The request could not be completed."
                : "Internal server error.";

        if (caught instanceof Error) {
            error(caught.stack ?? caught.message);

            if (caught.cause instanceof Error) {
                error(`Caused by: ${caught.cause.stack ?? caught.cause.message}`);
            }

            if ("response" in caught && caught.response) {
                error(`Appwrite response: ${JSON.stringify(caught.response)}`);
            }
        } else {
            error(`Lead submission failed with an unknown error: ${JSON.stringify(caught)}`);
        }

        return res.json(
            {
                success: false,
                message,
                ...(process.env.APPWRITE_FUNCTION_ENV !== "production" &&
                    caught instanceof Error && { stack: caught.stack }),
            },
            statusCode,
        );
    }

};

