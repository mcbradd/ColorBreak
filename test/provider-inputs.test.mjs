import { describe, expect, it } from "vitest";
import { bulkCardsUrl, groupPricesUrl, validateSealedPrices } from "../tools/provider-inputs.mjs";

describe("provider inputs", () => {
  it("only accepts the dated default-card feed from the expected origin", () => {
    const url = "https://data.scryfall.io/default-cards/default-cards-20261219100633.jsonl.gz";
    expect(bulkCardsUrl(url)).toBe(url);
    for (const value of [undefined, url + "?preview", url.replace("https:", "http:"),
      url.replace("scryfall.io", "scryfall.io.example.org"), url.replace("default-cards/", "other/")]) {
      expect(() => bulkCardsUrl(value)).toThrow();
    }
  });

  it("requires positive numeric group IDs", () => {
    expect(groupPricesUrl(123)).toBe("https://tcgcsv.com/tcgplayer/1/123/prices");
    for (const id of [0, -1, 1.5, "123", null, Number.MAX_SAFE_INTEGER + 1]) {
      expect(() => groupPricesUrl(id)).toThrow();
    }
  });

  it("checks coverage, age, keys and all amounts before saving a snapshot", () => {
    const now = Date.UTC(2026, 11, 19);
    const prices = Object.fromEntries(Array.from({ length: 100 }, (_, i) => [`FIN:${i + 1}`, 1]));
    const snapshot = { schemaVersion: 1, provider: "TCGCSV", observedAt: new Date(now).toISOString(), prices };
    expect(() => validateSealedPrices(snapshot, now)).not.toThrow();
    for (const observedAt of ["invalid", new Date(now + 3600000).toISOString(), new Date(now - 37 * 3600000).toISOString()]) {
      expect(() => validateSealedPrices({ ...snapshot, observedAt }, now)).toThrow();
    }
    for (const invalid of [{}, { ...prices, other: 1 }, { ...prices, "FIN:1": 0 },
      { ...prices, "FIN:1": "1" }, { ...prices, "FIN:1": Infinity }]) {
      expect(() => validateSealedPrices({ ...snapshot, prices: invalid }, now)).toThrow();
    }
  });
});
