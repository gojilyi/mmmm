import React, { useState } from 'react';
import { IconBrokenFrame } from './Icons';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  style,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F2EFE8] text-[#475569] p-6 text-center border border-[#D6D0C4] ${className}`}
        role="img"
        aria-label={alt}
      >
        <IconBrokenFrame className="w-7 h-7 mb-2 text-[#64748B]" />
        <span className="text-xs font-medium text-[#0F172A] max-w-xs leading-relaxed">
          تعذّر عرض الصورة الأرشيفية: {alt}
        </span>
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
      style={style}
    />
  );
};
