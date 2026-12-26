import type { ApiResponse } from "../types";

/**
 * Server-only adapter for Google Sheets + Google Apps Script Web App.
 * Used when DATA_BACKEND=sheets.
 * NEVER import this module into Client Components.
 */
export async function callGasBackend<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<T> {
  const gasUrl = process.env.GAS_WEB_APP_URL;
  const gasSecret = process.env.GAS_SHARED_SECRET;

  if (!gasUrl || !gasSecret) {
    throw new Error(
      "DATA_BACKEND=sheets aktif tetapi GAS_WEB_APP_URL atau GAS_SHARED_SECRET belum dikonfigurasi di server."
    );
  }

  const response = await fetch(gasUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      secret: gasSecret,
      action,
      payload,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Google Apps Script mengembalikan HTTP ${response.status}.`);
  }

  const result = (await response.json()) as ApiResponse<T>;
  if (!result.success) {
    throw new Error(result.message || `Aksi GAS "${action}" gagal diproses.`);
  }

  return result.data as T;
}
