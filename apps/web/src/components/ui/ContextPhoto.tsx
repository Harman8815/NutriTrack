"use client";

import Image from "next/image";
import { useState } from "react";

interface ContextPhotoProps {
  src: string;
  alt: string;
  className: string;
}

export function ContextPhoto({ src, alt, className }: ContextPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className={`${className} bg-gradient-to-br from-brand-blue-soft via-section to-chart-cyan-soft`}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 640px) 42vw, 35vw"
      quality={75}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}