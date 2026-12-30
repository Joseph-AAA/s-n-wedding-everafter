/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  WEDDING CONFIGURATION — the single source of truth for this invitation.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  Every wedding-specific fact lives here: names, date, venue, photos, music,
 *  RSVP settings. Guest-facing wording (headings, buttons, messages) is in
 *  src/i18n/translations/<language>.json so it can be translated. To reuse
 *  this site for another Crown & Seal Studio couple, edit this file and those
 *  dictionaries (and swap the files in /public).
 *
 *  Text the couple writes themselves (parents' names, family stories, intros,
 *  milestones) can be one string for every language, or one per language:
 *    story: { en: ["…"], my: ["…"], zh: ["…"] }   — missing languages show English.
 *
 *  ⚠️  Values marked  PLACEHOLDER  have NOT been confirmed by the couple.
 *      Replace them, then flip the matching flag in `confirmed` to `true`.
 *      While any flag is `false`, a small reminder badge is shown in
 *      development (never in production builds).
 */

import type { Localizable } from "@/i18n/translate";

export type PhotoPlaceholder = "couple" | "bouquet" | "landscape" | "rings" | "families" | "portrait";

export interface WeddingPhoto {
  /** Path under /public, e.g. "/images/gallery/01.jpg". `null` → elegant placeholder art. */
  src: string | null;
  alt: string;
  /** Illustration shown while `src` is null. */
  placeholder: PhotoPlaceholder;
  /** Which part stays visible when cropped (CSS object-position), e.g. "50% 30%". Default: centre. */
  position?: string;
}

