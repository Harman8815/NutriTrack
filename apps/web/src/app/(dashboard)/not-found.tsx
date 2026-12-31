import Link from "next/link";
import PageContainer from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PageContainer>
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center text-text-deep">
        <h1 className="font-serif text-4xl font-semibold tracking-tight">404</h1>
        <p className="max-w-md text-sm text-text-muted">
          This page could not be found.
        </p>
        <Button asChild>
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </PageContainer>
  );
}
