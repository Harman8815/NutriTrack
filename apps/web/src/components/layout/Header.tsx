"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bell,
  Calendar,
  ChevronRight,
  Menu,
  Moon,
  Plus,
  Sun,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/lib/theme";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/nutrition": "Meal log",
  "/foods": "Foods",
  "/analytics": "Nutrition analytics",
  "/health": "Weight",
  "/fitness": "Water",
  "/activity": "Activity",
  "/profile": "Profile",
  "/goals": "Health goals",
  "/settings": "Settings",
};

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export default function Header({ onOpenMobileMenu }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const pageTitle =
    PAGE_TITLES[pathname] ??
    (pathname.startsWith("/foods/") ? "Food details" : "HealthTrack");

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
    <header
      className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/80 backdrop-blur-md px-4 sm:px-6 lg:px-8"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex rounded-xl border border-border bg-input p-2 text-text-deep transition-colors hover:bg-section lg:hidden"
        >
          <Menu size={17} />
        </button>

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
                className="text-[11px] font-medium text-text-muted hover:text-brand-blue-dark transition-colors sm:hidden md:inline"
              >
                Dashboard
              </Link>
              <ChevronRight
                size={10}
                className="text-text-muted hidden sm:inline"
              />
            </>
          )}
          <span
            className={cn(
              "font-serif font-semibold tracking-tight text-text-deep",
              pathname === "/dashboard"
                ? "text-lg"
                : "text-sm sm:text-base md:text-sm",
            )}
          >
            {pageTitle}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {isNutrition ? (
          <label className="hidden items-center gap-2 rounded-xl border border-border bg-input px-3 py-1.5 text-[11px] font-medium text-text-muted sm:flex">
            <Calendar size={13} className="text-brand-blue-dark" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              aria-label="Select day"
              className="bg-transparent text-[11px] font-medium text-text-deep outline-none"
            />
          </label>
        ) : (
          <div className="hidden items-center gap-2 rounded-xl border border-border bg-input px-3 py-1.5 text-[11px] font-medium text-text-muted sm:flex">
            <Calendar size={13} className="text-brand-blue-dark" />
            <span>{todayFormatted}</span>
          </div>
        )}

        <Link
          href="/nutrition"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-blue px-3 py-1.5 text-[11px] font-medium text-text-inverse transition-colors hover:bg-brand-blue-dark sm:text-sm"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">Log meal</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-input text-text-deep transition-colors hover:bg-section"
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-input text-text-deep transition-colors hover:bg-section"
          >
            <Bell size={17} />
            <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-chart-rose" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-3 shadow-lg">
              <div className="flex items-center justify-between border-b border-border-soft pb-2">
                <span className="text-[10px] font-semibold text-text-muted tracking-tight">
                  Notifications
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="text-[11px] text-brand-blue-dark hover:underline"
                >
                  Close
                </button>
              </div>
              <p className="py-3 text-center text-[11px] text-text-muted">
                You are all caught up for today.
              </p>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            aria-label="Open profile menu"
            aria-expanded={showProfileMenu}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-blue text-text-inverse transition-colors hover:bg-brand-blue-dark"
          >
            <User size={17} />
          </button>
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-border bg-card p-1.5 shadow-lg">
              <Link
                href="/profile"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-text-deep hover:bg-section"
              >
                View profile
              </Link>
              <Link
                href="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="block rounded-xl px-3 py-2 text-sm text-text-muted hover:bg-section hover:text-text-deep"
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
