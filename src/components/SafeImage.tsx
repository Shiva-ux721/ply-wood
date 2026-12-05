import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE9DF] via-[#E5DACB] to-[#D6C5AE] text-[#3B2618] p-6 ${className}`}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-3 opacity-70"
        >
          <rect x="6" y="10" width="36" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="21" width="36" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
          <rect x="6" y="32" width="36" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <span className="text-xs font-medium text-center text-[#3B2618]/80 max-w-[180px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
