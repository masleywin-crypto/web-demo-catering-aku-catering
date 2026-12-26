"use client";

import { useEffect, useState } from "react";
import { FALLBACK_IMAGE_PATH, resolveSafeImagePath } from "@/lib/image-map";

interface SafeImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function SafeImage({ src, alt, className = "", priority = false }: SafeImageProps) {
  const resolved = resolveSafeImagePath(src);
  const [imgSrc, setImgSrc] = useState(resolved);

  useEffect(() => {
    setImgSrc(resolved);
  }, [resolved]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      className={className}
      onError={() => {
        if (imgSrc !== FALLBACK_IMAGE_PATH) {
          setImgSrc(FALLBACK_IMAGE_PATH);
        }
      }}
    />
  );
}
