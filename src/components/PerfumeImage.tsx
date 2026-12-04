import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface PerfumeImageProps {
  src: string;
  alt: string;
  brand: string;
  className?: string;
  priority?: boolean;
}

export function PerfumeImage({
  src,
  alt,
  brand,
  className = '',
  priority = false,
}: PerfumeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F4F1EA] text-[#6B655D] px-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Sparkles className="w-6 h-6 text-[#9A7B4F] mb-2" aria-hidden="true" />
        <span className="text-[11px] tracking-widest uppercase font-medium text-[#8F6D3F]">
          {brand}
        </span>
        <span className="text-xs mt-1 line-clamp-2 text-[#171614] font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
