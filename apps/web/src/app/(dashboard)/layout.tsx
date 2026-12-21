"use client";

import { useState } from "react";
import SideBar from "@/components/layout/SideBar";
import Header from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1F1D]">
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

        <main className="mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8 bg-[#F9F3E7]">
          {children}
        </main>
      </div>
    </div>
  );
}
