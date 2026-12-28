"use client";

import { Dialog as Radix } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Dialog = Radix.Root;
export const DialogTrigger = Radix.Trigger;
export const DialogClose = Radix.Close;
export const DialogTitle = Radix.Title;

export function DialogContent({ className, children, ...props }: ComponentProps<typeof Radix.Content>) {
  return (
    <Radix.Portal>
      <Radix.Overlay className="fixed inset-0 z-40 bg-black/60" />
      <Radix.Content aria-describedby={undefined} className={cn("fixed z-50 bg-page text-ink focus:outline-none", className)} {...props}>
        {children}
      </Radix.Content>
    </Radix.Portal>
  );
}
