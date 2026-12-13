import { getDrive } from "../kb/drives";
import type { CoreDriveId } from "../kb/types";

/** Octagon order, clockwise from the top: CD1, CD3, CD5, CD7, CD8, CD6, CD4, CD2. */
const ORDER: CoreDriveId[] = ["cd1", "cd3", "cd5", "cd7", "cd8", "cd6", "cd4", "cd2"];

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function octagonSvg(scores: Record<CoreDriveId, number>, title = "Core Drive profile"): string {
  const size = 440;
  const c = size / 2;
  const R = 140;
  const pt = (i: number, r: number) => {
    const a = (-90 + i * 45) * (Math.PI / 180);
    return [c + r * Math.cos(a), c + r * Math.sin(a)] as const;
  };
  const poly = (r: (i: number) => number) =>
    ORDER.map((_, i) => pt(i, r(i)))
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");

  const rings = [2, 4, 6, 8, 10]
    .map((v) => `<polygon points="${poly(() => (R * v) / 10)}" fill="none" stroke="#c9ced6" stroke-width="${v === 10 ? 1.5 : 0.75}"/>`)
    .join("");
  const spokes = ORDER.map((_, i) => {
    const [x, y] = pt(i, R);
    return `<line x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#c9ced6" stroke-width="0.75"/>`;
  }).join("");
  const shape = `<polygon points="${poly((i) => (R * Math.max(0, Math.min(10, scores[ORDER[i]!]))) / 10)}" fill="#3b82f6" fill-opacity="0.28" stroke="#2563eb" stroke-width="2"/>`;
  const labels = ORDER.map((id, i) => {
    const d = getDrive(id);
    const [x, y] = pt(i, R + 26);
    const anchor = Math.abs(x - c) < 4 ? "middle" : x > c ? "start" : "end";
    const color = d.hat === "white" ? "#15803d" : d.hat === "black" ? "#b91c1c" : "#475569";
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="middle" font-size="11" fill="${color}">CD${d.number} ${esc(d.short)} (${scores[id]})</text>`;
  }).join("");

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" font-family="system-ui, sans-serif" role="img" aria-label="${esc(title)}">`,
    `<title>${esc(title)}</title>`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
    rings,
    spokes,
    shape,
    labels,
    `<text x="${c}" y="18" text-anchor="middle" font-size="13" font-weight="600" fill="#0f172a">${esc(title)}</text>`,
    `<text x="${c}" y="${size - 8}" text-anchor="middle" font-size="10" fill="#64748b">Top = White Hat (green), bottom = Black Hat (red), left = extrinsic, right = intrinsic</text>`,
    `</svg>`,
  ].join("");
}
