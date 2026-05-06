import { env } from "@/config/env";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

type ApiErrorPayload = {
  message?: unknown;
  issues?: {
    fieldErrors?: Record<string, string[] | undefined>;
    formErrors?: string[];
  };
};

function getErrorMessage(payload: ApiErrorPayload | undefined) {
  const message = typeof payload?.message === "string" ? payload.message : "API request failed";
  const fieldErrors = payload?.issues?.fieldErrors;

  if (!fieldErrors) {
    return message;
  }

  const details = Object.entries(fieldErrors)
    .flatMap(([field, errors]) => (errors ?? []).map((error) => `${field}: ${error}`))
    .join("; ");

  return details ? `${message}. ${details}` : message;
}

export async function apiClient<TResponse>(path: string, options: RequestOptions = {}) {
  const { body, headers, ...init } = options;

  const response = await fetch(`${env.apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => undefined)) as ApiErrorPayload | undefined;
    throw new Error(getErrorMessage(payload));
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}
