/** Shown instead of the login form until the Supabase settings are added. */
export function SetupNotice() {
  return (
    <div className="rounded-2xl bg-gold-light/40 p-4 text-sm leading-relaxed text-cocoa-soft">
      <p className="font-medium text-cocoa">The dashboard isn&apos;t connected yet.</p>
      <p className="mt-1">
        Add <code>NEXT_PUBLIC_SUPABASE_URL</code>, <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> to{" "}
        <code>.env.local</code> (or Vercel&apos;s environment variables), then restart the site.
      </p>
    </div>
  );
}
