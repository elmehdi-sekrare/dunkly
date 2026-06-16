// Static build:  node scripts/build.mjs  →  dist/  (Cloudflare Workers static assets, see wrangler.toml)
//
// site/ holds the published Framer site's own files, byte for byte (pages/, x/<host>/…, index.json).
// Static hosts ignore "?query", so every stored request gets its own file name:
//   https://<host>/<path>?<query>  →  /_x/<host>/<path>__<sha1(query)>.<ext>
// Literal URLs in HTML/JS are mapped at build time; URLs built at runtime (CMS byte ranges, generated
// srcsets) are mapped in the browser by the same function, in a fetch() shim and a Service Worker.
// Site content (name, contact details, links, badge, credit) comes from scripts/content.mjs.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { SOURCE, LIVE_URL, personalize, RULES, LEFTOVERS } from "./content.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "site");
const OUT = path.join(ROOT, "dist");
const SITE = SOURCE.site;
const HOSTS = SOURCE.hosts;
const BINARY = /\.(framercms|woff2?|ttf|otf|png|jpe?g|webp|avif|gif|ico|mp4|webm|mov|mp3|wav|ogg|wasm|riv|lottie|glb|gltf|bin|hdr|ktx2)$/i;
const sha = (s) => crypto.createHash("sha1").update(s).digest("hex").slice(0, 12);

