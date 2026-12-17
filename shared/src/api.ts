import type { Profile } from './profile.js';

export const MAX_PDF_BYTES = 5 * 1024 * 1024;
export type ApiFailure = { success: false; error: { code: string; message: string } };
export type ParseResponse = { success: true; data: Profile } | ApiFailure;
