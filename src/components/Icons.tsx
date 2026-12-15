import React, { useEffect, useRef, useState } from 'react';

interface IconProps {
  className?: string;
}

const baseProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'square' as const,
  strokeLinejoin: 'miter' as const,
  'aria-hidden': true as const,
};

export const IconPressHome: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg {...baseProps} className={className}>
    <path d="M4 5H18V19H4V5Z" />
    <path d="M18 9H20V19H6" />
    <path d="M7.5 9H14.5" />
    <path d="M7.5 12.5H14.5" />
    <path d="M7.5 16H11.5" />
  </svg>
);

export const IconDossierVerify: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg {...baseProps} className={className}>
    <path d="M12 3L4.5 6.5V12.5C4.5 16.8 7.7 20.1 12 21.5C16.3 20.1 19.5 16.8 19.5 12.5V6.5L12 3Z" />
    <path d="M9 12.2L11.2 14.4L15.4 9.8" />
  </svg>
);

export const IconForensicLoupe: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg {...baseProps} className={className}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15L20 20" />
    <path d="M8 10.5H13" />
    <path d="M10.5 8V13" />
  </svg>
);

export const IconObservatory: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg {...baseProps} className={className}>
    <path d="M3 12C5.2 7.8 8.3 6 12 6C15.7 6 18.8 7.8 21 12C18.8 16.2 15.7 18 12 18C8.3 18 5.2 16.2 3 12Z" />
    <circle cx="12" cy="12" r="2.75" />
  </svg>
);

export const IconArrowLeft: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M19 12H5" />
    <path d="M10.5 6.5L5 12L10.5 17.5" />
  </svg>
);

export const IconChevronRight: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M9.5 6L15.5 12L9.5 18" />
  </svg>
);

export const IconChevronLeft: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M14.5 6L8.5 12L14.5 18" />
  </svg>
);

export const IconChevronDown: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M6 9.5L12 15.5L18 9.5" />
  </svg>
);

export const IconCheckMark: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <rect x="3.5" y="3.5" width="17" height="17" />
    <path d="M8 12.2L10.8 15L16.2 9.2" />
  </svg>
);

export const IconAlertMark: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M12 4L21 19.5H3L12 4Z" />
    <path d="M12 10V13.8" />
    <path d="M12 16.8H12.01" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M6 6L18 18" />
    <path d="M18 6L6 18" />
  </svg>
);

export const IconReset: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M4.5 12A7.5 7.5 0 1 0 7 6.4" />
    <path d="M4.5 4.5V8.5H8.5" />
  </svg>
);

export const IconZoomIn: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15L19.5 19.5" />
    <path d="M8 10.5H13" />
    <path d="M10.5 8V13" />
  </svg>
);

export const IconZoomOut: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15L19.5 19.5" />
    <path d="M8 10.5H13" />
  </svg>
);

export const IconUpload: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M12 15.5V4.5" />
    <path d="M7.5 9L12 4.5L16.5 9" />
    <path d="M4.5 15.5V19.5H19.5V15.5" />
  </svg>
);

export const IconDownload: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M12 4.5V15.5" />
    <path d="M7.5 11L12 15.5L16.5 11" />
    <path d="M4.5 15.5V19.5H19.5V15.5" />
  </svg>
);

export const IconCrop: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M7 3.5V17H20.5" />
    <path d="M3.5 7H17V20.5" />
  </svg>
);

export const IconSunLight: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <circle cx="12" cy="12" r="3.8" />
    <path d="M12 3.5V5.5" />
    <path d="M12 18.5V20.5" />
    <path d="M3.5 12H5.5" />
    <path d="M18.5 12H20.5" />
    <path d="M6 6L7.4 7.4" />
    <path d="M16.6 16.6L18 18" />
    <path d="M18 6L16.6 7.4" />
    <path d="M7.4 16.6L6 18" />
  </svg>
);

export const IconCameraAngle: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M4 8.5H8L9.5 6.5H14.5L16 8.5H20V18.5H4V8.5Z" />
    <circle cx="12" cy="13.5" r="2.75" />
  </svg>
);

export const IconLock: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <rect x="5" y="10.5" width="14" height="9.5" />
    <path d="M8.5 10.5V7.5A3.5 3.5 0 0 1 15.5 7.5V10.5" />
  </svg>
);

export const IconPlus: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M12 5V19" />
    <path d="M5 12H19" />
  </svg>
);

export const IconTrash: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M4.5 7H19.5" />
    <path d="M9 7V4.5H15V7" />
    <path d="M6.5 7L7.5 19.5H16.5L17.5 7" />
    <path d="M10.5 11V16" />
    <path d="M13.5 11V16" />
  </svg>
);

export const IconEyeOff: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg {...baseProps} className={className}>
    <path d="M3 12C5.2 7.8 8.3 6 12 6C15.7 6 18.8 7.8 21 12C18.8 16.2 15.7 18 12 18C8.3 18 5.2 16.2 3 12Z" />
    <path d="M4.5 4.5L19.5 19.5" />
  </svg>
);

export const IconBrokenFrame: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg {...baseProps} className={className}>
    <rect x="3.5" y="4.5" width="17" height="15" />
    <path d="M4 16L9 11.5L12.5 14.5L15.5 11.5L20 15.5" />
    <path d="M5 5L19 19" />
  </svg>
);

/** Smoothly counts numeric values over 220ms for tactile points feedback */
export const AnimatedNumber: React.FC<{ value: number; className?: string }> = ({
  value,
  className = '',
}) => {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const duration = 220;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <span className={`tabular-nums ${className}`}>{display}</span>;
};
