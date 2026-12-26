import crypto from "crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export const ADMIN_SESSION_COOKIE = "aku_catering_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

export interface AdminSessionUser {
  id: string;
  email: string;
  mode: "demo" | "supabase";
}

function getAuthMode(): "demo" | "supabase" {
  return process.env.AUTH_MODE === "supabase" ? "supabase" : "demo";
}

function getDemoCredentials(): { email: string; password: string } {
  // Server-only defaults for instant client demo pitching (override via .env.local!)
  return {
    email: (process.env.DEMO_ADMIN_EMAIL || "admin@akucatering.id").trim().toLowerCase(),
    password: process.env.DEMO_ADMIN_PASSWORD || "AkuCatering2026!",
  };
}

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) return configured;
  // Deterministic server-only dev fallback so cookies stay valid across HMR
  return crypto
    .createHash("sha256")
    .update(`aku-catering-demo-secret:${process.cwd()}`)
    .digest("hex");
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createDemoSessionToken(email: string): string {
  const payload = {
    id: "demo-admin-1",
    email,
    mode: "demo" as const,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = signPayload(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifyDemoSessionToken(token: string): AdminSessionUser | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) return null;

  const expected = signPayload(payloadB64);
  if (!safeEqualString(signature, expected)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      id?: string;
      email?: string;
      mode?: string;
      exp?: number;
    };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.email || !parsed.id || parsed.mode !== "demo") return null;
    return { id: parsed.id, email: parsed.email, mode: "demo" };
  } catch {
    return null;
  }
}

export async function authenticateAdminLogin(
  email: string,
  password: string
): Promise<{ user: AdminSessionUser; token: string } | null> {
  const mode = getAuthMode();

  if (mode === "supabase") {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const allowlist = (process.env.ADMIN_USER_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!supabaseUrl || !supabaseAnonKey || allowlist.length === 0) {
      throw new Error(
        "Konfigurasi Supabase Auth belum lengkap (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, ADMIN_USER_IDS)."
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user || !data.session) {
      return null;
    }

    if (!allowlist.includes(data.user.id)) {
      return null;
    }

    return {
      user: {
        id: data.user.id,
        email: data.user.email || email,
        mode: "supabase",
      },
      token: data.session.access_token,
    };
  }

  // Demo server-side login
  const expected = getDemoCredentials();
  const emailMatch = safeEqualString(email.trim().toLowerCase(), expected.email);
  const passwordMatch = safeEqualString(password, expected.password);
  if (!emailMatch || !passwordMatch) {
    return null;
  }

  const token = createDemoSessionToken(expected.email);
  return {
    user: { id: "demo-admin-1", email: expected.email, mode: "demo" },
    token,
  };
}

export async function getAdminSessionFromRequest(
  request?: Request
): Promise<AdminSessionUser | null> {
  let token: string | undefined;

  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.toLowerCase().startsWith("bearer ")) {
      token = authHeader.slice(7).trim();
    } else {
      const cookieHeader = request.headers.get("cookie") || "";
      const pairs = cookieHeader.split(";").map((c) => c.trim());
      for (const pair of pairs) {
        const eqIdx = pair.indexOf("=");
        if (eqIdx === -1) continue;
        const key = pair.slice(0, eqIdx).trim();
        if (key === ADMIN_SESSION_COOKIE) {
          token = decodeURIComponent(pair.slice(eqIdx + 1));
          break;
        }
      }
    }
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  }

  if (!token) return null;

  const mode = getAuthMode();
  if (mode === "supabase") {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const allowlist = (process.env.ADMIN_USER_IDS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!supabaseUrl || !supabaseAnonKey || allowlist.length === 0) return null;

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user || !allowlist.includes(data.user.id)) {
      return null;
    }

    return {
      id: data.user.id,
      email: data.user.email || "",
      mode: "supabase",
    };
  }

  return verifyDemoSessionToken(token);
}

export function getAuthCookieOptions(request?: Request) {
  let isHttps = process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false;
  if (request) {
    const proto = request.headers.get("x-forwarded-proto");
    if (proto) {
      isHttps = proto.split(",")[0].trim() === "https";
    } else {
      isHttps = request.url.startsWith("https://");
    }
  }
  return {
    name: ADMIN_SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttps,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function getCurrentAuthModeLabel(): "demo" | "supabase" {
  return getAuthMode();
}

export function isUsingDefaultDemoCredentials(): boolean {
  return (
    getAuthMode() === "demo" &&
    !process.env.DEMO_ADMIN_EMAIL &&
    !process.env.DEMO_ADMIN_PASSWORD
  );
}
