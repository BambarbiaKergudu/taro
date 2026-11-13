export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type ApiClientOptions = {
  baseUrl: string;
  apiKey?: string;
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  retries?: number;
};

export type ApiRequestInit = RequestInit & {
  retries?: number;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createApiClient(options: ApiClientOptions) {
  const fetchImpl = options.fetchImpl ?? fetch;

  return async function apiRequest<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
    if (!options.baseUrl) {
      throw new ApiError("API base URL is not configured", 0);
    }

    const { retries: attemptRetries, ...request } = init;
    const retries = attemptRetries ?? options.retries ?? 2;
    const headers = new Headers(request.headers);
    if (options.apiKey && !headers.has("apikey")) {
      headers.set("apikey", options.apiKey);
    }
    if (!headers.has("Authorization")) {
      const token = (await options.getToken?.()) || options.apiKey;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }
    if (request.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const response = await fetchImpl(`${options.baseUrl}${path}`, {
          ...request,
          headers,
        });
        if (!response.ok) {
          throw new ApiError(await errorMessage(response), response.status);
        }
        return (await response.json()) as T;
      } catch (error) {
        lastError = error;
        if (request.signal?.aborted || (error instanceof Error && error.name === "AbortError")) {
          throw error;
        }
        const status = error instanceof ApiError ? error.status : 0;
        const retryable = status === 0 || status >= 500;
        if (!retryable || attempt === retries) {
          throw error;
        }
        await wait(200 * (attempt + 1));
      }
    }
    throw lastError;
  };
}

async function errorMessage(response: Response): Promise<string> {
  const fallback = `Request failed: ${response.status}`;
  try {
    const body = (await response.json()) as { msg?: unknown; error_description?: unknown; message?: unknown };
    for (const value of [body.msg, body.error_description, body.message]) {
      if (typeof value === "string" && value.trim()) {
        return value;
      }
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function supabaseUrl(): string {
  return (process.env.EXPO_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
}

export function supabaseAnonKey(): string {
  return process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

let readAccessToken = async (): Promise<string | null> => null;

export function setApiAccessToken(reader: () => Promise<string | null>): void {
  readAccessToken = reader;
}

export const apiRequest = createApiClient({
  baseUrl: supabaseUrl(),
  apiKey: supabaseAnonKey(),
  getToken: () => readAccessToken(),
});
