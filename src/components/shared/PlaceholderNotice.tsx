import { wedding } from "@/data/wedding";

/**
 * Development-only reminder listing details that are still placeholders.
 * Never rendered in production builds.
 */
export function PlaceholderNotice() {
  if (process.env.NODE_ENV === "production") return null;
  const pending = Object.entries(wedding.confirmed)
    .filter(([, ok]) => !ok)
    .map(([k]) => k);
  if (!pending.length) return null;
  return (
    <div data-placeholder-notice className="pointer-events-none fixed bottom-24 right-3 z-[60] max-w-[230px] rounded-lg border border-amber-300 bg-amber-50/95 px-3 py-2 font-body text-[11px] leading-snug text-amber-900 shadow-lg md:bottom-3">
      <strong className="block">Placeholder details (dev only)</strong>
      Not yet confirmed: {pending.join(", ")}. Edit <code>src/data/wedding.ts</code>.
    </div>
  );
}
