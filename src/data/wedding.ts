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

export type PhotoPlaceholder = "couple" | "bouquet" | "landscape" | "rings" | "families" | "portrait";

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
    venue: true,
    photos: false,
    music: false,
    /** Parents' names, family stories and the couple's intros on /families. */
    families: false,
    /** Milestone dates, stories and photos on /our-story. */
    story: false,
    /** RSVP deadline (`rsvp.deadline`). */
    rsvpDeadline: false,
    /** Contact number(s) for guest questions (`rsvp.contacts`). */
    contact: false,
  },

  couple: {
    groom: { title: "Mr.", name: "Saw Nyi Nyi Htoo" },
    bride: { title: "Ms.", name: "Naw Kelister" },
    /** Wax-seal monogram. */
    monogram: { first: "S", second: "N" },
  },

  event: {
    /** Wedding date, ISO calendar date (YYYY-MM-DD) at the venue. Confirmed: 16 January 2027. */
    date: "2027-01-16",
    /**
     * NOT YET CONFIRMED — ceremony start, 24h "HH:mm" local venue time, e.g. "10:00".
     * While empty, pages show "Time to be confirmed" and the countdown counts
     * down to the start of the wedding day. Set it, then flip `confirmed.times`.
     */
    ceremonyTime: "" as string,
    /** NOT YET CONFIRMED — reception start, 24h "HH:mm". Empty → "Time to be confirmed". */
    receptionTime: "" as string,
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
    /** Confirmed. */
    name: "Kuala Lumpur Baptist Church (KLBC)",
    /** Confirmed. */
    addressLines: [
      "1st Floor",
      "70, Changkat Bukit Bintang, Bukit Bintang",
      "50200 Kuala Lumpur, Wilayah Persekutuan Kuala Lumpur, Malaysia",
    ],
    /** Text Google Maps searches for. */
    mapsQuery: "Kuala Lumpur Baptist Church, 70 Changkat Bukit Bintang, 50200 Kuala Lumpur, Malaysia",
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

  /**
   * The Our Families page (/families).
   *
   *  ⚠️  PLACEHOLDER — every empty string below is waiting for the couple.
   *      While a value is empty the page shows a gentle "to be shared soon"
   *      line instead, so no invented names or stories are ever published.
   *      Never fill these in with guesses — only with text the couple supplies.
   */
  familiesPage: {
    title: "Our Beloved Families",
    subtitle:
      "With the blessings of our beloved parents, we celebrate the love, support and families that brought us together.",
    parentsHeading: "With the Blessing of Our Beloved Parents",
    closing: ["Together with our families,", "we look forward to celebrating this beautiful beginning with you."],
    groomFamily: {
      heading: "The Groom’s Family",
      /** PLACEHOLDER — e.g. "Mr. & Mrs. …" exactly as the couple wants it printed. */
      parents: "",
      caption: "Parents of the Groom",
      storyTitle: "The Groom’s Family Story",
      /** PLACEHOLDER — one or more paragraphs written or approved by the couple. */
      story: [] as string[],
    },
    brideFamily: {
      heading: "The Bride’s Family",
      /** PLACEHOLDER */
      parents: "",
      caption: "Parents of the Bride",
      storyTitle: "The Bride’s Family Story",
      /** PLACEHOLDER */
      story: [] as string[],
    },
    aboutGroom: {
      heading: "About the Groom",
      /** PLACEHOLDER — portrait under /public, e.g. "/images/families/groom.jpg". */
      photo: { src: null, alt: "Portrait of Saw Nyi Nyi Htoo", placeholder: "portrait" } satisfies WeddingPhoto as WeddingPhoto,
      /** PLACEHOLDER — a short introduction. */
      intro: "",
      /** PLACEHOLDER — e.g. "Kuala Lumpur, Malaysia". Hidden while empty. */
      location: "",
    },
    aboutBride: {
      heading: "About the Bride",
      /** PLACEHOLDER */
      photo: { src: null, alt: "Portrait of Naw Kelister", placeholder: "portrait" } satisfies WeddingPhoto as WeddingPhoto,
      /** PLACEHOLDER */
      intro: "",
      /** PLACEHOLDER — hidden while empty. */
      location: "",
    },
  },

  /**
   * The Our Story page (/our-story).
   *
   *  ⚠️  PLACEHOLDER — milestone dates, text and photos are waiting for the
   *      couple. Empty values show a gentle "to be shared soon" line; never
   *      fill them with guesses. "Our Next Chapter" uses the confirmed
   *      wedding date automatically.
   */
  storyPage: {
    title: "Our Story",
    intro: ["A story of friendship, love, and a journey", "that has led us to this beautiful new chapter."],
    closingQuote: ["From the first hello to a lifetime together,", "this is our love story."],
    milestones: [
      {
        id: "met",
        title: "How We Met",
        /** PLACEHOLDER — e.g. "March 2020". */
        date: "",
        /** PLACEHOLDER — paragraphs written or approved by the couple. */
        text: [] as string[],
        photo: { src: null, alt: "How we met", placeholder: "couple" } satisfies WeddingPhoto as WeddingPhoto,
      },
      {
        id: "closer",
        title: "Growing Closer",
        /** PLACEHOLDER */
        date: "",
        /** PLACEHOLDER */
        text: [] as string[],
        photo: { src: null, alt: "Growing closer", placeholder: "landscape" } satisfies WeddingPhoto as WeddingPhoto,
      },
      {
        id: "proposal",
        title: "The Proposal",
        /** PLACEHOLDER */
        date: "",
        /** PLACEHOLDER */
        text: [] as string[],
        photo: { src: null, alt: "The proposal", placeholder: "rings" } satisfies WeddingPhoto as WeddingPhoto,
      },
      {
        id: "next",
        title: "Our Next Chapter",
        /** Empty → the confirmed wedding date is shown. */
        date: "",
        text: [
          "Now, we are ready to begin a new journey together as husband and wife, and we are so happy to have you be a part of it.",
        ] as string[],
        photo: { src: null, alt: "Our next chapter", placeholder: "couple" } satisfies WeddingPhoto as WeddingPhoto,
      },
    ],
  },

  /** The Gallery page (/gallery). Photos live in src/data/gallery.ts. */
  galleryPage: {
    title: "Our Gallery",
    subtitle: ["A collection of", "our special moments"],
    closingQuote: "Every photo tells a part of our story.",
  },

  /**
   * Wedding dress code — the couple's guest colour palette. This is wedding
   * content, not a site theme: it stays the same whichever site theme
   * (Romantic today, Earthy later) is active. `swatch` values are sampled
   * from the supplied image so the chips match it.
   */
  dressCode: {
    title: "Wedding Dress Code",
    message: "We would love our guests to celebrate with us in these beautiful colours.",
    image: {
      src: "/images/dress-code/dress-code-colours.jpg",
      alt: "Wedding dress code colour palette: Warm Sand, Slate Blue, Terracotta and Deep Olive, each shown with example dresses and suits in that colour.",
      width: 1178,
      height: 613,
    },
    colours: [
      { name: "Warm Sand", swatch: "#d8c4ac" },
      { name: "Slate Blue", swatch: "#7e8f9b" },
      { name: "Terracotta", swatch: "#c77a5e" },
      { name: "Deep Olive", swatch: "#55694d" },
    ],
  },

  /** The story preview photo. */
  storyPhoto: {
    src: null,
    alt: "Saw Nyi Nyi Htoo and Naw Kelister",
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

  /**
   * The RSVP page (/rsvp). One response per household.
   *
   *  ⚠️  Only fill `deadline` and `contacts` with details the couple has
   *      confirmed. While empty, the deadline card is hidden and the contact
   *      card says contact details will be shared soon.
   */
  rsvp: {
    /** Identifies this wedding's responses (future Supabase `wedding_id`). */
    weddingId: "sn-wedding",
    /**
     * Most people one household response may include, the guest included.
     * TEMPORARY DEFAULT — not a limit set by the couple; adjust when they decide.
     */
    maxAttendees: 6,
    /** Longest "Message for the Couple", in characters. */
    messageMaxLength: 300,
    /** NOT YET CONFIRMED — last day to respond, "YYYY-MM-DD". Empty → no deadline card. */
    deadline: "" as string,
    /**
     * NOT YET CONFIRMED — who guests may call with questions, e.g.
     * { label: "Saw Nyi Nyi Htoo", phone: "+60 12-345 6789" }. Empty → "to be shared soon".
     */
    contacts: [] as { label: string; phone: string }[],
    hero: {
      title: "R.S.V.P.",
      subtitle: "Kindly Respond",
      message: "Your presence would make our celebration even more special.",
    },
    formHeading: "Confirm Your Attendance",
    householdNote: "Please submit one RSVP per household.",
    guestCountNote: "Please provide the correct number of guests attending.",
    notes: [
      "Please submit one RSVP per household.",
      "Please provide the correct number of attendees.",
      "Contact us if you need assistance.",
    ],
    contactHeading: "Have Questions?",
    contactMessage: "Please contact us if you have any questions about your invitation or attendance.",
    closingTitle: "Thank You!",
    closingMessage: "We look forward to celebrating with you.",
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
    shareTitle: "The Wedding of Saw Nyi Nyi Htoo & Naw Kelister",
    shareDescription: "You are cordially invited to celebrate the wedding of Saw Nyi Nyi Htoo and Naw Kelister.",
    /** Regenerate with `npm run generate:og` (see scripts/generate-og-image.mjs). */
    ogImage: "/images/wedding-og.jpg",
    /** Bump after regenerating so WhatsApp / Facebook drop their cached copy. */
    ogImageVersion: 2,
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