function staticRel(u, bodyHash = "") {
  const url = new URL(u);
  let p = decodeURIComponent(url.pathname).replace(/[<>:"|?*\\]/g, "_");
  if (p.endsWith("/")) p += "_index";
  const m = p.match(/(\.[^./]*)$/);
  // Google Fonts CSS has no extension: give it ".css" so static hosts send text/css (browser side does the same)
  const ext = m ? m[1] : url.host === "fonts.googleapis.com" ? ".css" : "";
  const base = m ? p.slice(0, -ext.length) : p;
  const tag = url.search || bodyHash ? "__" + sha(url.search + bodyHash) : "";
  return `_x/${url.host}${base}${tag}${ext}`;
}
const toUrl = (rel) => "/" + rel.split("/").map(encodeURIComponent).join("/");

// ---------- browser side (shim in every page + Service Worker): same mapping, real URL as fallback ----------
const BROWSER_MAP = `const H=${JSON.stringify(HOSTS)};
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-1",new TextEncoder().encode(s)))].map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,12);
async function mapUrl(u,body){let x;try{x=new URL(u,location.href)}catch(e){return null}let host,p;
 if(H.includes(x.host)){host=x.host;p=x.pathname}
 else if(x.origin===location.origin&&x.pathname.startsWith("/_x/")){const r=x.pathname.slice(4),i=r.indexOf("/");host=r.slice(0,i);p=r.slice(i)}
 else return null;
 const orig="https://"+host+p+x.search;
 if(!x.search&&!body&&host!=="fonts.googleapis.com")return{to:"/_x/"+host+p,orig};
 const bh=body?await sha(body):"";const tag="__"+await sha(x.search+bh);
 let d=decodeURIComponent(p).replace(/[<>:"|?*\\\\]/g,"_");if(d.endsWith("/"))d+="_index";
 const m=d.match(/(\\.[^./]*)$/),ext=m?m[1]:host==="fonts.googleapis.com"?".css":"",base=m?d.slice(0,-ext.length):d;
 return{to:("/_x/"+host+base+tag+ext).split("/").map((s,i)=>i?encodeURIComponent(s):s).join("/"),orig};}`;

const SHIM = `<script>(()=>{${BROWSER_MAP}
const f=window.fetch.bind(window);
window.fetch=async function(i,o){let req;try{req=new Request(i,o)}catch(e){return f(i,o)}let body=null;
 if(req.method!=="GET"&&req.method!=="HEAD")body=await req.clone().text();
 const m=await mapUrl(req.url,body);if(!m)return f(i,o);
 const r=await f(m.to).catch(()=>null);if(r&&r.ok)return r;
 return f(new Request(m.orig,req));};
if("serviceWorker" in navigator)navigator.serviceWorker.register("/_sw.js").catch(()=>{});})();</script>`;

const SW = `${BROWSER_MAP}
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(u.host==="events.framer.com"||(u.host==="framer.com"&&u.pathname.startsWith("/edit"))){e.respondWith(new Response(null,{status:204}));return}
 if(e.request.method!=="GET")return;
 if(!(H.includes(u.host)||(u.origin===location.origin&&u.pathname.startsWith("/_x/")&&u.search)))return;
 e.respondWith((async()=>{const m=await mapUrl(e.request.url,null);const r=await fetch(m.to).catch(()=>null);if(r&&r.ok)return r;return fetch(e.request)})());});`;

// ---------- build-time text rewrite ----------
const hostAlt = HOSTS.map((h) => h.replace(/\./g, "\\.")).join("|");
// Commas belong to the URL (Google Fonts "ital,wght@1,500"); srcset entries end at the space before "512w,"
const LIT = new RegExp(`https://(?:${hostAlt})(?:/[^"'\`\\s)<>\\\\]*)?`, "g");
const LIT_ESC = new RegExp(`https:\\\\/\\\\/(?:${hostAlt})(?:\\\\/[^"'\`\\s)<>]*)?`, "g");
let mapped = 0;
const have = new Set();

function mapLiteral(raw, ampEscaped) {
  if (raw.includes("${")) return raw.replace(/^https:\/\//, "/_x/");
  const u = ampEscaped ? raw.replace(/&amp;/g, "&") : raw;
  let url;
  try { url = new URL(u); } catch { return raw; }
  if (!url.search && url.host !== "fonts.googleapis.com") return "/_x/" + url.host + url.pathname;
  const rel = staticRel(u);
  if (!have.has(rel)) return raw.replace(/^https:\/\//, "/_x/"); // not stored: SW/shim maps it or falls back to the real URL
  mapped++;
  return toUrl(rel);
}

// Share images must be absolute for link previews: og:image / twitter:image → LIVE_URL + /_x/…
const absMeta = (html) => html.replace(/(<meta (?:property|name)="(?:og:image|twitter:image)" content=")\/(?!\/)/g, `$1${LIVE_URL}/`);

function rewrite(text, isHtml) {
  // Inside JS template literals keep URLs absolute on whatever domain serves the site: Framer does
  // new URL(`./x.framercms`, `https://framerusercontent.com/modules/…`) and a relative base throws.
  text = text.replace(LIT, (m, off, all) => {
    const out = mapLiteral(m, isHtml);
    const isBase = all.slice(Math.max(0, off - 2), off) === ",`" && /new URL\(`[^`]*`$/.test(all.slice(Math.max(0, off - 200), off - 2));
    return !isHtml && isBase && out.startsWith("/") ? "${location.origin}" + out : out;
  });
  text = text.replace(LIT_ESC, (m) => mapLiteral(m.replace(/\\\//g, "/"), false).replace(/\//g, "\\/"));
  if (isHtml) text = text.replace(new RegExp(`(<link rel="canonical" href="|<meta property="og:url" content=")${SITE.replace(/\./g, "\\.")}`, "g"), `$1${LIVE_URL}`);
  text = text.split(SITE + "/").join("/").split(SITE).join("/");
  text = text.split("import(`https://framer.com/edit/init.mjs`)").join("import(`/_local/editorbar-stub.mjs`)");
  text = personalize(text, isHtml ? "html" : "js");
  if (isHtml) {
    text = absMeta(text);
    text = text.replace(/<script async src="https:\/\/events\.framer\.com\/script\?v=2"[^>]*><\/script>/, "<!-- analytics off -->");
    text = text.replace(/<link rel="modulepreload" href="https:\/\/framer\.com\/edit\/init\.mjs"[^>]*>/, "");
    text = text.replace("<head>", `<head><meta name="robots" content="noindex, nofollow">${SHIM}`);
  }
  return text;
}

// ---------- build ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const index = JSON.parse(fs.readFileSync(path.join(SRC, "index.json"), "utf8"));
const jobs = [];
for (const [key, v] of Object.entries(index)) {
  if (!v.file || v.status >= 400) continue;
  const m = /^(GET|POST) (\S+)(?: #(\w+))?$/.exec(key);
  if (!m) continue;
  const rel = staticRel(m[2], m[3] || "");
  have.add(rel);
  jobs.push({ rel, src: path.join(SRC, ...v.file.split(/[\\/]/)), ct: v.ct, bin: BINARY.test(new URL(m[2]).pathname) });
}
const texts = []; // every rewritten text file, for the leftover check
let n = 0;
for (const j of jobs) {
  const dest = path.join(OUT, j.rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (j.bin || !/html|javascript|css|json|svg|xml|text\/plain/.test(j.ct || "")) fs.copyFileSync(j.src, dest);
  else { const t = rewrite(fs.readFileSync(j.src, "utf8"), false); fs.writeFileSync(dest, t); texts.push([j.rel, t]); }
  n++;
}
// pages: site/pages/<route>.html → dist/<route>/index.html (pretty URLs), /404 → dist/404.html
const pages = [];
const walk = (d, pre) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.isDirectory()) walk(path.join(d, f.name), pre + "/" + f.name); else if (f.name.endsWith(".html")) pages.push([path.join(d, f.name), pre + "/" + f.name.slice(0, -5)]); } };
walk(path.join(SRC, "pages"), "");
for (const [src, route] of pages) {
  const html = rewrite(fs.readFileSync(src, "utf8"), true);
  texts.push([route, html]);
  const dest = route === "/index" ? path.join(OUT, "index.html") : route === "/404" ? path.join(OUT, "404.html") : path.join(OUT, route.slice(1), "index.html");
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
// public/: our own files (share image, favicon…), copied as is
if (fs.existsSync(path.join(ROOT, "public"))) fs.cpSync(path.join(ROOT, "public"), OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "_sw.js"), SW);
fs.mkdirSync(path.join(OUT, "_local"), { recursive: true });
fs.writeFileSync(path.join(OUT, "_local", "editorbar-stub.mjs"), "export const createEditorBar = () => () => null;\n");
fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
fs.writeFileSync(path.join(OUT, "_headers"), [
  "/*", "  X-Robots-Tag: noindex, nofollow", "  X-Content-Type-Options: nosniff", "  Referrer-Policy: strict-origin-when-cross-origin", "",
  "/_sw.js", "  Cache-Control: no-cache", "  Content-Type: text/javascript; charset=utf-8", "",
  "/_x/*", "  Cache-Control: public, max-age=31536000, immutable", "  Access-Control-Allow-Origin: *", "",
].join("\n"));

// ---------- checks: every content rule must change something, no original detail may be left ----------
const missed = RULES.filter((r) => !r.hits);
if (missed.length) throw new Error("Content rules that matched nothing (site changed?):\n  " + missed.map((r) => r.name).join("\n  "));
const left = [];
for (const [file, t] of texts) for (const l of LEFTOVERS) { const re = l instanceof RegExp ? l : null; if (re ? re.test(t) : t.includes(l)) left.push(`${l} in ${file}`); }
if (left.length) throw new Error("Original details left over:\n  " + [...new Set(left)].slice(0, 30).join("\n  "));
console.log(`dist/: ${pages.length} pages, ${n} assets, ${mapped} literal URLs mapped, ${RULES.length} content rules applied, no leftovers`);
