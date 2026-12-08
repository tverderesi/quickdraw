const fs = require("node:fs");
const path = require("node:path");

const locales = ["en", "pt-BR", "es"];

// Compare a multiset rather than order: translators can move placeholders
// within a sentence, but cannot silently drop or duplicate them.
function placeholders(value) {
  return [...value.matchAll(/{{\s*(-\s*)?([^,}]+)(?:,([^}]+))?}}/g)]
    .map(([, unescaped, name, format]) => [
      Boolean(unescaped), name.trim(), (format ?? "").trim(),
    ])
    .map((item) => JSON.stringify(item))
    .sort();
}

function inventory(value, prefix, locale, errors) {
  const rows = new Map();
  if (typeof value === "string" && prefix.length) {
    rows.set(JSON.stringify(prefix), placeholders(value));
  } else if (value && typeof value === "object" && !Array.isArray(value)) {
    const keys = Object.keys(value);
    const label = prefix.join(".") || "(root)";
    if (!keys.length) errors.push(`${locale}: ${label} is empty`);
    const ordered = [...keys].sort();
    if (keys.some((key, index) => key !== ordered[index])) {
      errors.push(`${locale}: ${label} keys must be alphabetized`);
    }
    for (const key of keys) {
      for (const [route, leaf] of inventory(value[key], [...prefix, key], locale, errors)) {
        rows.set(route, leaf);
      }
    }
  } else {
    errors.push(`${locale}: ${prefix.join(".") || "(root)"} must be a translation string or object`);
  }
  return rows;
}

function lintCatalogs(catalogs) {
  const errors = [];
  const expected = inventory(catalogs.en, [], "en", errors);
  for (const locale of locales.slice(1)) {
    const current = inventory(catalogs[locale], [], locale, errors);
    for (const [key, tokens] of expected) {
      const label = JSON.parse(key).join(".");
      if (!current.has(key)) errors.push(`${locale}: missing key ${label}`);
      else if (JSON.stringify(current.get(key)) !== JSON.stringify(tokens)) {
        errors.push(`${locale}: placeholders differ for ${label}`);
      }
    }
    for (const key of current.keys()) {
      if (!expected.has(key)) errors.push(`${locale}: unexpected key ${JSON.parse(key).join(".")}`);
    }
  }
  return errors;
}

module.exports = { lintCatalogs };

if (require.main === module) {
  try {
    const catalogs = Object.fromEntries(locales.map((locale) => [
      locale,
      JSON.parse(fs.readFileSync(path.join(__dirname, "../src/translations", `${locale}.json`), "utf8")),
    ]));
    const errors = lintCatalogs(catalogs);
    if (errors.length) {
      console.error(errors.join("\n"));
      process.exitCode = 1;
    } else console.log("Translation catalogs match and are alphabetized.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
