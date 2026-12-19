export function bulkCardsUrl(value) {
  // Accept only the provider's dated default-card exports. No userinfo, alternate ports or redirects.
  if (typeof value !== "string" || !/^https:\/\/data\.scryfall\.io\/default-cards\/default-cards-[0-9]{14}\.jsonl?(?:\.gz)?$/.test(value)) {
    throw new Error("Unexpected Scryfall default-cards URL");
  }
  return value;
}

export function groupPricesUrl(id) {
  if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Invalid TCGCSV group identifier");
  return `https://tcgcsv.com/tcgplayer/1/${id}/prices`;
}

export function validateSealedPrices(snapshot, now = Date.now()) {
  if (snapshot?.schemaVersion !== 1 || snapshot.provider !== "TCGCSV") throw new Error("Invalid sealed-price snapshot.");
  const age = now - Date.parse(snapshot.observedAt);
  if (typeof snapshot.observedAt !== "string" || !Number.isFinite(age) || age < -300000 || age > 36 * 3600000) {
    throw new Error("Sealed-price snapshot is stale or has an invalid timestamp.");
  }
  const prices = snapshot.prices;
  if (!prices || typeof prices !== "object" || Array.isArray(prices) || Object.keys(prices).length < 100) {
    throw new Error("Sealed-price snapshot has insufficient coverage.");
  }
  for (const [key, value] of Object.entries(prices)) {
    if (!/^[A-Z0-9]{1,16}:[1-9][0-9]*$/i.test(key) || !Number.isFinite(value) || value <= 0) {
      throw new Error("Invalid sealed-product price.");
    }
  }
}
