import { getServerSession } from "next-auth";

import authOptions from "@/lib/authOptions";

export default async function AccountProfilePage() {
  const session = await getServerSession(authOptions);
  const user = session?.user;

  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-medium text-blue-600">Your Account</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">
          My Profile
        </h1>
        <p className="mt-2 text-gray-500">
          View your ShopEase account information.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="space-y-5">
          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="mt-1 font-semibold text-gray-800">
              {user?.name || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="mt-1 font-semibold text-gray-800">
              {user?.email || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Account Role</p>
            <p className="mt-1 font-semibold text-gray-800">
              {user?.role || "USER"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}