import AccountSidebar from "@/components/account/AccountSidebar";

export default function OrdersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full bg-gray-50">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-[220px_minmax(0,1fr)] lg:gap-8 lg:px-8">
        <AccountSidebar />

        <section className="min-w-0">
          {children}
        </section>
      </div>
    </div>
  );
}