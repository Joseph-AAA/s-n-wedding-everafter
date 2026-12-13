# EverAfter Studio — Wedding Invitation (S & N)

Digital invitation for **Mr. Saw Nyi Nyi Htoo & Ms. Naw Calista**.
Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build && npm start
```

> The npm scripts call `node node_modules/...` directly because the `&` in this
> folder's name breaks Windows `.cmd` shims (`npx next` will fail here).

## Editing content

**All wedding content lives in [`src/data/wedding.ts`](src/data/wedding.ts).**
Values marked `PLACEHOLDER` are not confirmed. Replace them, then set the matching
flag in `confirmed` to `true`. A reminder badge lists unconfirmed items in
development only.

| What | Where |
| --- | --- |
| Date, ceremony/reception time, venue time zone | `event` (countdown uses `timeZone`) |
| Venue name, address, Maps search, optional embed | `venue` |
| Photos | put files in `public/images/gallery/`, set `src` in `gallery` / `storyPhoto` |
| Music | put a file in `public/audio/`, set `music.src` |
| All copy | `copy` |

The bundled `public/audio/placeholder-wedding-theme.wav` is a synthesized
placeholder (`npm run generate:music`); replace it with the couple's song.

## Structure

```
src/
  app/                 layout (fonts, music provider), page, coming-soon 404
  components/
    Experience.tsx     landing ⇄ invitation switch (no reload, #invitation hash)
    landing/           LandingPage, Envelope (opening animation), Pedestal
    invitation/        TopNav, HeroInvitation, Countdown, WeddingDetails,
                       StoryPreview, GalleryPreview, RsvpVenue, Footer
    shared/            Music, Lantern/BulbString, Blossoms, WaxSeal, Silk,
                       SceneBackdrop, Ornaments, PhotoFrame, Reveal, Icons…
  data/wedding.ts      ← the only file to edit per couple
  lib/date.ts          time-zone-aware countdown/date helpers
  lib/sections.ts      section anchors shared by all navigation
  styles/globals.css   design tokens, keyframes, reduced-motion rules
```

Not yet built (by design): Our Story, Gallery and RSVP pages (links show a
"Coming Soon" page), RSVP backend, admin, auth, database.
