import { NextResponse } from "next/server";
import { apiError } from "@/lib/api-response";
import {
  authenticateAdminLogin,
  getAuthCookieOptions,
  getCurrentAuthModeLabel,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit({
      key: `login:${ip}`,
      limit: 10,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return apiError(
        `Terlalu banyak percobaan login. Coba lagi dalam ${rate.retryAfterSec} detik.`,
        "RATE_LIMITED",
        429
      );
    }

    const raw = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return apiError("Email dan kata sandi wajib diisi dengan format benar.", "VALIDATION_ERROR", 400);
    }

    const result = await authenticateAdminLogin(parsed.data.email, parsed.data.password);
    if (!result) {
      return apiError("Email atau kata sandi administrator tidak valid.", "INVALID_CREDENTIALS", 401);
    }

    const res = NextResponse.json({
      success: true,
      message: "Login berhasil",
      data: {
        user: result.user,
        authMode: getCurrentAuthModeLabel(),
      },
      errorCode: null,
    });

    res.cookies.set({
      ...getAuthCookieOptions(request),
      value: result.token,
    });

    return res;
  } catch (err) {
    console.error("[API POST /api/auth/login]", err);
    return apiError(
      err instanceof Error ? err.message : "Gagal memproses autentikasi admin.",
      "AUTH_ERROR",
      500
    );
  }
}
