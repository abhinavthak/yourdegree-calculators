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
node --experimental-websocket src/results.mjs http://127.0.0.1:8931/  # fills every sentence form and checks its result
```

Pages carry `noindex` because this is a prototype. Remove it in `build.mjs` when the pages move to yourdegree.com.

Card wording (the sentences, handwritten notes, formula line, 3D object) lives in `src/voice.mjs`; tool data and page text in `src/tools.mjs`.
