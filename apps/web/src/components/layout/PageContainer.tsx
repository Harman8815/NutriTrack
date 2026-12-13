
import { ReactNode } from "react";

interface PageContainerProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export default function PageContainer({
  title,
  description,
  children,
}: PageContainerProps) {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-gray-400">HealthTrack / {title}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      {children ?? (
        <div className="flex min-h-72 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white">
          <div className="text-center">
            <p className="font-medium text-gray-700">
              {title} workspace
            </p>
            <p className="mt-2 text-sm text-gray-400">
              This section is under development.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
