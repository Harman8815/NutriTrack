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
    <div className="space-y-6 ">
      {actions && (
        <div className="flex justify-end">
          <div className="flex items-center gap-2.5">{actions}</div>
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}
