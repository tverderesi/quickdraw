const assert = require("node:assert/strict");
const test = require("node:test");
const { lintCatalogs } = require("./translation-catalogs.cjs");

const english = { results: { heading: "Hello {{first}} {{last}}", reveal: "Draw" } };

test("accepts reordered words and requires identical placeholder names", () => {
  assert.deepEqual(lintCatalogs({
    en: english, "pt-BR": { results: { heading: "Olá {{last}} {{first}}", reveal: "Revelar" } },
    es: english,
  }), []);
});

test("reports nested key order, missing and unexpected keys, and placeholder changes", () => {
  const errors = lintCatalogs({
    en: english,
    "pt-BR": { results: { unexpected: "New", heading: "Olá {{first}} {{first}}" } },
    es: english,
  });
  assert.deepEqual(errors, [
    "pt-BR: results keys must be alphabetized",
    "pt-BR: placeholders differ for results.heading",
    "pt-BR: missing key results.reveal",
    "pt-BR: unexpected key results.unexpected",
  ]);
});
