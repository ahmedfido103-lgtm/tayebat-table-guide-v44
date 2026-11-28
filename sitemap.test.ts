import { describe, expect, it } from "vitest";
import { sitemapXML } from "@/lib/sitemap";

describe("sitemap public URL policy", () => {
  it("emits the public origin without invented modification dates", () => {
    const xml = sitemapXML("https://tayebat-table-guide.lovable.app", [{ path: "/" }, { path: "/meals" }]);
    expect(xml).toContain("<loc>https://tayebat-table-guide.lovable.app/</loc>");
    expect(xml).toContain("<loc>https://tayebat-table-guide.lovable.app/meals</loc>");
    expect(xml).not.toContain("<lastmod>");
  });

  it("rejects URLs that could leave the public origin", () => {
    expect(() => sitemapXML("https://tayebat-table-guide.lovable.app", [{ path: "//another.example/" }])).toThrow("Invalid sitemap path");
  });

  it("deduplicates URLs", () => {
    const xml = sitemapXML("https://tayebat-table-guide.lovable.app", [{ path: "/meals" }, { path: "/meals" }]);
    expect(xml.match(/<url>/g)).toHaveLength(1);
  });
});