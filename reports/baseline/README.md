# Baseline (before any SEO work)

Measured on branch `seo-demo-ready` right after the first commit (redesign only), against `vite preview` of the production build on localhost.

- Lighthouse 12, mobile preset (simulated Slow 4G, 4x CPU) for `/`, `/product/1`, `/product/13`, `/does-not-exist`; desktop preset for `/`, `/product/1`. Raw JSON: `mobile_*.json`, `desktop_*.json`, `summary-*.json`.
- `no-js-completeness.txt` and `raw-html_*.html`: what a crawler without JavaScript receives (curl).
- Caveat: `vite preview` does not gzip, so "bytes" are uncompressed transfer sizes. Lighthouse does not model the splash screen holding content for ~15 s on slow links (see `FIRST_MEASUREMENTS.md` 1.4), so these scores flatter the baseline.
