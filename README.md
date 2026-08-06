# Saif Elgalaly — selected work

A single-page, fully static showcase of data science projects. Plain HTML, compiled
Tailwind CSS and vanilla JavaScript — no framework, no backend, no database.

**The compiled CSS is committed**, so deploying is a plain `git push`. You never need to
run a build for the site to work.

## What this site is (and isn't)

This page is **the work, not the person**. There is no CV, no contact section, no email
address, no phone number, and no experience or education history on it — by design. The
CV links *to* this site; the site does not link back. That keeps personal details in the
document you control and hand out deliberately, and keeps this URL safe to share anywhere.

The only identity on the page is your name, "Data Scientist", and links to your GitHub and
Kaggle profiles.

---

## Deploy to GitHub Pages (first time)

The repository name matters: naming it `SaifEleslamElgalaly.github.io` gives you the clean
URL `https://saifeleslamelgalaly.github.io/` with no sub-path.

**1. Create the repository**

Go to <https://github.com/new> and create a **public** repository named exactly:

```
SaifEleslamElgalaly.github.io
```

Do not add a README, .gitignore or licence — this folder already has what it needs.

**2. Push this folder**

The local repository is already initialised, committed and pointed at that remote, so:

```bash
git push -u origin main
```

Git will open a browser window once to sign you in to GitHub.

**3. Turn on Pages**

In the repository: **Settings → Pages**. Under **Build and deployment**, set
**Source** to `Deploy from a branch`, **Branch** to `main` and the folder to `/ (root)`,
then **Save**.

The first build takes a minute or two. The site then appears at:

```
https://saifeleslamelgalaly.github.io/
```

> **If you name the repository something else** (for example `portfolio`), the site serves
> from `https://saifeleslamelgalaly.github.io/portfolio/` instead. In that case open
> `index.html` and update the four absolute URLs near the top — `canonical`, `og:url`,
> `og:image` and `twitter:image` — to match. They are what LinkedIn and WhatsApp read to
> build the link preview, and a wrong URL breaks the preview silently.

**4. Later updates**

```bash
git add .
git commit -m "Describe the change"
git push
```

Pages redeploys automatically.

---

## Adding a new project

Open `assets/js/site.js` and add an entry to the `PROJECTS` array. Copy the shape of an
existing one:

```js
{
  id: 'my-project',                      // unique, used by the case-study dialog
  name: 'Project name',
  tagline: 'One line on what it is',
  metrics: [{ v: '0.94', l: 'ROC-AUC' }],  // the big number on the card
  metricNote: 'How it was measured',
  problem:  '…',   // why the work existed
  data:     '…',   // what you had to work with
  approach: '…',   // what you did
  result:   '…',   // what came out, with the real number
  stack: ['Python', 'scikit-learn'],
  links: [{ label: 'Repository', href: 'https://github.com/…' }],
}
```

The card renders itself. Nothing else to edit.

Optional extras a project can carry:

| Field | Effect |
|---|---|
| `flag` | small badge above the title |
| `cover` | image on the card (put files in `assets/img/`) |
| `figures` | image gallery inside the case-study dialog |
| `video` | click-to-play video (uses `preload="none"`) |
| `caveat` | a "how to read these numbers" callout |
| `charts` | renders the Excel chart set (specific to that project) |
| `embed` | a live embed URL, rendered as an iframe |

**Keep the rule that made this site worth linking to: every number on the page must come
from something you can show.** If you don't have the figure yet, use a technique label
("5-fold cross-validated") rather than inventing a value.

### Adding repository and notebook links

Add to a project's `links` array. Link to the **specific** repo or notebook, not to your
profile root — a card that points at the profile makes a reader hunt for the work.

---

## What's published

| Project | Where |
|---|---|
| SolarScan | [repo](https://github.com/SaifEleslamElgalaly/solarscan) · [model](https://huggingface.co/saifElgalaly/solarscan-yolov8n-cls) · live in-browser demo on this site |
| Sales Performance (Power BI) | [repo](https://github.com/SaifEleslamElgalaly/sales-performance-powerbi) |
| Sales Analytics (Excel) | [repo](https://github.com/SaifEleslamElgalaly/sales-analytics-excel) · charts rendered on this site |
| Food-101 | [repo](https://github.com/SaifEleslamElgalaly/food-101-classification) |

## Still to add

| Item | What's needed |
|---|---|
| Power BI live embed | Publish-to-web URL — see below. A screenshot works too |
| Kaggle notebook | `~/.kaggle/kaggle.json` so the notebook can be pushed |

**Customer Churn was removed.** No code, data or metrics survived for it — no repo, no
gist, nothing on Kaggle. On a page that claims every number comes from the project's own
output, a card with no evidence behind it costs more than it adds. Add it back by
dropping a project object into `PROJECTS` if the notebook turns up.

### Publishing the Power BI report as a live embed

The `.pbix` data model is XPress9-compressed, so the report's data can't be read out of the
file — the only way to show it live is to publish it.

1. Open the report in Power BI Service.
2. **File → Embed report → Publish to web (public)**.
3. Copy the `src` URL out of the iframe snippet it gives you.
4. Put it in the `powerbi` project's `embed` field in `site.js`.

> Publish-to-web makes the report **and all of its underlying data** visible to anyone with
> the link, and it is indexable. Only do this if the sales data is sample or synthetic.
> If it isn't, take a screenshot instead and add it as a `cover`.

---

## Editing content

Almost all copy lives in `assets/js/site.js` as plain data at the top of the file:
`EXCEL`, `EXCEL_CLEANING`, `PROJECTS`, `COMPETITIONS`, `CM`. Edit the text there — the
markup rebuilds itself. Structural copy (the hero) is in `index.html`.

### If you change the HTML or JS

Tailwind only includes the utility classes it can actually see, so adding a new class means
recompiling the CSS:

```bash
npm install     # once
npm run css
```

Commit the regenerated `assets/css/site.css`. If you only edit **text**, no rebuild is needed.

---

## Layout

```
index.html              the page
src/input.css           Tailwind source (theme tokens, fonts, matrix, charts)
tailwind.config.js      Tailwind config
assets/css/site.css     compiled output — committed, this is what the page loads
assets/js/site.js       content data, rendering, charts, theme toggle, dialog
assets/fonts/           self-hosted Inter + Space Grotesk (no external requests)
assets/img/             project images (WebP + fallback), OG card, icons
assets/files/           downloadable project artefacts (PPTX, MP4, XLSX, PBIX)
favicon.ico
```

## Notes

- **Theme.** Dark by default, with a toggle, applied in an inline `<head>` script before
  first paint so there is no flash. Nothing is stored in `localStorage`, so the toggle
  lasts the session and each visit starts from the system preference.
- **Performance.** The page loads at roughly 250 KB. Project images are lazy-loaded and the
  4 MB demo video uses `preload="none"` — it downloads only when someone presses play.
- **Charts.** The Excel dashboard's five charts are drawn as inline SVG from the figures in
  the workbook's own data model (monthly, category and year each total 1,064,624.75 EGP).
  Single-series data, so one hue carries every mark, and each chart has a table view.
- **Accessibility.** Zero axe WCAG 2.1 AA violations in both themes and in the dialogs.
  Keyboard navigable throughout, visible focus rings, alt text on every image, and
  `prefers-reduced-motion` is respected.

## Custom domain (optional)

Add a file named `CNAME` containing just your domain (e.g. `saifelgalaly.com`), push, then
point a `CNAME` DNS record at `saifeleslamelgalaly.github.io`.
