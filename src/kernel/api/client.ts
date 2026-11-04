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
  getToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
  retries?: number;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function createApiClient(options: ApiClientOptions) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const retries = options.retries ?? 2;

  return async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
    if (!options.baseUrl) {
      throw new ApiError("API base URL is not configured", 0);
    }

    const token = await options.getToken?.();
    const headers = new Headers(init.headers);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        const response = await fetchImpl(`${options.baseUrl}${path}`, {
          ...init,
          headers,
        });
        if (!response.ok) {
          throw new ApiError(`Request failed: ${response.status}`, response.status);
        }
        return (await response.json()) as T;
      } catch (error) {
        lastError = error;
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

export const apiRequest = createApiClient({ baseUrl: "" });
