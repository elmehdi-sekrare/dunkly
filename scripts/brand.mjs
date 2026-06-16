// El Mehdi's details + the "Built by El Mehdi" badge (fixed bottom-left) + the footer credit line.
// Same on every site he builds (spec: BRAND.md). content.mjs uses these; edit ME here.

export const ME = {
  fullName: "El Mehdi Sekrare",
  short: "El Mehdi",
  email: "elmehdisekrare@gmail.com",
  phone: "07 00 21 42 82",
  tel: "tel:+212700214282",
  linkedin: "https://www.linkedin.com/in/el-mehdi-sekrare-77000629b",
  github: "https://github.com/elmehdi-sekrare",
  portfolio: "https://portfolio.elmehdii.workers.dev/",
  city: "Mohammedia",
  country: "Morocco",
  maps: "https://maps.google.com/?q=Mohammedia,+Morocco",
};

const M_LOGO = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 21V6.4L5.4 3h1.4L12 9.9 17.2 3H22v18h-4.6v-9.8L12 18.3l-5.4-7.1V21z"/></svg>`;
export const BADGE = `<a class="ebm-badge" href="${ME.linkedin}" target="_blank" rel="noopener" aria-label="Built by El Mehdi (opens in a new tab)">${M_LOGO}<span>Built by El Mehdi</span></a>`;
export const BADGE_CSS = `<style data-ebm-badge>
.ebm-badge{position:fixed;left:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));z-index:2147483000;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 12px 0 10px;box-sizing:border-box;border-radius:12px;background:#fff;color:#0b0b0c;text-decoration:none;font:500 13px/1 "Instrument Sans","Inter","Inter Placeholder",system-ui,sans-serif;letter-spacing:.01em;white-space:nowrap;box-shadow:0 0 0 1px rgba(0,0,0,.06),0 1px 1px rgba(0,0,0,.18),0 2px 8px rgba(0,0,0,.08);transition:transform .2s ease,box-shadow .2s ease;-webkit-font-smoothing:antialiased}
.ebm-badge svg{width:14px;height:14px;flex:none;display:block}
.ebm-badge:hover{transform:translateY(-1px);box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 4px rgba(0,0,0,.16),0 6px 16px rgba(0,0,0,.10)}
.ebm-badge:focus-visible{outline:2px solid #0b0b0c;outline-offset:2px}
@media (max-width:809.98px){.ebm-badge{width:38px;height:38px;padding:8px;justify-content:center}.ebm-badge span{display:none}.ebm-badge svg{width:18px;height:18px}}
@media print{.ebm-badge{display:none}}
</style>`;

// Credit line under the site footer, outside the Framer app (Framer's re-renders never touch it).
// bg/fg/line = the site's footer colours.
export const CREDIT = `<div class="ebm-credit">Designed &amp; developed by <a href="${ME.portfolio}" target="_blank" rel="noopener" aria-label="El Mehdi Sekrare, portfolio (opens in a new tab)">${ME.fullName}</a></div>`;
export const creditCss = ({ bg, fg, link, line, font = `"Instrument Sans","Inter","Inter Placeholder",system-ui,sans-serif` }) => `<style data-ebm-credit>
.ebm-credit{position:relative;z-index:10;box-sizing:border-box;width:100%;padding:18px 24px calc(18px + env(safe-area-inset-bottom,0px));text-align:center;background:${bg};color:${fg};font:400 13px/1.5 ${font};letter-spacing:.01em;border-top:1px solid ${line};-webkit-font-smoothing:antialiased}
.ebm-credit a{color:${link};font-weight:500;text-decoration:underline;text-underline-offset:3px;text-decoration-color:color-mix(in srgb,currentColor 40%,transparent);transition:text-decoration-color .2s ease}
.ebm-credit a:hover{text-decoration-color:currentColor}
.ebm-credit a:focus-visible{outline:2px solid currentColor;outline-offset:3px;border-radius:2px}
@media (max-width:809.98px){.ebm-credit{padding-bottom:calc(66px + env(safe-area-inset-bottom,0px))}}
</style>`;

// Framer's own "Made in Framer" badge and the owner's edit button are hidden on every page
export const HIDE_FRAMER = `<style data-ebm-hide>#__framer-badge-container,#__framer-editorbar,#__framer-editorbar-container{display:none!important}</style>`;

// A content rule: name + replace function; build.mjs stops if a rule never changed anything
export const rule = (name, fn) => { const r = { name, hits: 0 }; r.run = (t, kind) => { const out = fn(t, kind); if (out !== t) r.hits++; return out; }; return r; };
// plain text everywhere (HTML + JS)
export const swap = (from, to, name = from.slice(0, 50)) => rule(name, (t) => t.split(from).join(to));
// text that appears HTML-escaped in pages (’ ' & …) and raw in JS
export const esc = (s) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;");
