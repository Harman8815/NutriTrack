"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Bell, Calendar, ChevronRight, Menu, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/nutrition": "Daily Meal Log",
  "/foods": "Food Database",
  "/analytics": "Nutrition Analytics",
  "/health": "Weight Tracking",
  "/fitness": "Water Tracking",
  "/activity": "Activity Tracking",
  "/profile": "Profile",
  "/goals": "Health Goals",
  "/settings": "Settings & Profile",
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export default function Header({ onOpenMobileMenu }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const pageTitle =
    PAGE_TITLES[pathname] ??
    (pathname.startsWith("/foods/") ? "Food Details" : "HealthTrack");

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const selectedDate =
    searchParams.get("date") || new Date().toISOString().slice(0, 10);
  const isNutrition = pathname === "/nutrition";

  const handleDateChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("date", value);
    else params.delete("date");
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2DFD4] bg-[#F6F4ED]/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex rounded-lg border border-[#E5E1D8] bg-white p-2 text-[#1C1F1D] transition-colors hover:bg-[#F4F1EA] lg:hidden"
        >
          <Menu size={18} />
        </button>

        {/* Breadcrumbs + page title */}
        <div
          className={cn(
            "flex items-center gap-2",
            pathname === "/dashboard" ? "ml-1" : "",
          )}
        >
          {pathname !== "/dashboard" && (
            <>
              <Link
                href="/dashboard"
                className="text-xs text-[#636B66] hover:text-[#194C3B] transition-colors sm:hidden md:inline"
              >
                Dashboard
              </Link>
              <ChevronRight
                size={11}
                className="text-[#999D94] hidden sm:inline"
              />
            </>
          )}
          <span
            className={cn(
              "font-semibold text-[#1C1F1D] tracking-tight",
              pathname === "/dashboard"
                ? "text-base sm:text-lg"
                : "text-xs sm:text-base md:text-sm",
            )}
          >
            {pageTitle}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Date Pill / Picker */}
        {isNutrition ? (
          <label className="hidden items-center gap-2 rounded-lg border border-[#E5E1D8] bg-white px-3 py-1.5 text-xs font-medium text-[#636B66] sm:flex">
            <Calendar size={14} className="text-[#52796F]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              aria-label="Select day"
              className="bg-transparent text-xs font-medium text-[#636B66] outline-none"
            />
          </label>
        ) : (
          <div className="hidden items-center gap-2 rounded-lg border border-[#E5E1D8] bg-white px-3 py-1.5 text-xs font-medium text-[#636B66] sm:flex">
            <Calendar size={14} className="text-[#52796F]" />
            <span>{todayFormatted}</span>
          </div>
        )}

        {/* Quick Log Meal */}
        <Link
          href="/nutrition"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#194C3B] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#123B2E] sm:text-sm"
        >
          <Plus size={15} />
          <span className="hidden sm:inline">Log Meal</span>
        </Link>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E1D8] bg-white text-[#636B66] transition-colors hover:bg-[#F4F1EA] hover:text-[#1C1F1D]"
          >
            <Bell size={17} />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#B5C942]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#E5E1D8] bg-white p-4 shadow-lg">
              <div className="flex items-center justify-between border-b border-[#E5E1D8] pb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#636B66]">
                  Notifications
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-[#52796F] hover:underline"
                >
                  Close
                </button>
              </div>
              <p className="py-4 text-center text-xs text-[#636B66]">
                You are all caught up for today.
              </p>
            </div>
          )}
        </div>

        {/* Profile menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            aria-label="Open profile menu"
            aria-expanded={showProfileMenu}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#174B38] text-white transition-colors hover:bg-[#236849]"
          >
            <User size={17} />
          </button>
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[#E9E5DC] bg-white p-1.5 shadow-lg">
              <Link
                href="/profile"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-[#202521] hover:bg-[#F1F4EE]"
              >
                View Profile
              </Link>
              <Link
                href="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-lg px-3 py-2 text-sm text-[#6F756F] hover:bg-[#F1F4EE] hover:text-[#202521]"
              >
                Settings
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
