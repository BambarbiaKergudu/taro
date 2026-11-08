const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function canSendCode(email: string): boolean {
  return emailPattern.test(normalizeEmail(email));
}

export function canVerifyCode(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}

export function tokenStillValid(expiresAtSeconds: number, nowMs: number): boolean {
  return expiresAtSeconds * 1000 - nowMs > 60_000;
}
