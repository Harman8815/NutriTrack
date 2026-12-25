"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import SideBar from "@/components/layout/SideBar";
import Header from "@/components/layout/Header";
import { AUTH_STATE_CHANGE_EVENT, isAuthenticated } from "@/lib/api";

function subscribeToAuthState(onChange: () => void) {
  window.addEventListener(AUTH_STATE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(AUTH_STATE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const authorized = useSyncExternalStore(
    subscribeToAuthState,
    isAuthenticated,
    () => false,
  );

  useEffect(() => {
    if (!authorized && !isAuthenticated()) {
      router.replace("/login");
    }
  }, [authorized, router]);

  if (!authorized) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FAF8F5] text-[#1C1F1D]">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#B5C942]/30" />
          <span className="relative text-5xl animate-bounce">🥗</span>
        </div>
        <p className="text-sm font-medium text-[#636B66]">
          Preparing your kitchen…
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1F1D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#174B38] focus:shadow-lg"
      >
        Skip to main content
      </a>
      <SideBar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`min-h-screen transition-all duration-200 ${
          collapsed ? "lg:pl-[76px]" : "lg:pl-64"
        }`}
      >
        <Header onOpenMobileMenu={() => setMobileOpen(true)} />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto min-h-[calc(100vh-4rem)] px-4 py-6 sm:px-6 lg:px-8 lg:py-8 bg-[#F9F3E7]"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
