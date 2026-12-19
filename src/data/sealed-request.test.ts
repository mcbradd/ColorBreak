import { afterEach, expect, it, vi } from "vitest";
import { loadSealed } from "./sealed";

afterEach(() => vi.unstubAllGlobals());

it("checks identifiers before fetching and restricts sealed documents to this origin", async () => {
  const request = vi.fn(async () => new Response(null, { status: 404 }));
  vi.stubGlobal("fetch", request);
  for (const code of ["", "two words", "a/b", "a?b", "A".repeat(17)]) {
    expect(await loadSealed(code)).toBeNull();
  }
  expect(request).not.toHaveBeenCalled();
  expect(await loadSealed("fin")).toBeNull();
  expect(request).toHaveBeenCalledWith("data/sealed/FIN.json", { mode: "same-origin", redirect: "error" });
});
