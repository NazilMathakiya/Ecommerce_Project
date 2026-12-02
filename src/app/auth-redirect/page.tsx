
"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function AuthRedirectPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (session?.user?.role === "ADMIN") {
      router.replace("/admin");
    } else {
      router.replace("/");
    }
  }, [session, status, router]);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-lg font-medium text-gray-600">
        Redirecting to your dashboard...
      </p>
    </main>
  );
}
