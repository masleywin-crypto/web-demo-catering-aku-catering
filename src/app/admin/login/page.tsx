"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"demo" | "supabase">("demo");
  const [usingDefaults, setUsingDefaults] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((res) => {
        if (res?.data?.authenticated) {
          router.replace("/admin");
          return;
        }
        if (res?.data?.authMode) setAuthMode(res.data.authMode);
        if (res?.data?.usingDefaultDemoCreds) setUsingDefaults(true);
      })
      .catch(() => undefined);
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { success: boolean; message: string };
      if (!res.ok || !json.success) {
        setError(json.message || "Gagal login.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah saat menghubungi server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F1E9] px-4 py-16">
      <div className="w-full max-w-md border border-[#DFD4C5] bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#C4A477] bg-[#EFE7DC]">
            <Lock className="h-5 w-5 text-[#32251F]" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9F7F52]">
            AREA ADMINISTRATOR
          </p>
          <h1 className="mt-1.5 font-editorial text-4xl font-medium text-[#32251F]">
            Masuk Dashboard
          </h1>
          <p className="mt-2 text-xs text-[#655C54]">
            Mode autentikasi aktif:{" "}
            <strong className="text-[#32251F]">
              {authMode === "supabase" ? "Supabase Auth (Produksi)" : "Server Session Demo"}
            </strong>
          </p>
        </div>

        {usingDefaults && (
          <div className="mb-6 border border-[#C4A477] bg-[#EFE7DC] p-3.5 text-xs leading-relaxed text-[#32251F]">
            <p className="font-semibold">Akses Demo Lokal Aktif</p>
            <p className="mt-1 text-[#655C54]">
              Untuk mengganti kredensial sebelum deploy ke client, atur{" "}
              <code>DEMO_ADMIN_EMAIL</code> dan <code>DEMO_ADMIN_PASSWORD</code> di{" "}
              <code>.env.local</code> (atau aktifkan <code>AUTH_MODE=supabase</code>).
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-[#32251F]">
              Lihat default lokal di README.md bagian Login Demo.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 border border-[#C98E88] bg-[#F1E1DF] p-3 text-xs text-[#7A2B26]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
              Email Administrator
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@domainanda.id"
              className="input-editorial"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-xs font-semibold uppercase tracking-[0.14em] text-[#32251F]">
              Kata Sandi
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="input-editorial"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-7 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#655C54] hover:text-[#32251F]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Website Publik
          </Link>
        </div>
      </div>
    </div>
  );
}
