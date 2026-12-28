import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** A button that is only an icon, so it needs an `aria-label`. */
export function IconButton({ className, ...props }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-md text-soft transition-colors hover:bg-panel hover:text-ink", className)}
      {...props}
    />
  );
}
