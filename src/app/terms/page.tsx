export default function TermsPage() {
  const sections = [
    {
      title: "1. Account Responsibility",
      content:
        "You are responsible for providing accurate information when creating your account and keeping your login credentials secure. You are responsible for activity carried out through your account.",
    },
    {
      title: "2. Products and Pricing",
      content:
        "We aim to display accurate product descriptions, images, prices, and availability. However, errors may occasionally occur. Product prices and availability may change without prior notice.",
    },
    {
      title: "3. Orders and Payments",
      content:
        "Placing an order does not guarantee its acceptance. Orders may be cancelled or rejected when necessary. Cash on Delivery orders must be paid for when the products are delivered.",
    },
    {
      title: "4. Shipping and Delivery",
      content:
        "Delivery estimates are provided for guidance and may vary due to location, availability, or other circumstances. We will make reasonable efforts to process and deliver accepted orders.",
    },
    {
      title: "5. Cancellations and Returns",
      content:
        "Order cancellations and return requests are subject to the options and conditions available on ShopEase. Return requests must follow the process provided through your account.",
    },
    {
      title: "6. Reviews and User Content",
      content:
        "Reviews should be honest, relevant, and respectful. ShopEase may remove content that is misleading, abusive, inappropriate, or violates these terms.",
    },
    {
      title: "7. Acceptable Use",
      content:
        "You must not misuse the website, attempt unauthorized access, interfere with its operation, or use the platform for fraudulent or unlawful activities.",
    },
    {
      title: "8. Changes to These Terms",
      content:
        "ShopEase may update these terms when necessary. Updated terms will be published on this page. Continued use of the website indicates acceptance of the updated terms.",
    },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      <section className="bg-blue-600 px-4 py-14 text-center text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Terms and Conditions
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-blue-100">
          Please read these terms before using ShopEase.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
          <p className="mb-8 leading-7 text-gray-600">
            These terms describe the general rules for using the ShopEase
            website and services. By accessing or using ShopEase, you agree
            to follow these terms.
          </p>

          <div className="space-y-8">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-2 text-lg font-semibold text-gray-900">
                  {section.title}
                </h2>
                <p className="leading-7 text-gray-600">
                  {section.content}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 border-t border-gray-200 pt-6">
            <p className="text-sm text-gray-500">
              For questions or assistance, please visit our{" "}
              <a
                href="/contact"
                className="font-medium text-blue-600 hover:underline"
              >
                Contact page
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}