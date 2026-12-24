// Renders the SKTI building to assets/skti-building-3d.webp and its still. Runs on a developer's machine, never in the app.
// THREE_DIR=<three/build> PLAYWRIGHT_DIR=<node_modules/playwright> PYTHON=<python with Pillow> node lumia/building/render.mjs
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const { THREE_DIR, PLAYWRIGHT_DIR, PYTHON } = process.env;
if (!THREE_DIR || !PLAYWRIGHT_DIR || !PYTHON) {
  console.error("Usage: THREE_DIR=<three/build> PLAYWRIGHT_DIR=<node_modules/playwright> PYTHON=<python with Pillow> node lumia/building/render.mjs [frames folder to keep]");
  process.exit(1);
}
const { chromium } = createRequire(import.meta.url)(path.resolve(PLAYWRIGHT_DIR));

const FRAMES = 29, FRAME_MS = 50; // last frame at 1400 ms, the end of the move; 25 fps does not fit in 200 KB
const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, "../..");
const keep = process.argv[2];
const frames = keep ? path.resolve(keep) : fs.mkdtempSync(path.join(os.tmpdir(), "skti-building-"));
fs.mkdirSync(frames, { recursive: true });

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const url = path.posix.normalize(decodeURIComponent(req.url.split("?")[0]));
  const file = url.startsWith("/three/") ? path.join(THREE_DIR, url.slice(7)) : path.join(app, url);
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;

let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route("**", (r) => (r.request().url().startsWith(origin + "/") ? r.continue() : r.abort()));
  page.on("pageerror", (e) => console.error("page:", e.message));
  await page.goto(`${origin}/lumia/building/render.html`);
  await page.waitForFunction("window.ready", null, { timeout: 20000 });
  for (let i = 0; i < FRAMES; i++) {
    const png = await page.evaluate((ms) => window.drawFrame(ms), i * FRAME_MS);
    fs.writeFileSync(path.join(frames, `${String(i).padStart(2, "0")}.png`), Buffer.from(png.split(",")[1], "base64"));
  }
  execFileSync(PYTHON, [path.join(here, "encode.py"), frames, path.join(app, "assets"), String(FRAME_MS)], { stdio: "inherit" });
} finally {
  await browser?.close();
  server.close();
  if (!keep) fs.rmSync(frames, { recursive: true, force: true });
}
