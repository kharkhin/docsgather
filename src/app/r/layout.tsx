import { Suspense } from "react";
import { BrowserOnly, Loading } from "@/components/ui";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Loading />}>
      <BrowserOnly>{children}</BrowserOnly>
    </Suspense>
  );
}
