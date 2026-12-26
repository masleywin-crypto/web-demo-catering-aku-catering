import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F6F1E9] px-4 text-center text-[#32251F]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#9F7F52]">
        HALAMAN 404
      </p>
      <h1 className="mt-3 font-editorial text-6xl font-medium">Tidak Ditemukan</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#655C54]">
        Maaf, halaman yang Anda cari mungkin telah dipindahkan atau alamat tautan kurang tepat.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Kembali ke Beranda
        </Link>
        <Link href="/menu" className="btn-secondary">
          Jelajahi Menu
        </Link>
      </div>
    </div>
  );
}
