"use client";

import { LOCAL_IMAGE_ASSETS } from "@/lib/image-map";
import { SafeImage } from "@/components/ui/SafeImage";

interface AssetPathPickerProps {
  label: string;
  value: string;
  onChange: (nextPath: string) => void;
}

export function AssetPathPicker({ label, value, onChange }: AssetPathPickerProps) {
  return (
    <div className="space-y-2 border border-[#DFD4C5] bg-[#FBF9F6] p-3">
      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#32251F]">
        {label}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="h-16 w-24 shrink-0 overflow-hidden border border-[#DFD4C5] bg-[#EFE7DC]">
          <SafeImage src={value} alt="Preview aset" className="h-full w-full object-cover" />
        </div>
        <div className="flex-1 space-y-2">
          <select
            aria-label={`Pilih aset lokal untuk ${label}`}
            value={LOCAL_IMAGE_ASSETS.some((a) => a.path === value) ? value : "__custom__"}
            onChange={(e) => {
              if (e.target.value !== "__custom__") {
                onChange(e.target.value);
              }
            }}
            className="input-editorial !py-2 text-xs"
          >
            {LOCAL_IMAGE_ASSETS.map((asset) => (
              <option key={asset.path} value={asset.path}>
                {asset.label} ({asset.path})
              </option>
            ))}
            <option value="__custom__">Path kustom di /public/images/...</option>
          </select>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/menu/nama-file.jpg"
            className="input-editorial !py-2 text-xs"
          />
        </div>
      </div>
      <p className="text-[11px] text-[#655C54]">
        Phase 1 MVP: pilih foto yang sudah berada di <code>/public/images/</code>. Untuk foto baru, taruh file di folder tersebut lalu redeploy (upload langsung hadir di Phase 3).
      </p>
    </div>
  );
}
