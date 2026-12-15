// @vitest-environment node
import { describe, expect, it } from "vitest";

import { observeReveal } from "@/lib/reveal-core";

describe("observeReveal en servidor", () => {
  it("no lanza sin document ni IntersectionObserver y devuelve una limpieza", () => {
    expect(typeof document).toBe("undefined");
    let cleanup: (() => void) | undefined;
    expect(() => {
      cleanup = observeReveal();
    }).not.toThrow();
    expect(() => cleanup?.()).not.toThrow();
  });
});
