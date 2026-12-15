"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  HeartPulse,
  Apple,
  Dumbbell,
  Activity,
  ChartNoAxesCombined,
  Target,
  Settings,
  LogOut,
  Heart,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "HEALTH MANAGEMENT",
    items: [
      { label: "Health", href: "/health", icon: HeartPulse },
      { label: "Nutrition", href: "/nutrition", icon: Apple },
      { label: "Foods", href: "/foods", icon: LayoutDashboard },
      { label: "Fitness", href: "/fitness", icon: Dumbbell },
      { label: "Activity", href: "/activity", icon: Activity },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      { label: "Analytics", href: "/analytics", icon: ChartNoAxesCombined },
      { label: "Goals", href: "/goals", icon: Target },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white">
      {/* Brand */}
      <Link
        href="/"
        className="flex h-16 items-center gap-3 border-b border-gray-100 px-6"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
          <Heart size={20} />
        </div>
        <span className="text-lg font-bold tracking-tight">
          Health<span className="text-emerald-600">Track</span>
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.15em] text-gray-400">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom navigation */}
      <div className="space-y-2 border-t border-gray-100 p-4">
        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
            pathname === "/settings"
              ? "bg-emerald-50 text-emerald-700"
              : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          <Settings size={18} />
          Settings
        </Link>

        <Link
          href="/login"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-500 hover:bg-gray-50 hover:text-red-600"
        >
          <LogOut size={18} />
          Sign out
        </Link>
      </div>
    </aside>
  );
}
