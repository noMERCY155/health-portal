import type { ReactNode } from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import ProfileNav from "./ProfileNav";

export default async function ProfileLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin?callbackUrl=/profile");
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold text-gray-900">Your Profile</h1>
          <p className="text-gray-600">
            Manage your personal information and review prescriptions assigned by your doctors.
          </p>
        </header>

        <ProfileNav />

        {children}
      </div>
    </div>
  );
}
