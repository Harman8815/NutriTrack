import React from "react";

interface PageContainerProps {
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export default function PageContainer({
  actions,
  children,
}: PageContainerProps) {
  return (
    <div className="px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-16">
      <div className="space-y-6">
        {actions && (
          <div className="flex justify-end">
            <div className="flex items-center gap-2.5">{actions}</div>
          </div>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
}
