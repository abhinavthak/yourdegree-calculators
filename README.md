# YourDegree calculators (prototype)

45 calculator pages plus a list page, using the yourdegree.com homepage design, header and footer.

- `src/tools.mjs`: names, text, formulas' inputs and FAQs, one entry per page
- `assets/calc.js`: all calculation logic, no page code
- `build.mjs`: writes `index.html` and `tool/<slug>/index.html`. Don't edit those by hand.

```
npm run build
npm test
node src/serve.mjs 8931                                             # preview
node --experimental-websocket src/sweep.mjs http://127.0.0.1:8931/  # checks every page at 3 widths
node --experimental-websocket src/results.mjs http://127.0.0.1:8931/  # fills every form and checks its result
```

Pages carry `noindex` because this is a prototype. Remove it in `build.mjs` when the pages move to yourdegree.com.

The formula line and 3D object for each tool live in `src/voice.mjs`; tool data and page text in `src/tools.mjs`.

Long-form text (unit explanations, uses, mistakes, worked examples) lives in `src/content.mjs`. The `g-*` artwork was generated with ChatGPT; `src/cut-art.mjs` cuts it out of `src/art/sheet.png`. The hero banner `assets/img/hero-campus.webp` is also ChatGPT-made.

## Lead form

One form (`leadForm` in `build.mjs`), used as an inline card on every page and as a popup opened by anything with `data-lead-open`. It is **not connected**: nothing is sent or stored. To connect it, listen for the `yd:lead` event on `document` (`event.detail` has the fields, `page` and `place`) and remove the `.l-demo` line.

## Top universities widget

Copied from the yourdegree.com homepage (2026-12-30). Data in `src/universities.mjs`, pictures in `assets/img/uni/`, styles at the end of `assets/site.css`. It is a snapshot: update the data file when the homepage changes.
