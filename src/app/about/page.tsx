import Link from "next/link";
import { ArrowRight, Award, Check, ChefHat, Clock, HeartHandshake, ShieldCheck } from "lucide-react";
import { getPublicCatalogData } from "@/lib/repositories";
import { PROCESS_STEPS, SERVICE_DEFINITIONS } from "@/lib/constants";
import { PublicShell } from "@/components/ui/PublicShell";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { settings } = await getPublicCatalogData();
  const missionPoints = settings.aboutMission
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  const verifiedTrust = settings.trustIndicators.filter((t) => t.isVerified);

  const brandValues = [
    {
      icon: ChefHat,
      title: "Rasa Konsisten",
      description:
        "Setiap menu dimasak memakai takaran resep terukur dan bahan segar pilihan agar kualitas rasa tetap terjaga di setiap porsi.",
    },
    {
      icon: ShieldCheck,
      title: "Dapur Higienis",
      description:
        "Kebersihan bahan, alat masak, hingga pengemasan menjadi prioritas utama dari proses persiapan sampai makanan tiba.",
    },
    {
      icon: Clock,
      title: "Tepat Waktu",
      description:
        "Jadwal masak dan pengiriman disusun mengikuti waktu acara Anda agar hidangan siap dinikmati tepat saat tamu datang.",
    },
    {
      icon: HeartHandshake,
      title: "Komunikasi Transparan",
      description:
        "Harga, isi paket, dan ongkos kirim dijelaskan sejak awal melalui konsultasi ramah tanpa biaya tersembunyi.",
    },
  ];

  return (
    <PublicShell settings={settings}>
      {/* Hero Banner */}
      <section className="border-b border-[#DFD4C5] bg-[#EFE7DC]/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <SectionHeading
            eyebrow={`TENTANG ${settings.brandName.toUpperCase()}`}
            title={settings.aboutHeadline}
            description={`${settings.brandName} — ${settings.tagline}. ${settings.editorialSubtitle}.`}
          />
        </div>
      </section>

      {/* Brand Story & Visual */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]">
              <SafeImage
                src={settings.aboutImagePath}
                alt={`Profil dapur dan sajian ${settings.brandName}`}
                className="h-full w-full object-cover"
                priority
              />
            </div>
            <div className="mt-4 flex items-center gap-4 border border-[#DFD4C5] bg-white p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#C4A477] bg-white p-0.5">
                <SafeImage
                  src={settings.logoPath}
                  alt={`Logo ${settings.brandName}`}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="font-editorial text-xl font-semibold text-[#32251F]">
                  {settings.brandName}
                </p>
                <p className="text-xs text-[#655C54]">{settings.tagline}</p>
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#9F7F52]">
              CERITA BRAND
            </p>
            <h2 className="font-editorial text-3xl font-medium leading-tight text-[#32251F] sm:text-4xl">
              Mengenal Lebih Dekat {settings.brandName}
            </h2>
            {settings.aboutStory.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-[#32251F]">
                {paragraph}
              </p>
            ))}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/menu" className="btn-primary">
                Lihat Katalog Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-secondary">
                Hubungi Tim Kami
              </Link>
            </div>
          </div>
        </div>

        {/* Verified Highlights */}
        {verifiedTrust.length > 0 && (
          <div className="mt-16 grid grid-cols-2 divide-x divide-[#DFD4C5] border border-[#DFD4C5] bg-white lg:grid-cols-4">
            {verifiedTrust.map((item) => (
              <div key={item.id} className="px-4 py-7 text-center">
                <p className="font-editorial text-2xl font-semibold text-[#32251F] sm:text-3xl">
                  {item.value}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#655C54]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Visi & Misi */}
      <section className="border-y border-[#DFD4C5] bg-[#242321] text-[#F6F1E9]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="border border-[#3D3732] bg-[#2C2926] p-8">
              <Award className="h-6 w-6 text-[#C4A477]" />
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C4A477]">
                VISI KAMI
              </p>
              <p className="mt-3 font-editorial text-2xl leading-snug text-[#F6F1E9] sm:text-3xl">
                {settings.aboutVision}
              </p>
            </div>
            <div className="border border-[#3D3732] bg-[#2C2926] p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C4A477]">
                MISI KAMI
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#E3D9CB] sm:text-base">
                {missionPoints.length > 0 ? (
                  missionPoints.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#C4A477]" />
                      <span>{point}</span>
                    </li>
                  ))
                ) : (
                  <li>{settings.aboutMission}</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Nilai & Standar Brand */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <SectionHeading
          eyebrow="NILAI & STANDAR KERJA"
          title={`Mengapa Memilih ${settings.brandName}?`}
          description="Empat prinsip dasar yang kami pegang dalam menyiapkan makanan untuk setiap acara pelanggan."
          align="center"
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {brandValues.map((val) => {
            const Icon = val.icon;
            return (
              <div key={val.title} className="editorial-card p-6">
                <div className="flex h-11 w-11 items-center justify-center border border-[#C4A477]/60 bg-[#EFE7DC]">
                  <Icon className="h-5 w-5 text-[#32251F]" />
                </div>
                <h3 className="mt-4 font-editorial text-2xl font-medium text-[#32251F]">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#655C54]">
                  {val.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Layanan Ringkas */}
      <section className="border-t border-[#DFD4C5] bg-[#EFE7DC]/55">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="CAKUPAN LAYANAN"
            title="Siap Mendampingi Berbagai Jenis Acara"
            align="center"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_DEFINITIONS.map((svc) => (
              <Link
                key={svc.slug}
                href={`/services/${svc.slug}`}
                className="border border-[#DFD4C5] bg-white p-5 transition-colors hover:border-[#C4A477]"
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9F7F52]">
                  {svc.eyebrow}
                </p>
                <h3 className="mt-1 font-editorial text-xl font-medium text-[#32251F]">
                  {svc.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#655C54]">
                  {svc.summary}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Alur Kerja */}
      <section className="border-t border-[#DFD4C5] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="CARA KAMI BEKERJA"
            title="Proses Konsultasi & Persiapan"
            align="center"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((s) => (
              <div key={s.number} className="border border-[#DFD4C5] bg-[#FBF9F6] p-6">
                <p className="font-editorial text-3xl text-[#C4A477]">{s.number}</p>
                <h3 className="mt-3 font-editorial text-xl font-medium text-[#32251F]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#655C54]">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/inquiry" className="btn-primary">
              Mulai Konsultasi Acara
            </Link>
            <Link href="/kalkulator" className="btn-secondary">
              Coba Kalkulator Catering
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
