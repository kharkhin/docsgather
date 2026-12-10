import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import { BrowserOnly, Loading } from "@/components/ui";

export default function FirmLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <BrowserOnly>
        <AppShell>{children}</AppShell>
      </BrowserOnly>
    </Suspense>
  );
}
