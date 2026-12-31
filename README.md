# Mihawk

A static, single-page portfolio for GitHub Pages. No build, tokens, or installation required.

## Preview

Run `python3 -m http.server 4317 --bind 127.0.0.1` in this directory, then open [the site](http://127.0.0.1:4317/).

## Content

- `index.html` contains the headline, contact details, and navigation.
- `portfolio.js` defines the six projects, the release feed, and the ambient effects.
- `snapshot.js` holds public repository stars and the latest releases captured December 31, 2026. Its project order matches the cards.
- `assets/` includes the artwork, the original animation, and local copies of DM Sans and Newsreader. Both font licenses are in `assets/fonts/`.

The browser requests public repository information and releases from the GitHub REST API. It caches successful results for one hour. Refresh bypasses the cache. The snapshot keeps the page usable offline and when the API is rate limited.

The site respects reduced motion preferences. The Last Light plays only on request.

The Community section reads the daily star ranking and per-project totals from the profile repository’s `metrics.json`. The local `metrics.json` is a fallback snapshot. The five metrics above Featured projects link to `#stars`, `#downloads`, `#built-on`, `#community-stars` and `#community-downloads`. Community totals include the entire release history of each listed repository.