export const wedding = {
  /** Confirmation status — keep `false` until the couple signs off. */
  confirmed: {
    date: true,
    /** Ceremony 3:00 PM confirmed; the reception item is hidden (`show.reception`). */
    times: true,
    venue: true,
    photos: false,
    music: false,
    /** Parents' names, family stories and the couple's intros on /families. */
    families: false,
    /** Milestone dates, stories and photos on /our-story. */
    story: false,
    /** RSVP deadline (`rsvp.deadline`). */
    rsvpDeadline: false,
    /** Contact number(s) for guest questions (`rsvp.contacts`). Confirmed 2026-12-16. */
    contact: true,
  },

  /**
   * Optional parts of the invitation. `false` hides the part everywhere (navbar
   * button, invitation section, its page returns 404) without deleting it —
   * flip back to `true` to bring it back.
   */
  show: {
    /** "Our Families" section, its navbar button and the /families page. Hidden at the couple's request (2026-12-16). */
    families: false,
    /** "Reception" item in Wedding Details (`event.receptionTime`). Hidden at the couple's request (2026-12-16). */
    reception: false,
    /** Closing "With love & thanks" with the Karen couple and drum illustrations (drum shown without the flag). Live 2026-12-21; awaiting the couple's feedback. */
    blessing: true,
  },

  couple: {
    groom: { title: "Mr.", name: "Saw Nyi Nyi Htoo" },
    bride: { title: "Ms.", name: "Naw Kelister" },
    /**
     * Wax-seal monogram. `divider` is what sits between the letters:
     * "cross" (as on the bride's printed card: N ✝ K) or "ampersand" (S & N).
     */
    monogram: { first: "N", second: "K", divider: "cross" } as { first: string; second: string; divider: "cross" | "ampersand" },
  },

  event: {
    /** Wedding date, ISO calendar date (YYYY-MM-DD) at the venue. Confirmed: 16 January 2027. */
    date: "2027-01-16",
    /**
     * Ceremony start, 24h "HH:mm" local venue time. Confirmed by the user
     * (2026-12-16): the wedding runs 3:00 PM – 8:00 PM. The countdown counts
     * down to this time.
     */
    ceremonyTime: "15:00" as string,
    /** When the wedding ends (confirmed: 8:00 PM). Not shown yet; kept for calendars and planning. */
    endTime: "20:00" as string,
    /** Reception start, 24h "HH:mm". Only shown when `show.reception` is true; empty → "Time to be confirmed". */
    receptionTime: "" as string,
    /**
     * IANA time zone of the venue (confirmed: Malaysia). The countdown is computed
     * against this zone, so guests anywhere in the world see the correct time.
     * e.g. "Asia/Yangon", "Asia/Kuala_Lumpur", "Asia/Singapore".
     */
    timeZone: "Asia/Kuala_Lumpur",
  },

  venue: {
    /** Confirmed. */
    name: "Kuala Lumpur Baptist Church (KLBC)",
    /** Confirmed. */
    addressLines: [
      "1st Floor",
      "70, Changkat Bukit Bintang, Bukit Bintang",
      "50200 Kuala Lumpur, Malaysia",
    ],
    /** Text Google Maps searches for. */
    mapsQuery: "Kuala Lumpur Baptist Church, 70 Changkat Bukit Bintang, 50200 Kuala Lumpur, Malaysia",
    /**
     * Optional: a Google Maps embed URL ("Share → Embed a map" → src).
     * When empty, a keyless Google Maps embed of `mapsQuery` is used.
     */
    mapEmbedUrl: "",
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
    groomFamily: {
      /** Supplied 2026-12-30. Also shown under the groom's name on the invitation card; empty → hidden there. */
      parents: "Mr. Htoo Tha & Mrs. Khin Nyine" as Localizable,
      /** PLACEHOLDER — one or more paragraphs written or approved by the couple. */
      story: [] as Localizable<string[]>,
    },
    brideFamily: {
      /** Supplied 2026-12-30. Also shown under the bride's name on the invitation card; empty → hidden there. */
      parents: "Mr. Saw Ba Aung Gyi & Mrs. Naw Khu Htoo" as Localizable,
      /** PLACEHOLDER */
      story: [] as Localizable<string[]>,
    },
    aboutGroom: {
      /** PLACEHOLDER — portrait under /public, e.g. "/images/families/groom.jpg". */
      photo: { src: null, alt: "Portrait of Saw Nyi Nyi Htoo", placeholder: "portrait" } satisfies WeddingPhoto as WeddingPhoto,
      /** PLACEHOLDER — a short introduction. */
      intro: "" as Localizable,
      /** PLACEHOLDER — e.g. "Kuala Lumpur, Malaysia". Hidden while empty. */
      location: "" as Localizable,
    },
    aboutBride: {
      /** PLACEHOLDER */
      photo: { src: null, alt: "Portrait of Naw Kelister", placeholder: "portrait" } satisfies WeddingPhoto as WeddingPhoto,
      /** PLACEHOLDER */
      intro: "" as Localizable,
      /** PLACEHOLDER — hidden while empty. */
      location: "" as Localizable,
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
    /**
     * Milestone titles live in the translations (story.milestones.<id>.title).
     * `date` and `text` are the couple's own words. An empty date shows nothing
     * ("next" shows the wedding date); empty text shows "to be shared soon"
     * ("next" falls back to the translated story.milestones.next.text).
     */
    milestones: [
      {
        id: "met",
        /** PLACEHOLDER — e.g. "March 2020". */
        date: "" as Localizable,
        /** The couple's own words (en and my, 2026-12-24); zh/ms translated by Claude, not yet reviewed by a native speaker. */
        text: {
          en: ["In His perfect timing, God brought our paths together on Facebook, where simple messages blossomed into a special connection and a beautiful friendship."],
          my: ["ဘုရားသခင်၏ အချိန်တော်နှင့် ပြည့်စုံလှသော အစီအစဉ်အတိုင်း Facebook ပေါ်တွင် ကျွန်ုပ်တို့နှစ်ဦးကို ဆုံဆည်းစေခဲ့ပြီး၊ ရိုးရှင်းလှသော စာတိုလေးများမှတစ်ဆင့် နှလုံးသားချင်း နီးစပ်လာကာ ချစ်ခြင်းမေတ္တာနှင့် လှပသော သံယောဇဉ်လေးတစ်ခုကို တဖြည်းဖြည်း ပုံဖော်လာခဲ့ကြပါသည်။"],
          zh: ["在神完美的时间里，祂让我们在 Facebook 上相遇。简单的讯息渐渐绽放，成为一份特别的缘分和一段美好的友谊。"],
          ms: ["Pada masa-Nya yang sempurna, Tuhan mempertemukan kami di Facebook, apabila mesej-mesej ringkas berkembang menjadi hubungan yang istimewa dan sebuah persahabatan yang indah."],
        } as Localizable<string[]>,
        photo: { src: null, alt: "How we met", placeholder: "couple" } satisfies WeddingPhoto as WeddingPhoto,
      },
      {
        id: "closer",
        /** PLACEHOLDER */
        date: "" as Localizable,
        /** The couple's own words (2026-12-17); zh/ms translated by Claude, not yet reviewed by a native speaker. */
        text: {
          en: ["As we grew closer online, every conversation brought our hearts nearer. On the day we marked seven months of knowing each other, we finally met in person for the very first time."],
          my: ["အွန်လိုင်းပေါ်ကနေ တစ်ယောက်အကြောင်း တစ်ယောက် ပိုမိုသိရှိနားလည်လာခဲ့ကြပြီး ခင်မင်မှု ၇ လပြည့်တဲ့ နေ့လေးမှာတော့ နှလုံးသားချင်း ပိုမိုနီးစပ်စေမယ့် ပထမဆုံးအကြိမ် အပြင်မှာ ဆုံတွေ့ခွင့် ရခဲ့ကြတာပေါ့။"],
          zh: ["在网络上，我们越来越了解彼此，每一次聊天都让两颗心更加靠近。在相识满七个月的那一天，我们终于第一次见面了。"],
          ms: ["Semakin hari kami semakin rapat dalam talian, dan setiap perbualan mendekatkan lagi hati kami. Pada hari genap tujuh bulan kami berkenalan, akhirnya kami bertemu buat kali pertama."],
        } as Localizable<string[]>,
        photo: { src: null, alt: "Growing closer", placeholder: "landscape" } satisfies WeddingPhoto as WeddingPhoto,
      },
      {
        id: "proposal",
        /** PLACEHOLDER */
        date: "" as Localizable,
        /** The couple's own words (2026-12-17); zh/ms translated by Claude, not yet reviewed by a native speaker. */
        text: {
          en: ["From that unforgettable first meeting, our love deepened with every passing day. Over three wonderful years, we built an unbreakable bond and knew we had found our forever—leading us to the joyful decision to spend the rest of our lives together."],
          my: ["ပထမဆုံးတွေ့ဆုံခဲ့တဲ့ နေ့လေးကစလို့ တစ်ယောက်အပေါ်တစ်ယောက် ပိုမိုနားလည် ချစ်မြတ်နိုးလာခဲ့ကြကာ ၃ နှစ်တာ ကာလအတွင်းမှာ ခိုင်မြဲတဲ့ သံယောဇဉ်နဲ့ ချစ်ခြင်းမေတ္တာတွေ အတူတည်ဆောက်နိုင်ခဲ့ကြပြီး ဘဝတစ်သက်တာ ထာဝရလက်တွဲသွားဖို့ ဆုံးဖြတ်ခဲ့ကြပါပြီ။"],
          zh: ["从那次难忘的初次见面开始，我们的爱一天比一天深。在三年美好的时光里，我们建立起坚不可摧的感情，也确信彼此就是一生的归宿，于是满怀喜悦地决定携手共度余生。"],
          ms: ["Sejak pertemuan pertama yang tidak dapat dilupakan itu, cinta kami semakin mendalam dari hari ke hari. Sepanjang tiga tahun yang indah, kami membina ikatan yang teguh dan yakin bahawa kami telah menemui teman sehidup semati, lalu dengan penuh gembira kami memutuskan untuk menghabiskan sisa hidup bersama."],
        } as Localizable<string[]>,
        photo: { src: null, alt: "The proposal", placeholder: "rings" } satisfies WeddingPhoto as WeddingPhoto,
      },
      {
        id: "next",
        /** Empty → the confirmed wedding date is shown. */
        date: "" as Localizable,
        /** The couple's own words (en and my, 2026-12-24); zh/ms translated by Claude, not yet reviewed by a native speaker. */
        text: {
          en: ["We do so knowing that our love is a precious gift from above, woven together not by chance, but by His grace. Together, we look forward to opening this beautiful new chapter of our lives, hand in hand, with faith, hope, and everlasting love."],
          my: ["ဘုရားသခင်၏ ကျေးဇူးတော်ဖြင့် ဆုံဆည်းခဲ့ကြပြီး၊ ယနေ့တွင် မိသားစုနှင့် ချစ်ခင်ရသူများ၏ မေတ္တာဝန်းရံမှုအောက်မှာ ဘဝခရီးလမ်းသစ်တစ်ခုကို လက်တွဲလျှောက်လှမ်းရန် အသင့်ဖြစ်နေပါပြီ။"],
          zh: ["我们深知，我们的爱是从天而来的珍贵礼物，不是偶然相遇，而是因祂的恩典而交织在一起。我们期待携手，怀着信心、盼望和永恒的爱，一同翻开人生中美好的新篇章。"],
          ms: ["Kami melangkah dengan keyakinan bahawa cinta kami ialah anugerah berharga dari atas, dijalin bukan secara kebetulan, tetapi oleh kasih kurnia-Nya. Bersama-sama, kami menantikan saat membuka lembaran baharu yang indah dalam hidup kami, berpimpin tangan, dengan iman, harapan dan cinta yang kekal abadi."],
        } as Localizable<string[]>,
        photo: { src: null, alt: "Our next chapter", placeholder: "couple" } satisfies WeddingPhoto as WeddingPhoto,
      },
    ],
  },

  /**
   * Wedding dress code — the couple's guest colour palette. This is wedding
   * content, not a site theme: it stays the same whichever site theme
   * (Romantic today, Earthy later) is active. `swatch` values are sampled
   * from the supplied image so the chips match it.
   */
  dressCode: {
    image: {
      src: "/images/dress-code/dress-code-garden-palette.jpg",
      width: 864,
      height: 1144,
    },
    /** Names and the image's description are translated (dressCode.colours.<id>, dressCode.imageAlt). */
    colours: [
      { id: "warmSand", swatch: "#dfcbb0" },
      { id: "dustyBlue", swatch: "#9fb0c0" },
      { id: "babyPink", swatch: "#f4d1d0" },
      { id: "deepOlive", swatch: "#7a8158" },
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
    /**
     * "Aisle of Light": an original violin-and-orchestra processional composed for the
     * studio (no samples, no copyright). Replace with the couple's chosen song if they have one.
     */
    src: "/audio/aisle-of-light.mp3",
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
   *      card says contact details will be shared soon. Page wording: rsvp.*
   *      in src/i18n/translations.
   */
  rsvp: {
    /** Identifies this wedding's responses (future Supabase `wedding_id`). */
    weddingId: "sn-wedding",
    /**
     * Most people one household response may include, the guest included.
     * Confirmed by the user (2026-12-16): 6.
     */
    maxAttendees: 6,
    /** Longest "Message for the Couple", in characters. */
    messageMaxLength: 300,
    /** Last day to respond, "YYYY-MM-DD". Left empty on purpose (2026-12-16: no deadline wanted) → no deadline card. */
    deadline: "" as string,
    /**
     * Who guests may call with questions (the number on the printed card, 2026-12-29). Phone in
     * international form so the tap-to-call link works from abroad. `label`
     * (e.g. a name) is optional; empty → only the number is shown.
     */
    contacts: [{ label: "", phone: "+60 17-305 4028" }] as { label: string; phone: string }[],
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
    url: "https://saw-naw-wedding.crownandsealstudio.com" as string,
    shareTitle: "The Wedding of Saw Nyi Nyi Htoo & Naw Kelister",
    shareDescription: "You are cordially invited to celebrate the wedding of Saw Nyi Nyi Htoo and Naw Kelister.",
    /** Regenerate with `npm run generate:og` (see scripts/generate-og-image.mjs). */
    ogImage: "/images/wedding-og.jpg",
    /** Bump after regenerating so WhatsApp / Facebook drop their cached copy. */
    ogImageVersion: 3,
  },

  /**
   * Brand name (not translated). The logo draws `wordmark` as "Crown & Seal"
   * with a small crown above the ampersand. Subtitle and tagline:
   * common.studioSubtitle / common.studioTagline.
   */
  studio: {
    name: "Crown & Seal Studio",
    wordmark: ["Crown", "Seal"],
    /** Studio website, linked from the footer credit ("Invitation crafted by …"). */
    url: "https://crownandsealstudio.com",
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

/** Google Maps language code for each site language (map labels follow the guest's choice). */
const mapLanguages: Record<string, string> = { en: "en", my: "my", zh: "zh-CN", ms: "ms" };

/** Interactive road map of the venue for an <iframe>; no API key needed. */
export function googleMapsEmbedUrl(locale = "en"): string {
  if (wedding.venue.mapEmbedUrl) return wedding.venue.mapEmbedUrl;
  const q = wedding.venue.mapsQuery || [wedding.venue.name, ...wedding.venue.addressLines].join(", ");
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=16&hl=${mapLanguages[locale] ?? "en"}&output=embed`;
}

export function googleMapsUrl(): string {
  const q = wedding.venue.mapsQuery || [wedding.venue.name, ...wedding.venue.addressLines].join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
