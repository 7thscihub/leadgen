import AsyncStorage from "@react-native-async-storage/async-storage";
import { LeadInput } from "@/types/lead";
import { getAccount } from "@/appwrite/client";

const BASE_URL =
  process.env.EXPO_PUBLIC_PUBLIC_FORM_FUNCTION_URL ||
  process.env.EXPO_PUBLIC_FORM_FUNCTION_URL ||
  "";

type FormServiceResponse = {
  token?: unknown;
  error?: unknown;
};

function getPublicSiteUrl() {
  const url = process.env.EXPO_PUBLIC_WEB_APP_URL;
  if (!url) throw new Error("EXPO_PUBLIC_WEB_APP_URL is not configured.");
  return url.replace(/\/+$/, "");
}

function getFormUrl(token: string) {
  return `${getPublicSiteUrl()}/apply?token=${encodeURIComponent(token)}`;
}

async function request(path: string, options: RequestInit = {}, authenticated = false) {
  if (!BASE_URL) throw new Error("EXPO_PUBLIC_FORM_FUNCTION_URL is not configured.");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (authenticated) {
    const { jwt } = await getAccount().createJWT();
    headers["X-Appwrite-User-JWT"] = jwt;
  }

  const response = await fetch(`${BASE_URL.replace(/\/+$/, "")}${path}`, {
    ...options,
    headers,
  });
  const result = await response.json() as FormServiceResponse;
  if (!response.ok) {
    throw new Error(
      typeof result.error === "string" ? result.error : `Form service returned ${response.status}.`
    );
  }
  return result;
}

async function getUserStorageKeys() {
  const user = await getAccount().get();
  return {
    tokenKey: `formToken:${user.$id}`,
    urlKey: `formUrl:${user.$id}`,
  };
}

async function createToken(path: string) {
  const { tokenKey, urlKey } = await getUserStorageKeys();
  const result = await request(path, { method: "POST", body: "{}" }, true);
  if (typeof result.token !== "string" || !result.token) {
    throw new Error("Form service returned an invalid share token.");
  }
  const url = getFormUrl(result.token);
  await AsyncStorage.multiSet([[tokenKey, result.token], [urlKey, url]]);
  return url;
}

export async function getOrCreateFormToken() {
  const { tokenKey, urlKey } = await getUserStorageKeys();
  const cachedToken = await AsyncStorage.getItem(tokenKey);
  if (cachedToken) {
    const url = getFormUrl(cachedToken);
    await AsyncStorage.setItem(urlKey, url);
    return url;
  }
  return createToken("/agent/form-token");
}

export async function disableFormToken() {
  const { tokenKey, urlKey } = await getUserStorageKeys();
  await request("/agent/form-token/disable", { method: "POST", body: "{}" }, true);
  await AsyncStorage.multiRemove([tokenKey, urlKey]);
}

export async function regenerateFormToken() {
  return createToken("/agent/form-token/regenerate");
}

export async function submitPublicLead(token: string, lead: LeadInput) {
  if (!BASE_URL) throw new Error("EXPO_PUBLIC_FORM_FUNCTION_URL is not configured.");
  const response = await fetch(
    `${BASE_URL.replace(/\/+$/, "")}/form/${encodeURIComponent(token)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadData: {
          name: lead.name,
          phoneNumber: lead.phoneNumber,
          idNumber: lead.idNumber,
          dateToCall: lead.dateToCall,
          package: lead.package,
          location: lead.location,
          residence: lead.residence,
          estateName: lead.estateName,
          apartmentName: lead.apartmentName,
        },
      }),
    }
  );
  const result = await response.json() as FormServiceResponse;
  if (!response.ok) {
    throw new Error(
      typeof result.error === "string" ? result.error : `Form service returned ${response.status}.`
    );
  }
}
