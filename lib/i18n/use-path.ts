"use client";

import { usePathname } from "next/navigation";

/**
 * The path as the address bar shows it. Pages live under /en or /th internally, and the server
 * render can see that prefix while the browser doesn't; removing it keeps both the same.
 */
export function usePath(): string {
  return usePathname().replace(/^\/(en|th)(?=\/|$)/, "") || "/";
}
