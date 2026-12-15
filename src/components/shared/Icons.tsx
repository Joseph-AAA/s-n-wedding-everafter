import type { SVGProps } from "react";

/** Thin-line icon set matching the gold line-art in the reference designs. */
type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 24, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const CalendarIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 9.5h17M8 3v4M16 3v4" />
    <path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1M15.5 16.5h1" strokeWidth={1.8} />
  </Base>
);

export const HeartIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />
  </Base>
);

export const GalleryIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="1.5" />
    <rect x="5.8" y="6.8" width="12.4" height="10.4" rx=".6" />
    <path d="m6.5 16 3.6-4 2.6 2.7 1.8-1.8 2.9 3.1" />
    <circle cx="15" cy="9.6" r="1.1" />
  </Base>
);

export const EnvelopeIcon = (p: IconProps) => (
  <Base {...p}>
    <rect x="3" y="5.5" width="18" height="13" rx="1.6" />
    <path d="m3.5 6.5 8.5 6.6 8.5-6.6M3.6 18l6.5-6M20.4 18l-6.5-6" />
  </Base>
);

export const PinIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 1 1 13 0C18.5 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.8" r="2.4" />
  </Base>
);

export const FamilyIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="8" cy="7" r="2.6" />
    <circle cx="16" cy="7" r="2.6" />
    <path d="M3.5 20v-3.2A4.5 4.5 0 0 1 8 12.3a4.5 4.5 0 0 1 3 1.2M20.5 20v-3.2A4.5 4.5 0 0 0 16 12.3a4.5 4.5 0 0 0-3 1.2" />
    <path d="M12 20.5s-3-1.8-3-4a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2.2-3 4-3 4Z" />
  </Base>
);

export const BookIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
    <path d="M12 6.5v13M6 8.5c1.6 0 3 .3 4 .8M6 11.5c1.6 0 3 .3 4 .8M14 9.3c1-.5 2.4-.8 4-.8M14 12.3c1-.5 2.4-.8 4-.8" />
  </Base>
);

export const UserIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="8" r="3.8" />
    <path d="M4.5 20.5c.6-4.2 3.6-6.8 7.5-6.8s6.9 2.6 7.5 6.8" />
  </Base>
);

export const RingIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="14.5" r="5.8" />
    <path d="m9.6 8.9-1.4-2.6L10 4h4l1.8 2.3-1.4 2.6M8.2 6.3h7.6" />
  </Base>
);

export const CameraIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h2.6l1.6-2.2h5.6L16.4 7H19a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18Z" />
    <circle cx="12" cy="13" r="3.6" />
    <path d="M17.3 9.8h.4" strokeWidth={1.8} />
  </Base>
);

export const CloseIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Base>
);

export const ZoomIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="m15 15 5 5M10.5 8v5M8 10.5h5" />
  </Base>
);

export const ClockIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.2V12l3.2 2" />
  </Base>
);

export const GlassesIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 3.5h5l-.4 5a2.1 2.1 0 0 1-4.2 0L5 3.5ZM14 3.5h5l-.4 5a2.1 2.1 0 0 1-4.2 0L14 3.5Z" transform="rotate(-8 7.5 6)" />
    <path d="M7.2 10.6v8.5M5 19.3h4.4M16.8 10.4v8.6M14.6 19.3H19" />
    <path d="M11 2.2l.6-1.2M12.6 3l1-.8M10 3l-1-.7" />
  </Base>
);

export const HomeIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 11 12 4.5l8 6.5" />
    <path d="M6 9.6V19.5h12V9.6" />
    <path d="M10 19.5v-5h4v5" />
  </Base>
);

export const MusicIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 17.5V6l10-2v11.5" />
    <circle cx="6.8" cy="17.5" r="2.2" />
    <circle cx="16.8" cy="15.5" r="2.2" />
  </Base>
);

export const ArrowRightIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5" />
  </Base>
);

export const ExternalIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M8 16 17 7M9.5 7H17v7.5" />
  </Base>
);

export const ChevronLeftIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M14.5 6 8.5 12l6 6" />
  </Base>
);

export const ChevronRightIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m9.5 6 6 6-6 6" />
  </Base>
);

/** Sound waves shown next to "Music On". */
export const WavesIcon = ({ muted, ...p }: IconProps & { muted?: boolean }) => (
  <Base {...p}>
    <circle cx="5" cy="12" r="1.2" fill="currentColor" />
    {muted ? (
      <path d="m10 9 6 6M16 9l-6 6" />
    ) : (
      <>
        <path d="M9 9a4.2 4.2 0 0 1 0 6" />
        <path d="M12.5 6.5a7.8 7.8 0 0 1 0 11" />
        <path d="M16 4a11.4 11.4 0 0 1 0 16" />
      </>
    )}
  </Base>
);

export const PhoneIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M6.6 3.8 9 3.5l1.6 4-1.9 1.3a10.5 10.5 0 0 0 6.5 6.5l1.3-1.9 4 1.6-.3 2.4a2 2 0 0 1-2.1 1.7C10.4 18.6 5.4 13.6 4.9 5.9a2 2 0 0 1 1.7-2.1Z" />
  </Base>
);

export const GuestsIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 19.5v-1.8A4.7 4.7 0 0 1 8.2 13h1.6a4.7 4.7 0 0 1 4.7 4.7v1.8" />
    <circle cx="16.8" cy="8.8" r="2.3" />
    <path d="M16.4 13.3h.9a3.7 3.7 0 0 1 3.7 3.7v1.6" />
  </Base>
);

export const MessageIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 5.5h16a1 1 0 0 1 1 1V16a1 1 0 0 1-1 1h-9l-4.5 3.5V17H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z" />
    <path d="M8 11.3h.01M12 11.3h.01M16 11.3h.01" strokeWidth={2.2} />
  </Base>
);

export const InfoIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.2M12 7.8h.01" strokeWidth={1.6} />
  </Base>
);

export const CheckIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="m5 12.5 4.2 4.2L19 7" />
  </Base>
);

export const CheckCircleIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m8 12.3 2.8 2.8L16.2 9.6" />
  </Base>
);

export const XCircleIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </Base>
);

export const SendIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20.5 3.5 3.5 10.6l6.6 2.8 2.8 6.6 7.6-16.5ZM10.1 13.4l4.6-4.6" />
  </Base>
);

export const AlertIcon = (p: IconProps) => (
  <Base {...p}>
    <path d="M10.4 4.4 2.9 17.6A1.9 1.9 0 0 0 4.5 20.5h15a1.9 1.9 0 0 0 1.6-2.9L13.6 4.4a1.9 1.9 0 0 0-3.2 0Z" />
    <path d="M12 9.5v4.6M12 17h.01" strokeWidth={1.6} />
  </Base>
);

export const GlobeIcon = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5Z" />
  </Base>
);
