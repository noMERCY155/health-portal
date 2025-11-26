"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/dashboard/doctors", label: "Doctors" },
  { href: "/dashboard/appointments", label: "Appointments" },
];

export default function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-3 text-sm">
      {tabs.map((tab) => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`rounded-lg border px-4 py-2 font-medium transition ${
              isActive
                ? "border-teal-500 bg-teal-50 text-teal-700 shadow-sm"
                : "border-teal-100 bg-white text-teal-700 hover:bg-teal-50"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

