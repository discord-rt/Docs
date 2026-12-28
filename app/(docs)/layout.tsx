import type { ReactNode } from "react";
import { Shell } from "@/components/docs/shell";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <Shell>{children}</Shell>;
}
