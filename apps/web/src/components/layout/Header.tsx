
"use client";

import { Bell, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white/90 px-8 backdrop-blur">
      <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2">
        <Search size={17} className="text-gray-400" />
        <input
          type="search"
          placeholder="Search..."
          className="w-48 bg-transparent text-sm outline-none placeholder:text-gray-400"
        />
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative text-gray-500 hover:text-gray-900"
        >
          <Bell size={20} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-500" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
            H
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-900">My Account</p>
            <p className="text-xs text-gray-400">Personal Profile</p>
          </div>
        </div>
      </div>
    </header>
  );
}
