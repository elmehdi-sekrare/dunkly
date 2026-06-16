// Site content for dunkly by El Mehdi: name, contact details, shops, story, social links, badge and credit.
// Applied by scripts/build.mjs to every page, JS module and JSON file, so the pre-rendered HTML and the
// client code always agree (no hydration mismatch). Each rule must change something, or the build stops.
import { ME, BADGE, BADGE_CSS, CREDIT, creditCss, HIDE_FRAMER, rule, swap } from "./brand.mjs";

export const SOURCE = { site: "https://dunkly.framer.website", hosts: ["framerusercontent.com", "fonts.gstatic.com", "fonts.googleapis.com"] };
export const LIVE_URL = "https://dunkly.elmehdii.workers.dev";
export const BRAND = "dunkly by El Mehdi";
const enc = (s) => encodeURIComponent(s);

// a word used as link text / heading: >word< in HTML, `word` in JS, "word" in JSON
const label = (from, to) => rule(`label ${from}`, (t) => t.replace(new RegExp(`([>\`"])${from}([<\`"])`, "g"), `$1${to}$2`));
// text written with "&" (escaped as &amp; in HTML)
const amp = (from, to, name) => rule(name, (t) => t.split(from).join(to).split(from.replace(/&/g, "&amp;")).join(to.replace(/&/g, "&amp;")));

// shops: same three pink doors, now in Mohammedia (the market stall keeps its name)
const SHOP1 = `Centre-ville, ${ME.city}`;
const SHOP2 = `Corniche, ${ME.city}`;

export const RULES = [
  // titles: "Contact — dunkly" → "Contact — dunkly by El Mehdi", home "dunkly — double-dunked…" → "dunkly by El Mehdi — …"
  rule("titles", (t) => t.replace(/ — dunkly(?=[`"<])/g, ` — ${BRAND}`).replace(/dunkly — double-dunked chocolate donuts/g, `${BRAND} — double-dunked chocolate donuts`)),
  // contact details (links + text)
  swap("hello@dunkly.co", ME.email),
  swap("orders@dunkly.co", ME.email),
  swap("privacy@dunkly.co", ME.email),
  swap("tel:+15550102019", ME.tel),
  swap("+1 (555) 010-2019", ME.phone),
  // his email is much longer than hello@dunkly.co: the two contact cards set it a little smaller (28→23px, 24→20px) so it keeps its padding
  rule("contact card email size", (t) => {
    const small = (px) => (px === "28" ? "23" : "20");
    return t
      .replace(/(--framer-font-family:&quot;Bagel Fat One&quot;;--framer-font-size:)(28|24)(px;[^>]*>elmehdisekrare@gmail\.com<)/g, (_, a, px, b) => a + small(px) + b)
      .replace(/("--framer-font-family":`"Bagel Fat One"`,"--framer-font-size":`)(28|24)(px`[^}]*\},children:`elmehdisekrare@gmail\.com`)/g, (_, a, px, b) => a + small(px) + b);
  }),
  // social links: instagram / tiktok / pinterest → linkedin / github / portfolio
  swap("https://instagram.com", ME.linkedin),
  swap("https://tiktok.com", ME.github),
  swap("https://pinterest.com", ME.portfolio),
  label("instagram", "linkedin"),
  label("tiktok", "github"),
  label("pinterest", "portfolio"),
  // shops + their map links
  swap("14 Baker Lane, Old Town", SHOP1),
  swap(enc("14 Baker Lane, Old Town"), enc(`${SHOP1}, ${ME.country}`), "map link 1"),
  swap("88 Canal Street, Riverside", SHOP2),
  swap(enc("88 Canal Street, Riverside"), enc(`${SHOP2}, ${ME.country}`), "map link 2"),
  swap(enc("Stall 12, Saturday Market Hall"), enc(`Saturday Market, ${ME.city}, ${ME.country}`), "map link 3"),
  label("baker lane", "centre-ville"),
  label("riverside", "corniche"),
  // our story: he is the founder
  swap("Two friends, one pot of chocolate", "One founder, one pot of chocolate", "story intro"),
  swap("Mina and Theo were selling", `${ME.fullName} was selling`, "story founder"),
  swap("at the Saturday market. One morning they ran out of glaze", `at the Saturday market in ${ME.city}. One morning he ran out of glaze`, "story market"),
  swap("Then they did it again.", "Then he did it again.", "story again"),
  amp("— mina & theo, founders", "— el mehdi sekrare, founder", "story signature"),
  swap("Our tiny pink corner shop opens on Baker Lane.", `Our tiny pink corner shop opens in ${ME.city}.`, "story timeline"),
  // copyright
  swap("© 2026 dunkly donut co.", `© 2026 ${BRAND} · ${ME.fullName}`, "copyright"),
  // header logo "dunkly" + a small "by El Mehdi" (CSS only: Framer's markup stays untouched), badge, credit
  rule("logo + badge + credit", (t, k) => k === "html" ? t.replace("</head>", `${HIDE_FRAMER}${BADGE_CSS}${creditCss({ bg: "#3b1e12", fg: "rgba(255,240,228,.6)", link: "#ffd6e5", line: "rgba(255,240,228,.12)", font: `"Outfit","Instrument Sans","Inter",system-ui,sans-serif` })}<style data-ebm-logo>.framer-1bbpy8i[data-framer-name="Logo"] a::after{content:"by El Mehdi";display:inline-block;margin-left:.35em;font-family:"Outfit","Inter",system-ui,sans-serif;font-size:.3em;font-weight:600;letter-spacing:0;line-height:1;vertical-align:.15em;opacity:.85;white-space:nowrap}</style></head>`).replace(/<\/body>(?![\s\S]*<\/body>)/, `${CREDIT}${BADGE}</body>`) : t),
];

export function personalize(text, kind) {
  for (const r of RULES) text = r.run(text, kind);
  return text;
}

// Must not be left anywhere in the built pages/modules
export const LEFTOVERS = ["dunkly.co", "Mina", "Theo", "theo,", "010-2019", "+15550102019", "Baker Lane", "Canal Street", "donut co.", "dunkly.framer.website", "instagram.com", "tiktok.com", "pinterest.com", "Two friends", " — dunkly<", " — dunkly`", " — dunkly\""];
