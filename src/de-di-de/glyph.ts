import type { De } from "./content";
import { GLYPH_STROKES } from "./glyphData";
import { PART_STROKES } from "./rules";

const SVG = "http://www.w3.org/2000/svg";

/**
 * 的, 地 or 得 drawn from its strokes, with the part that tells its job
 * (勺, 土, 彳) in the basket's colour and the rest in ink. `size` is in
 * CSS em units, so it scales with the text around it; without it the
 * stylesheet sizes it (1em unless a container says otherwise).
 */
export function glyph(de: De, size?: number, label: string = de): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 1024 1024");
  svg.setAttribute("class", `glyph glyph-${de}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  if (size !== undefined) svg.style.width = svg.style.height = `${size}em`;
  const g = document.createElementNS(SVG, "g");
  g.setAttribute("transform", "translate(0, 900) scale(1, -1)");
  GLYPH_STROKES[de].forEach((d, i) => {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    path.setAttribute("class", PART_STROKES[de].includes(i) ? "glyph-part" : "glyph-rest");
    g.append(path);
  });
  svg.append(g);
  return svg;
}
