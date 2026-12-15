import assert from "node:assert/strict";
import test from "node:test";
import { seoAlternates } from "../src/utils/seoAlternates.ts";

test("localized static pages have reciprocal existing-language URLs", () => {
  const expected = {
    en: "https://famdesc.com/about/",
    es: "https://famdesc.com/es/about/",
    fr: "https://famdesc.com/fr/about/",
    "x-default": "https://famdesc.com/about/",
  };
  for (const path of ["/about", "/es/about", "/fr/about"]) {
    assert.deepEqual(Object.fromEntries(seoAlternates(path, "https://famdesc.com").map(({ lang, href }) => [lang, href])), expected);
  }
});

test("home pages and unpaired routes do not advertise broken alternatives", () => {
  assert.deepEqual(seoAlternates("/es/", "https://famdesc.com").map(item => item.href), [
    "https://famdesc.com/", "https://famdesc.com/es/", "https://famdesc.com/fr/", "https://famdesc.com/",
  ]);
  assert.deepEqual(seoAlternates("/es/hiring", "https://famdesc.com"), []);
  assert.deepEqual(seoAlternates("/blog/translated-slug", "https://famdesc.com"), []);
});
