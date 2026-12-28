"use client";

import Link from "next/link";
import { type ComponentProps, useState } from "react";

/** Loads its page as soon as somebody points at it, and not already when it is on the screen, as `Link` does. */
export function HoverLink(props: ComponentProps<typeof Link>) {
  const [isWanted, setIsWanted] = useState(false);
  const want = () => setIsWanted(true);
  return <Link {...props} prefetch={isWanted ? null : false} onPointerEnter={want} onFocus={want} onTouchStart={want} />;
}
