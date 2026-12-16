// Checks WCAG contrast for the three-colour palette. Run: node scripts/check-contrast.mjs
// Keep these hex values in sync with :root in src/app/globals.css.
const warm = "#ffe6d2";
const cool = "#0a4d52";
const accent = "#c2185b";
const white = "#ffffff";

const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const checks = [
  ["cool text on warm (body)", cool, warm, 4.5],
  ["cool text on white card (body)", cool, white, 4.5],
  ["warm text on cool (body)", warm, cool, 4.5],
  ["white on accent (buttons, badges)", white, accent, 4.5],
  ["accent against warm (large shapes, borders)", accent, warm, 3],
  // The accent is never used as bare text or an information-bearing shape on teal: on cool sections it
  // only appears as a filled button/badge/marker with white text (checked above), so no bare check here.
];

let failed = false;
for (const [name, fg, bg, min] of checks) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  failed ||= !ok;
  console.log(`${ok ? "PASS" : "FAIL"}  ${r.toFixed(2)}:1 (need ${min})  ${name}`);
}
process.exit(failed ? 1 : 0);
