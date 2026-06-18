<div align="center">

# dunkly by El Mehdi<sup>●</sup>

### A chocolate donut shop: eight flavours, a build-your-own box and a cart with delivery slots

Bold type, a donut that dunks as you scroll, a flavour slider, a box builder and a cart that remembers
what you picked. 19 pages, fully responsive, served as static files on Cloudflare.

[![Live demo](https://img.shields.io/badge/Live_demo-dunkly.elmehdii.workers.dev-111111?style=for-the-badge&logo=cloudflare&logoColor=white)](https://dunkly.elmehdii.workers.dev)

![Cloudflare](https://img.shields.io/badge/Deployed_on-Cloudflare_Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)
![Framer](https://img.shields.io/badge/Framer-site_%2B_CMS-0055FF?style=flat-square&logo=framer&logoColor=white)
![React](https://img.shields.io/badge/React-runtime-61DAFB?style=flat-square&logo=react&logoColor=black)
![Node](https://img.shields.io/badge/Node-22+-339933?style=flat-square&logo=node.js&logoColor=white)
![Responsive](https://img.shields.io/badge/Responsive-desktop_·_tablet_·_phone-FF5C9A?style=flat-square)

<br>

<a href="https://dunkly.elmehdii.workers.dev"><img src="docs/hero.gif" alt="dunkly home page: the Dunked daily hero, the marquee, then scrolling into the Pick your dunk flavour slider" width="100%"></a>

</div>

<br>

## ✦ Highlights

- **Scroll story**: the hero donut, a tilted marquee ("dunked twice · no shortcuts · boxes of 6 & 12"), a pinned "pick your dunk" slider (Cocoa, Hazel, Berry) and a footer wordmark with donuts you can drag around.
- **Shop**: eight donuts with filters (classic, nutty, fruity, limited) and a page for each flavour with quantity and "add to box".
- **Build a box**: the six, the dozen or the party (6, 12 or 24 donuts), filled with any flavours; it goes to the cart as one mixed box with the picks listed.
- **Cart that remembers**: quantities, add-ons (milk shot, hot chocolate, gift note), three delivery slots, promo code, $4 delivery (free over $40), saved in the browser and kept in sync across tabs.
- **My details everywhere**: the header logo reads **dunkly by El Mehdi**, the story is mine, and the contact page, shops (Mohammedia), phone, email and social links are mine, with a footer credit and the Built by El Mehdi badge.
- **One build, safe output**: `site/` stays as is; the build applies the changes to the pages *and* the scripts (so React hydration still matches) and stops if an old detail is left anywhere.
- **Self-contained**: every script, font, image and CMS file is served from the repo, nothing loads from Framer at runtime, and no analytics.

<br>

## ✦ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/desktop-home.webp" alt="Home page: Dunked daily, the chocolate sprinkle donut and the marquee"><p align="center"><b>Home</b>: dunked daily</p></td>
    <td width="50%"><img src="docs/desktop-shop.webp" alt="The shop: eight donuts with flavour filters"><p align="center"><b>Shop</b>: eight flavours, five filters</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/desktop-build-a-box.webp" alt="Build your box: pick a size, fill it up, we deliver warm"><p align="center"><b>Build a box</b>: pick, pack, dunk</p></td>
    <td width="50%"><img src="docs/desktop-our-story.webp" alt="Our story page: one founder, one pot of chocolate"><p align="center"><b>Our story</b>: one founder, one pot of chocolate</p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/desktop-contact.webp" alt="Contact page: Say hello, the message form and the email card"><p align="center"><b>Contact</b>: form, email and phone</p></td>
    <td width="50%"><img src="docs/desktop-find-a-shop.webp" alt="Find a shop: three pink doors in Mohammedia"><p align="center"><b>Find a shop</b>: three pink doors</p></td>
  </tr>
</table>

### On phone

<p align="center"><img src="docs/phone.webp" alt="Home, Shop and Our story pages on a phone, with the dunkly by El Mehdi logo" width="100%"></p>

<br>

## ✦ Pages

| Route | Page |
|---|---|
| `/` | Home: hero, marquee, pick your dunk, build your box, the dunkly way, reviews, FAQ |
| `/shop` | All eight donuts with filters |
| `/shop/classic-double-dark` `/hazelnut-crunch` `/strawberry-dip` `/sprinkle-party` `/salted-caramel` `/triple-cocoa` `/cookies-and-cream` `/dark-orange` | Donut pages: photo, price, quantity, add to box |
| `/build-a-box` | Pick a size (6, 12 or 24), fill it up, add the box |
| `/cart` | Your box: quantities, add-ons, delivery slot, promo code, total |
| `/delivery` | Oven to doorstep, delivery zones, delivery FAQ |
| `/our-story` | How it started, timeline |
| `/find-a-shop` | The three shops and a map |
| `/contact` | Message form, email, phone, social links |
| `/privacy` · `/terms` | Legal |

<br>

## ✦ Stack

| | |
|---|---|
| **Site & CMS** | Framer (React pages, components, scroll animations, CMS for the donuts) |
| **Cart** | The site's own cart component, stored in `localStorage` (`dunkly-cart-v1`); checkout shows a demo notice, no payment is taken |
| **Build** | `scripts/build.mjs`: Node script, no dependencies, turns `site/` into static files in `dist/` |
| **Hosting** | Cloudflare Workers, static assets (`wrangler.toml`) |

Based on the **dunkly** Framer site, customised with my own details, branding, story and Cloudflare deploy.

<br>

## ✦ Getting started

```bash
git clone https://github.com/elmehdi-sekrare/dunkly.git
cd dunkly
npm start          # builds dist/ and serves it on http://localhost:5361
```

Node 22+. No packages to install.

| Command | What it does |
|---|---|
| `npm run build` | builds the static site into `dist/` |
| `npm start` | build + local preview on port 5361 |

### Change the content
Name, email, phone and links live in [`scripts/brand.mjs`](scripts/brand.mjs) (`ME`); the shops, story and other text changes in [`scripts/content.mjs`](scripts/content.mjs). Edit, then rebuild.

<br>

## ✦ Deploy

1. Cloudflare → **Workers & Pages → Create → Import a repository** → pick `dunkly`, project name **dunkly**.
2. Build command: leave empty (or `node scripts/build.mjs`). Deploy command: `npx wrangler deploy`. [`wrangler.toml`](wrangler.toml) runs the build and uploads `dist/`.
3. **Deploy.** The site is live at `https://dunkly.elmehdii.workers.dev`, and every push to `main` redeploys.

<br>

## ✦ Project structure

```
.
├── site/
│   ├── pages/          pre-rendered HTML for every route
│   ├── x/              scripts, styles, fonts, images and CMS data used by the pages
│   └── index.json      index of the files in site/x/
├── scripts/
│   ├── build.mjs       static build → dist/ (local URLs, headers, 404, robots)
│   ├── content.mjs     brand, contact details, shops, story, social links
│   ├── brand.mjs       my details, the Built by El Mehdi badge and footer credit
│   └── serve.mjs       local preview server
├── docs/               README images
└── wrangler.toml       Cloudflare build + deploy settings
```

<br>

## ✦ Contact

**El Mehdi Sekrare**: web developer, Mohammedia, Morocco

[![LinkedIn](https://img.shields.io/badge/LinkedIn-El_Mehdi_Sekrare-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/el-mehdi-sekrare-77000629b)
[![Email](https://img.shields.io/badge/Email-elmehdisekrare%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:elmehdisekrare@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-elmehdi--sekrare-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/elmehdi-sekrare)
[![Portfolio](https://img.shields.io/badge/Portfolio-elmehdii.workers.dev-111111?style=flat-square&logo=cloudflare&logoColor=white)](https://portfolio.elmehdii.workers.dev/)
