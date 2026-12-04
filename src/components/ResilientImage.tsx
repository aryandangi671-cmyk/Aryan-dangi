import React, { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  priority?: boolean;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  aspectClassName = 'aspect-[16/10]',
  priority = false,
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const showFallback = !src || failed;

  return (
    <div
      className={`relative overflow-hidden bg-[#ECEAE4] dark:bg-[#111116] ${aspectClassName} ${className}`}
    >
      {showFallback ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFECE5] via-[#E5E1D8] to-[#DAD5C8] dark:from-[#121218] dark:via-[#0D0D11] dark:to-[#181510]">
          <svg
            aria-hidden="true"
            viewBox="0 0 64 64"
            className="w-10 h-10 mb-3 text-[#9C7838] dark:text-[#D2B478] opacity-70"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <rect x="8" y="8" width="48" height="48" rx="4" />
            <path d="M16 44L28 30L38 40L44 33L52 44" />
            <circle cx="23" cy="22" r="3" />
          </svg>
          <span className="font-display text-lg text-[#1A1A1F] dark:text-[#E7E4DC]">
            {fallbackLabel || alt}
          </span>
        </div>
      ) : (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#E8E5DE] dark:bg-[#141419]"
            />
          )}
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      )}
    </div>
  );
};
