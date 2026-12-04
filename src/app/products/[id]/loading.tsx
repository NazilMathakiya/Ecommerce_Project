
export default function ProductDetailsLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-8 h-4 w-32 rounded bg-gray-200" />

        <div className="grid gap-10 md:grid-cols-2">
          <div className="h-[420px] rounded-2xl bg-gray-200" />

          <div className="space-y-5">
            <div className="h-8 w-3/4 rounded bg-gray-200" />
            <div className="h-5 w-1/3 rounded bg-gray-200" />
            <div className="h-8 w-1/4 rounded bg-gray-200" />
            <div className="h-20 rounded bg-gray-200" />
            <div className="h-12 w-full rounded-lg bg-gray-200" />
            <div className="h-12 w-full rounded-lg bg-gray-200" />
          </div>
        </div>

        <div className="mt-12 space-y-4">
          <div className="h-7 w-48 rounded bg-gray-200" />
          <div className="h-20 rounded-xl bg-gray-200" />
          <div className="h-20 rounded-xl bg-gray-200" />
        </div>
      </div>
    </main>
  );
}
