import { z } from 'zod';

export function safeUrl(value: string | null | undefined): string | null {
  if (!value || !/^https?:\/\//iu.test(value) || /[\p{Cc}\s\\]/u.test(value)) return null;
  try {
    const url = new URL(value);
    return url.username || url.password ? null : url.href;
  } catch {
    return null;
  }
}

const emailSchema = z.email();

export function emailAddress(value: string | null): string | null {
  return emailSchema.safeParse(value).success ? value : null;
}

export function phoneNumber(value: string | null): string | null {
  if (!value || !/^\+?[\d(). -]+$/u.test(value)) return null;
  const digits = value.replace(/\D/gu, '');
  return digits.length >= 7 && digits.length <= 15 ? value : null;
}
