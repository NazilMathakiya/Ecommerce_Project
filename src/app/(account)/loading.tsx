export default function AccountLoading() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto grid max-w-7xl animate-pulse gap-6 md:grid-cols-[240px_1fr]">
        <div className="h-64 rounded-xl border border-gray-200 bg-white" />

        <div className="space-y-5">
          <div className="h-10 w-56 rounded bg-gray-200" />
          <div className="h-32 rounded-xl bg-white" />
          <div className="h-48 rounded-xl bg-white" />
        </div>
      </div>
    </main>
  );
}