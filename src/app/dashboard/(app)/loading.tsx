/** Shown at once while a dashboard page loads its data. */
export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="h-9 w-48 rounded-xl bg-beige/50" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-beige/40" />
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="dash-card h-28 bg-ivory/70" />
        ))}
      </div>
      <div className="dash-card mt-6 h-64 bg-ivory/70" />
    </div>
  );
}
