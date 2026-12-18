"use strict";
const { chromium } = require("playwright"),
  fs = require("node:fs"),
  path = require("node:path");
const { once } = require("node:events");
const criarServidor = require("./server.cjs");
const opt = process.env,
  root = path.resolve(__dirname, ".."),
  dir = opt.OUT || "evidencias-locais";
const pages = [
  "index.html",
  ...fs
    .readdirSync(root + "/paginas")
    .filter((f) => f.endsWith(".html"))
    .map((f) => "paginas/" + f),
].filter((f) => !opt.URLS || new RegExp(opt.URLS).test(f));
const widths = (opt.SIZES || "320,360,375,390,414,430,768,1024,1280,1440,1920").split(",").map(Number);
const shots = (opt.SHOTS || "390,1440").split(",").map(Number);
const issues = [],
  rows = [],
  sources = new Set(),
  localLinks = new Set();
fs.mkdirSync(dir, { recursive: true });
function snapshot() {
  const $ = (s) => Array.from(document.querySelectorAll(s));
  const elements = $("button, a, select, textarea, input, [role=button], [tabindex]"),
    visible = elements.filter(
      (e) =>
        e.getBoundingClientRect().width > 0 &&
        e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }),
    );
  const id = (e) =>
    [e.tagName, e.id || e.className, (e.innerText || e.ariaLabel || e.title || e.name || "").slice(0, 40)]
      .filter(Boolean)
      .join(":");
  const out = visible
    .filter((e) => {
      const rect = e.getBoundingClientRect();
      if (rect.left >= -1 && rect.right <= innerWidth + 1) return false;
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
        if (["auto", "scroll"].includes(getComputedStyle(p).overflowX)) return false;
      }
      return rect.width >= 2;
    })
    .map(id);
  return {
    viewport: innerWidth,
    width: document.documentElement.scrollWidth,
    height: document.body.scrollHeight,
    tema: document.documentElement.dataset.tema,
    h1: $("h1").map((e) => e.innerText.slice(0, 60)),
    img: $("img")
      .filter((i) => i.complete && !i.naturalWidth)
      .map((i) => i.src),
    alt: $("img:not([alt])").map((i) => i.src),
    logos: $('img[src*="logo"]').map((i) => i.src.split("/").pop()),
    controls: visible.length,
    out,
    clipped: visible
      .filter(
        (e) =>
          e.tagName !== "INPUT" &&
          e.scrollWidth > e.clientWidth + 8 &&
          !["auto", "scroll"].includes(getComputedStyle(e).overflowX) &&
          e.clientWidth > 0 &&
          e.clientHeight >= 20 &&
          !e.matches("textarea"),
      )
      .map(id),
    names: visible
      .filter(
        (e) =>
          !e.innerText?.trim() &&
          !e.ariaLabel &&
          !e.title &&
          !e.hasAttribute("aria-labelledby") &&
          !e.labels?.length &&
          !e.querySelector("img[alt]") &&
          !e.matches('input[type="submit"]'),
      )
      .map(id),
    anchors: $('a[href^="#"]')
      .filter((e) => e.hash && !document.getElementById(e.hash.slice(1)))
      .map(id),
    hrefs: $("a[href],form[action],script[src],link[href],img[src]").map(
      (e) => e.href || e.action || e.src,
    ),
    ids: $("[id]")
      .map((e) => e.id)
      .filter((v, i, a) => v && a.indexOf(v) !== i),
    themeBtn: visible.filter((e) => e.matches("button") && /tema (claro|escuro)/i.test(e.ariaLabel || ""))
      .length,
    bg: getComputedStyle(document.body).backgroundColor,
  };
}
(async () => {
  const servidor = criarServidor();
  servidor.listen(0, "127.0.0.1");
  await once(servidor, "listening");
  const prefix = "/UAIcheguei/",
    base = "http://127.0.0.1:" + servidor.address().port + prefix;
  const browser = await chromium.launch({ executablePath: opt.BIN || undefined });
  console.log(browser.version(), pages.length, "rotas");
  let tasks = (opt.THEMES || "light,dark")
    .split(",")
    .flatMap((theme) => pages.map((route) => ({ theme, route })));
  async function runner() {
    while (tasks.length) {
      const { route, theme } = tasks.shift(),
        filename = path.basename(route, ".html"),
        add = (kind, v) => issues.push({ route, theme, kind, v });
      const ctx = await browser.newContext({
        colorScheme: theme,
        reducedMotion: "reduce",
        serviceWorkers: "block",
        viewport: { width: widths[0], height: 850 },
      });
      const page = await ctx.newPage();
      await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => {
        sources.add(r.request().url());
        add("externo", r.request().url());
        return r.abort();
      });
      page.on("pageerror", (e) => add("uncaught", e.message));
      page.on("response", (r) => {
        if (r.status() >= 400) add("http", r.status() + " " + r.url());
      });
      page.on("console", (m) => {
        if (m.type() === "error" && !m.location().url.startsWith("https://"))
          add("console", m.text() + " " + m.location().url);
      });
      try {
        await page.goto(base + route, { timeout: 18000 });
        await page.evaluate(() => document.fonts.ready);
        for (const width of widths) {
          await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
          await page.evaluate(() => new Promise((f) => requestAnimationFrame(() => f())));
          const row = await page.evaluate(snapshot);
          if (!row.logos.includes("logo-" + theme + ".svg")) add("logo", width);
          for (const href of row.hrefs.filter(Boolean)) {
            if (!href.startsWith(base)) {
              sources.add(href);
              continue;
            }
            const file = decodeURIComponent(new URL(href).pathname).slice(prefix.length) || "index.html";
            if (!fs.existsSync(path.join(root, file))) add("link", href);
            else localLinks.add(file);
          }
          delete row.hrefs;
          rows.push({ route, theme, width, ...row });
          if (row.width > width + 1) add("overflow", [width, row.width]);
          if (!row.h1.length) add("h1", width);
          if (row.tema !== (theme === "dark" ? "escuro" : "claro")) add("tema", width);
          if (!row.themeBtn) add("botao-tema", width);
          if (row.h1.length > 1) add("muitos-h1", width);
          for (const k of ["img", "alt", "anchors", "ids", "names", "out", "clipped"])
            if (row[k].length) add(k, [width, row[k]]);
          if (shots.includes(width) && (!opt.CAPTURE || new RegExp(opt.CAPTURE).test(route))) {
            await page.evaluate(async () => {
              await Promise.all(
                [...document.images]
                  .filter(
                    (e) =>
                      e.getBoundingClientRect().left < innerWidth &&
                      e.getBoundingClientRect().right > 0 &&
                      e.getBoundingClientRect().top < innerHeight &&
                      e.getBoundingClientRect().top > -e.height,
                  )
                  .map((e) => e.decode().catch(() => {})),
              );
            });
            await page.screenshot({
              path: dir + "/" + filename + "-" + theme + "-" + width + ".jpg",
              type: "jpeg",
              quality: 82,
              fullPage: !!opt.FULL,
              timeout: 12000,
            });
          }
        }
      } catch (e) {
        add("fatal", e.message);
      }
      await ctx.close();
      if (tasks.length % 10 === 0) console.log(tasks.length, "pendentes");
    }
  }
  await Promise.all(Array.from({ length: Number(opt.WORKERS || 2) }, runner));
  await browser.close();
  servidor.close();
  fs.writeFileSync(
    dir + "/evidencias.json",
    JSON.stringify({ rows, issues, sources: [...sources], localLinks: [...localLinks] }, null, 1),
  );
  const counts = Object.fromEntries(
    [...new Set(issues.map((i) => i.kind))].map((k) => [k, issues.filter((i) => i.kind === k).length]),
  );
  console.log(
    JSON.stringify(
      { rows: rows.length, counts, sources: [...sources], localLinks: localLinks.size },
      null,
      1,
    ),
  );
  if (
    issues.length ||
    rows.length !== pages.length * widths.length * (opt.THEMES || "light,dark").split(",").length
  )
    process.exitCode = 1;
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
