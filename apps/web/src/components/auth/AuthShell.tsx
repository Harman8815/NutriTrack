import React from "react";

interface AuthShellProps {
  children: React.ReactNode;
  branding: React.ReactNode;
  mobileBrand: React.ReactNode;
}

export default function AuthShell({
  children,
  branding,
  mobileBrand,
}: AuthShellProps) {
  return (
    <main className="min-h-screen bg-background text-text-deep">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[42%_58%]">
        <div className="hidden lg:block">{branding}</div>

        <div className="flex min-h-screen flex-col">
          <div className="flex items-center justify-center px-5 pt-8 pb-2 lg:hidden">
            {mobileBrand}
          </div>

          <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 lg:px-12 xl:px-16">
            <div className="w-full max-w-[420px]">{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
