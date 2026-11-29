import { afterEach, describe, expect, it, vi } from "vitest";

import { metadata as assistantsMetadata } from "@/app/(app)/assistants/page";
import { metadata as settingsMetadata } from "@/app/(app)/settings/page";
import { metadata as spaceMetadata } from "@/app/(app)/spaces/[id]/page";
import { metadata as spacesMetadata } from "@/app/(app)/spaces/page";
import { metadata as inviteMetadata } from "@/app/invite/[token]/page";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { searchIndexingAllowed } from "@/lib/search-indexing";

vi.mock("next/headers", () => ({
  headers: async () => ({
    get: (name: string) => (name === "host" ? "orbit.example.com" : null),
  }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("search indexing setting", () => {
  it.each([
    [undefined, false],
    ["", false],
    ["false", false],
    ["1", false],
    ["true", true],
    [" TRUE ", true],
  ])("reads ORBIT_ALLOW_SEARCH_INDEXING=%j as %s", (value, allowed) => {
    expect(searchIndexingAllowed({ ORBIT_ALLOW_SEARCH_INDEXING: value })).toBe(allowed);
  });
});

describe("robots.txt", () => {
  it("asks every crawler to stay away by default", async () => {
    expect(await robots()).toEqual({ rules: { userAgent: "*", disallow: "/" } });
  });

  it("allows the public pages, skips signed-in pages and invites, and names the sitemap", async () => {
    vi.stubEnv("ORBIT_ALLOW_SEARCH_INDEXING", "true");

    const result = await robots();

    expect(result.sitemap).toBe("https://orbit.example.com/sitemap.xml");
    expect(result.rules).toMatchObject({ userAgent: "*", allow: "/" });
    const disallowed = (result.rules as { disallow: string[] }).disallow;
    for (const path of ["/spaces", "/settings", "/assistants", "/invite/", "/api/", "/mcp"]) {
      expect(disallowed).toContain(path);
    }
  });
});

describe("sitemap.xml", () => {
  it("is empty by default", async () => {
    expect(await sitemap()).toEqual([]);
  });

  it("lists only the public pages on the public address", async () => {
    vi.stubEnv("ORBIT_ALLOW_SEARCH_INDEXING", "true");

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toEqual([
      "https://orbit.example.com/",
      "https://orbit.example.com/setup",
      "https://orbit.example.com/privacy",
      "https://orbit.example.com/terms",
      "https://orbit.example.com/data-policy",
      "https://orbit.example.com/disclaimer",
    ]);
  });
});

describe("private pages", () => {
  it.each([
    ["Spaces", spacesMetadata],
    ["a space", spaceMetadata],
    ["Settings", settingsMetadata],
    ["Assistants", assistantsMetadata],
    ["an invitation", inviteMetadata],
  ])("keeps %s out of search engines even when indexing is allowed", (_name, metadata) => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
