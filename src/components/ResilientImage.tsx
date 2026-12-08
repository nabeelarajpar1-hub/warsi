import React, { useState } from 'react';
import { Shirt } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#ECE8DF] via-[#E5E0D5] to-[#D7D0C3] flex flex-col items-center justify-center p-6 text-center text-[#3F3F46]"
      >
        <Shirt className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.25} />
        <span className="font-serif text-sm tracking-wide text-[#18181B]">
          WARSI GARMENTS
        </span>
        {fallbackLabel && (
          <span className="mt-1 text-xs text-[#52525B] line-clamp-2 max-w-[18ch]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
