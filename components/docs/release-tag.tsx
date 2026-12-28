"use client";

import { useEffect } from "react";
import { newestTag } from "@/lib/release";

/**
 * Makes `<release-tag>` show the newest release, also if it came out after this build. lib/highlight.ts writes that
 * element in the commands that install the library. The browser runs it for each one that appears, as in a tab.
 */
export function ReleaseTags() {
  useEffect(() => {
    if (customElements.get("release-tag")) return;
    customElements.define(
      "release-tag",
      class extends HTMLElement {
        async connectedCallback() {
          this.textContent = await newestTag();
        }
      },
    );
  }, []);
  return null;
}
