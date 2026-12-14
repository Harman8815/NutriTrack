
import { Suspense } from "react";
import SideBar from "@/components/layout/SideBar";
import Header from "@/components/layout/Header";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={null}>
        <SideBar />
      </Suspense>

      <div className="min-h-screen pl-64">
        <Header />

        <main className="mx-auto max-w-7xl p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
