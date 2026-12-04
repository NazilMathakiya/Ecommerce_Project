
export default function ProductsLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="mb-8">
          <div className="h-9 w-56 rounded bg-gray-200" />
          <div className="mt-3 h-4 w-80 max-w-full rounded bg-gray-200" />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="h-44 rounded-lg bg-gray-200" />
              <div className="mt-4 h-5 w-3/4 rounded bg-gray-200" />
              <div className="mt-3 h-4 w-1/2 rounded bg-gray-200" />
              <div className="mt-5 h-6 w-1/3 rounded bg-gray-200" />
              <div className="mt-5 h-10 rounded-lg bg-gray-200" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
