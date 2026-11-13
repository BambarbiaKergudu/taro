import { ApiError, apiRequest } from "@/kernel/api/client";

const pauseMs = 2000;

type Attempt = {
  id: number;
  controller: AbortController | null;
};

const attempts = new Map<string, Attempt>();

export function startReadingAttempt(scheme: string): { id: number; signal: AbortSignal } {
  const current = attempts.get(scheme) ?? { id: 0, controller: null };
  current.id += 1;
  current.controller?.abort();
  current.controller = new AbortController();
  attempts.set(scheme, current);
  return { id: current.id, signal: current.controller.signal };
}

export function cancelReadingAttempt(scheme: string): void {
  const current = attempts.get(scheme);
  if (!current) {
    return;
  }
  current.id += 1;
  current.controller?.abort();
  current.controller = null;
}

export function readingAttemptIsCurrent(scheme: string, id: number): boolean {
  return attempts.get(scheme)?.id === id;
}

export async function requestModelReading<T>(path: string, body: string, signal?: AbortSignal): Promise<T> {
  const started = Date.now();
  try {
    return await apiRequest<T>(path, { method: "POST", body, retries: 0, signal });
  } catch (error) {
    if (signal?.aborted || !modelMayAskToWait(error)) {
      throw error;
    }
    await pause(pauseMs - (Date.now() - started), signal);
    return apiRequest<T>(path, { method: "POST", body, retries: 0, signal });
  }
}

export async function waitBeforeReadingError(startedAt: number, signal?: AbortSignal): Promise<void> {
  try {
    await pause(pauseMs - (Date.now() - startedAt), signal);
  } catch {
    return;
  }
}

function modelMayAskToWait(error: unknown): boolean {
  if (!(error instanceof ApiError)) {
    return true;
  }
  return error.status === 0 || error.status >= 500;
}

function pause(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(aborted());
  }
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(aborted());
    };
    signal?.addEventListener("abort", onAbort);
  });
}

function aborted(): Error {
  const error = new Error("The reading was cancelled");
  error.name = "AbortError";
  return error;
}
