/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  WEDDING CONFIGURATION — the single source of truth for this invitation.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Every piece of wedding-specific content lives here. Components never
 *  hard-code names, dates, venues or copy — to reuse this site for another
 *  EverAfter Studio couple, edit this file (and swap the files in /public).
 *
 *  ⚠️  Values marked  PLACEHOLDER  have NOT been confirmed by the couple.
 *      Replace them, then flip the matching flag in `confirmed` to `true`.
 *      While any flag is `false`, a small reminder badge is shown in
 *      development (never in production builds).
 */

export type PhotoPlaceholder = "couple" | "bouquet" | "landscape" | "rings" | "families";

export interface WeddingPhoto {
  /** Path under /public, e.g. "/images/gallery/01.jpg". `null` → elegant placeholder art. */
  src: string | null;
  alt: string;
  /** Illustration shown while `src` is null. */
  placeholder: PhotoPlaceholder;
}

export const wedding = {
  /** Confirmation status — keep `false` until the couple signs off. */
  confirmed: {
    date: true,
    times: false,
    venue: false,
    photos: false,
    music: false,
  },

  couple: {
    groom: { title: "Mr.", name: "Saw Nyi Nyi Htoo" },
    bride: { title: "Ms.", name: "Naw Calista" },
    /** Wax-seal monogram. */
    monogram: { first: "S", second: "N" },
  },

  event: {
    /** Wedding date, ISO calendar date (YYYY-MM-DD) at the venue. Confirmed: 14 February 2027. */
    date: "2027-02-14",
    /** PLACEHOLDER — ceremony start, 24h "HH:mm" local venue time. Drives the countdown. */
    ceremonyTime: "10:00",
    /** PLACEHOLDER — reception start, 24h "HH:mm" local venue time. */
    receptionTime: "12:30",
    /**
     * IANA time zone of the venue (confirmed: Malaysia). The countdown is computed
     * against this zone, so guests anywhere in the world see the correct time.
     * e.g. "Asia/Yangon", "Asia/Kuala_Lumpur", "Asia/Singapore".
     */
    timeZone: "Asia/Kuala_Lumpur",
    ceremonyLabel: "Wedding Ceremony",
    receptionLabel: "Wedding Reception",
  },

  venue: {
    /** PLACEHOLDER */
    name: "Venue Name (To Be Confirmed)",
    /** PLACEHOLDER */
    addressLines: ["Venue address to be confirmed"],
    /** PLACEHOLDER — text Google Maps searches for (name + full address works best). */
    mapsQuery: "",
    /**
     * Optional: a Google Maps embed URL ("Share → Embed a map" → src).
     * When empty, an illustrated map preview is shown instead.
     */
    mapEmbedUrl: "",
  },

  copy: {
    cordiallyInvited: "You are cordially invited to",
    weddingOf: "The Wedding Of",
    invitationMessage: [
      "Together with our families,",
      "we joyfully invite you to celebrate our wedding",
      "and the beginning of our new journey together.",
    ],
    countdownHeading: "Countdown to our wedding",
    countdownComplete: "Today we say “I do”",
    familiesHeading: "Our Families",
    familiesExcerpt:
      "With the blessings of our beloved parents and families, we warmly invite you to celebrate this special day with us.",
    familiesButton: "Meet Our Families",
    storyHeading: "Our Story",
    storyExcerpt:
      "A journey of two hearts, from the first meeting to this beautiful new chapter.",
    galleryHeading: "Our Gallery",
    rsvpHeading: "RSVP",
    rsvpMessage: "Will you be joining us? Please let us know by confirming your attendance.",
    venueHeading: "Venue Location",
    openInvitation: "Open Invitation",
  },

  /** Families preview image. `null` → illustrated placeholder (no family photos supplied yet). */
  familiesPhoto: {
    src: null,
    alt: "Our families",
    placeholder: "families",
  } satisfies WeddingPhoto as WeddingPhoto,

  /** The story preview photo. */
  storyPhoto: {
    src: null,
    alt: "Saw Nyi Nyi Htoo and Naw Calista",
    placeholder: "couple",
  } satisfies WeddingPhoto as WeddingPhoto,

  /** PLACEHOLDER — drop photos into /public/images/gallery and set `src`. */
  gallery: [
    { src: null, alt: "The couple", placeholder: "couple" },
    { src: null, alt: "Bridal bouquet", placeholder: "bouquet" },
    { src: null, alt: "A walk together", placeholder: "landscape" },
    { src: null, alt: "Wedding rings", placeholder: "rings" },
    { src: null, alt: "The couple", placeholder: "couple" },
    { src: null, alt: "Wedding flowers", placeholder: "bouquet" },
  ] as WeddingPhoto[],

  music: {
    /** PLACEHOLDER — local audio file under /public. Replace with the couple's chosen song. */
    src: "/audio/placeholder-wedding-theme.wav",
    volume: 0.45,
    /**
     * Music is ON by default. Browsers block sound until the guest's first
     * tap/click/key press, so playback starts immediately where allowed,
     * otherwise on that first interaction anywhere on the page.
     */
    defaultOn: true,
    /** Start the music when the guest taps "Open Invitation" (a user gesture, so it's not autoplay). */
    startOnOpen: true,
  },

  /** Routes for the pages that will be built later. */
  routes: {
    families: "/families",
    story: "/our-story",
    gallery: "/gallery",
    rsvp: "/rsvp",
  },

  /** Social sharing (Open Graph) — the preview shown on WhatsApp, Facebook, Messenger… */
  site: {
    /**
     * Public site URL used for absolute share-image links. Leave empty on Vercel:
     * the production domain is detected automatically. Set it if you add a
     * custom domain, e.g. "https://sn-wedding.com".
     */
    url: "" as string,
    shareTitle: "The Wedding of Saw Nyi Nyi Htoo & Naw Calista",
    shareDescription: "You are cordially invited to celebrate the wedding of Saw Nyi Nyi Htoo and Naw Calista.",
    /** Regenerate with `npm run generate:og` (see scripts/generate-og-image.mjs). */
    ogImage: "/images/wedding-og.jpg",
    /** Bump after regenerating so WhatsApp / Facebook drop their cached copy. */
    ogImageVersion: 1,
  },

  studio: {
    name: "EverAfter Studio",
    subtitle: "Wedding Invitation",
    tagline: "Your love. Your story. Forever.",
  },
} as const;

export type Wedding = typeof wedding;

// ── Derived helpers ──────────────────────────────────────────────────────────

export const groomFullName = `${wedding.couple.groom.title} ${wedding.couple.groom.name}`;
export const brideFullName = `${wedding.couple.bride.title} ${wedding.couple.bride.name}`;
export const coupleShortNames = `${wedding.couple.groom.name} & ${wedding.couple.bride.name}`;

/**
 * Absolute base URL for metadata. Order: explicit config → Vercel production
 * domain (set automatically by Vercel at build time) → Vercel deployment URL
 * → local dev.
 */
export function siteUrl(): string {
  if (wedding.site.url) return wedding.site.url.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function googleMapsUrl(): string {
  const q = wedding.venue.mapsQuery || [wedding.venue.name, ...wedding.venue.addressLines].join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
