export type ApiSuccess<T> = T & { success: true };
export type ApiError = { success: false; message: string; details?: unknown };
