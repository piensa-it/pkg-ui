// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseFontFaces } from "../../scripts/font-faces.mjs";

const root = path.resolve(__dirname, "../..");
const css = readFileSync(path.join(root, "src/styles/fonts.css"), "utf-8");

describe("font-faces: fonts.css es la única fuente de verdad (#236)", () => {
  const faces = parseFontFaces(css) as {
    family: string;
    weight: string;
    file: string;
    format: string;
  }[];

  it("devuelve las cuatro fuentes, incluida Anton", () => {
    expect(faces.map((f) => f.family)).toEqual([
      "Geist Variable",
      "Inter Variable",
      "DM Sans Variable",
      "Anton",
    ]);
    expect(faces.find((f) => f.family === "Anton")).toMatchObject({
      weight: "400",
      format: "woff2",
    });
    expect(faces[0]).toMatchObject({ weight: "100 900", format: "woff2-variations" });
  });

  it("cada archivo existe en node_modules", () => {
    for (const { file } of faces) {
      expect(existsSync(path.join(root, "node_modules", file)), file).toBe(true);
    }
  });
});
