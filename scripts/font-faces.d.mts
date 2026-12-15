export interface FontFace {
  family: string;
  weight: string;
  /** Ruta del `.woff2` relativa a `node_modules`. */
  file: string;
  format: string;
}
export function parseFontFaces(css: string): FontFace[];
