export default function AdminLoading() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        {/* Dashboard welcome skeleton */}
        <div className="rounded-2xl bg-indigo-200 p-9">
          <div className="h-4 w-48 rounded bg-indigo-300" />
          <div className="mt-6 h-9 w-72 max-w-full rounded bg-indigo-300" />
          <div className="mt-4 h-4 w-full max-w-xl rounded bg-indigo-300" />
          <div className="mt-6 h-11 w-40 rounded-xl bg-white/60" />
        </div>

        {/* Statistics skeleton */}
        <section>
          <div className="mb-5 h-7 w-48 rounded bg-slate-200" />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-32 rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        </section>

        {/* Revenue skeleton */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="h-48 rounded-2xl border border-slate-200 bg-white" />
          <div className="h-48 rounded-2xl border border-slate-200 bg-white" />
        </div>

        {/* Orders and products skeleton */}
        <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white" />

        {/* Management skeleton */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-64 rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}