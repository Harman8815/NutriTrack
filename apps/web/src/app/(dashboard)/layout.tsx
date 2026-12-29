"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import SideBar from "@/components/layout/SideBar";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { SelectedDateProvider } from "@/components/providers/SelectedDateProvider";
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
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 text-text-deep">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-brand-blue/20" />
          <span className="relative text-5xl animate-bounce">🥗</span>
        </div>
        <p className="text-sm font-medium text-text-muted">
          Preparing your kitchen…
        </p>
      </main>
    );
  }

  return (
    <ThemeProvider>
      <SelectedDateProvider>
        <div className="text-text-deep">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-blue-dark focus:shadow-lg"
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
          className={`flex min-h-screen flex-col transition-all duration-200 ${
            collapsed ? "lg:pl-[76px]" : "lg:pl-64"
          }`}
        >
          <Header onOpenMobileMenu={() => setMobileOpen(true)} />

          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full flex-1 bg-section py-4 lg:py-6"
          >
            {children}
          </main>

          {/* <Footer /> */}
        </div>
      </div>
    </SelectedDateProvider>
    </ThemeProvider>
  );
}
