import { useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackLabel?: string;
}

export function EditorialImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
  fetchPriority = 'auto',
  fallbackLabel = 'ROSENOIRE Atelier',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#F3EFE8] via-[#EAE3D7] to-[#DFD7C8] flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <svg
          viewBox="0 0 48 48"
          className="w-8 h-8 text-[#7A5F42] mb-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden="true"
        >
          <path d="M16 10 L24 14 L32 10 L39 18 L34 22 L31 17 L31 38 L17 38 L17 17 L14 22 L9 18 Z" />
        </svg>
        <span className="font-display text-lg tracking-wide text-[#1A1918]">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
