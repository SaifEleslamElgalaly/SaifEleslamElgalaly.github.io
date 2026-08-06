# Verification suite

Checks the site in real Chrome. **Not part of the deployed site** — nothing here is
served; it exists so every claim about the site can be re-proved rather than trusted.

## Setup

```bash
cd tools
npm install
```

Needs Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`. Edit the
`CHROME` constant at the top of each script if yours lives elsewhere.

## Running

Start the local server **first** — in its own terminal, and use this one, not
`python -m http.server`:

```bash
node serve.js        # serves D:\portfolio on :8080
```

`python -m http.server` sends `.mjs` and `.wasm` as `text/plain`, and strict module
loading rejects that — the in-browser demo will fail with a MIME type error that has
nothing to do with the site. `serve.js` sets the right types. GitHub Pages gets them
right too, so this only bites locally.

Then, in another terminal:

| Command | Checks |
|---|---|
| `node verify.js` | Page weight, horizontal overflow at 375/768/1440, console errors, and that the demo video stays unfetched |
| `node a11y.js` | axe WCAG 2.1 AA in dark, light and the dialog; keyboard walk; alt-text sweep |
| `node axe_demo.js` | axe on the SolarScan dialog with the model demo mounted and a result rendered |
| `node axe-excel.js` | axe on the Excel dialog with all five charts and their tables open |
| `node demo_test.js` | Runs all six sample images through the real ONNX model and checks each predicted class |
| `node links.js` | Every local link target resolves; no 404s during load |
| `node order.js` | The rendered card order and numbering |
| `node paths.js` | `prefers-reduced-motion`, the theme toggle button, video decode, and that no to-do text is visible |

Any of them can be pointed at the live site instead:

```bash
BASE=https://saifeleslamelgalaly.github.io/ node verify.js
```

## What "passing" means

- **0** axe violations, in every mode
- `scrollWidth === clientWidth` at all three breakpoints
- Initial page load well under 1 MB — currently ~259 KB. The ONNX runtime and weights
  (~17 MB) must show **zero bytes transferred** on load; they are fetched only when
  someone asks for a prediction
- `demo_test.js` reports **6/6** labels correct

## Gotcha worth knowing

`kaggle kernels output` writes its log file using the Windows ANSI codepage and crashes
on non-ASCII, leaving a 0-byte log. Prefix with `PYTHONUTF8=1` to actually get it.
