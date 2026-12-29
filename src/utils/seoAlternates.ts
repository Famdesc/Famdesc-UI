type Language = "en" | "es" | "fr" | "de";

// Only routes with a confirmed page in all three languages are listed here.
const sharedRoutes = new Set([
  "/",
  "/about",
  "/blog",
  "/contact",
  "/products",
  "/projects",
  "/services",
  "/waitlist",
]);

export function seoAlternates(pathname: string, site: string): Array<{ lang: Language | "x-default"; href: string }> {
  const normalized = pathname.replace(/\/$/u, "") || "/";
  const neutral = normalized.replace(/^\/(?:es|fr|de)(?=\/|$)/u, "") || "/";
  if (!sharedRoutes.has(neutral)) return [];

  const route = neutral === "/" ? "/" : `${neutral}/`;
  const href = (prefix: string) => new URL(prefix ? `/${prefix}${route}` : route, site).href;
  return [
    { lang: "en", href: href("") },
    { lang: "es", href: href("es") },
    { lang: "fr", href: href("fr") },
    ...(neutral === "/services" ? [{ lang: "de" as const, href: href("de") }] : []),
    { lang: "x-default", href: href("") },
  ];
}
