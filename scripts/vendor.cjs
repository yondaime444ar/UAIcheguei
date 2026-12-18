// Distribuição estática. O Pages serve estes recursos sem npm ou CDN.
const fs = require("node:fs");
const lucide = require("lucide");
const nomes = `
eye eye-off heart shopping-bag log-out map-pin circle-check mail lock-keyhole user-round circle-help plus trash-2 bell chevron-right arrow-left
minus arrow-right receipt check check-check badge-check ticket credit-card clock bike utensils chef-hat rotate-ccw notepad-text store x
layout-dashboard package users chart-column shield-check settings message-square wallet target star clipboard-list
sun moon search house layout-grid tags tag list-filter sliders-horizontal chevron-down chevron-left arrow-up-right shopping-cart
circle-alert triangle-alert wifi-off history circle-user-round navigation menu dot badge-percent timer truck arrow-up-down bookmark
circle-x check-circle-2 calendar file-text download pencil power phone banknote chart-no-axes-combined info award gift sparkles
`
  .trim()
  .split(/\s+/);
const icones = {};
for (const nome of nomes) {
  const chave = nome.replace(/(^|-)(\w)/g, (_, sep, c) => c.toUpperCase());
  if (!lucide[chave]) throw Error(nome);
  icones[nome] = lucide[chave]
    .map(
      ([tag, attrs]) =>
        "<" +
        tag +
        " " +
        Object.entries(attrs)
          .map(([k, v]) => k + '="' + v + '"')
          .join(" ") +
        "/>",
    )
    .join("");
}
fs.mkdirSync("vendor", { recursive: true });
fs.writeFileSync(
  "vendor/icones.js",
  "// Lucide • gerado por npm run vendor\nexport default " + JSON.stringify(icones, null, 2) + ";\n",
);
for (const [origem, destino] of Object.entries({
  "chart.js/dist/chart.umd.min.js": "chart.umd.js",
  "fuse.js/dist/fuse.min.mjs": "fuse.js",
  "@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2": "dm-sans.woff2",
  "chart.js/LICENSE.md": "chart-LICENSE.md",
  "fuse.js/LICENSE": "fuse-LICENSE.txt",
  "lucide/LICENSE": "lucide-LICENSE.txt",
  "@fontsource-variable/dm-sans/LICENSE": "dm-sans-LICENSE.txt",
}))
  fs.copyFileSync("node_modules/" + origem, "vendor/" + destino);
