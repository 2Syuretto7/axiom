import type { MetadataRoute } from "next";

/** Axiom is private: nothing should be indexed. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
