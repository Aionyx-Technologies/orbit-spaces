import type { Metadata } from "next";

import type { OperatorEnvironment } from "@/lib/operator.types";

/** Pages anyone can read without signing in, listed in the sitemap when indexing is allowed. */
export const PUBLIC_PATHS = ["/", "/setup", "/privacy", "/terms", "/data-policy", "/disclaimer"];

/** Paths search engines are asked to skip even when indexing is allowed. */
export const PRIVATE_PATHS = [
  "/spaces",
  "/settings",
  "/assistants",
  "/invite/",
  "/api/",
  "/auth/",
  "/oauth/",
  "/mcp",
];

export const NO_INDEX: NonNullable<Metadata["robots"]> = { index: false, follow: false };

/**
 * Whether search engines may index this Orbit's public pages. Off unless the operator sets
 * ORBIT_ALLOW_SEARCH_INDEXING=true, so a copy someone runs for themselves stays out of search
 * results unless they choose otherwise.
 */
export function searchIndexingAllowed(environment: OperatorEnvironment = process.env): boolean {
  return environment.ORBIT_ALLOW_SEARCH_INDEXING?.trim().toLowerCase() === "true";
}
