# Michael C. Tollison — Engineering Portfolio

Static professional portfolio built for GitHub Pages.

## Publish
Copy all files to the root of the `chadtollison.github.io` repository, commit, and push to `main`.

In GitHub open **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then choose **main** and **/(root)**.

The site will publish at `https://chadtollison.github.io`.

## Important
Professional case studies are intentionally sanitized. Do not publish employer source code, customer information, credentials, internal screenshots, or confidential schemas.

## Privacy tools (moved)
The live PII demo and the scrubpii docs now live on their own site, [chadtollison.github.io/privacy-tools](https://chadtollison.github.io/privacy-tools/) (repo [chadtollison/privacy-tools](https://github.com/chadtollison/privacy-tools)). `pii/`, `redact.html`, `scrubpii/index.html` and `chad-pii/` here are redirects so old links keep working.

The scrubpii package source, the model files, the training scripts, benchmark results and their workflows all live in privacy-tools now; none of them are kept here. `pii-benchmark/` is the write-up page on this site. Its charts are built from privacy-tools' results with `python pii-benchmark/build_charts.py ../privacy-tools/benchmarks/compare.json`.

## SAML & SCIM debugger (`/sso/`)
`sso/index.html`, `sso.css` and the rest of the `sso/` folder are a free debugger for SAML sign-in and SCIM provisioning. Everything runs in the visitor's browser (no libraries, no server); a Content-Security-Policy stops the page from sending pasted data anywhere.

- `sso/xmldsig.js`: XML Signature verify and sign (exclusive and inclusive C14N, X.509 parsing, WebCrypto).
- `sso/saml.js`: decoding (Base64, URL, DEFLATE) and SAML 2.0 checks.
- `sso/scim.js`: SCIM 2.0 checks, filter and PATCH path parser.
- `sso/flow.js`: the animated sign-in flow. `sso/attacks.js`: the attack playground. `sso/fixes.js`: Entra ID, Okta and Google fix guides.
- `sso/fakeidp.js`: the Test IdP tab. It makes its own key and self-signed certificate in the visitor's browser (kept in localStorage), signs responses and posts them to an ACS URL. An app that uses this page as its IdP sign-in URL can start SP-initiated sign-in here.
- `sso/report.js`: redacted reports (rule-based, using what each field means).
- `sso/samples.js`: examples. SAML examples are signed live with a **public demo key** that no real system should trust.

`sso-debugger.html` is a redirect to the new address, so old links keep working.

## Find Glitch (`/glitch/`)
A 20-day hide-and-seek game hidden in the portfolio. Days 1 to 5 are built. Everything runs in the browser; progress lives in `localStorage`.

- `glitch/index.html`: start page (Explorer or Engineer mode). `glitch/1/` to `glitch/5/`: one page per day.
- `glitch/engine.js`: timer, hints (+10s each, 3 per day), daily unlock, decoys, rollback to a new story (3 stories), share card. `glitch/levels.js`: the five levels.
- `glitch/_src/stories.json`: all story text, keys and decoys. Edit it, then run `node glitch/_src/build.js` to regenerate `glitch/data.js`. Folders starting with `_` are not published by GitHub Pages.
- **Launch date:** set `"launch": "YYYY-MM-DD"` in `stories.json` (day 1 unlocks that day at `unlockHour`, 8 AM in the player's time zone). While it is `null`, every built day is open. Add `?preview` to any game URL to open all days in your own browser; `?preview=off` turns it off.
- Days 2 and 3 have practice decoys. From day 4, a decoy looks accepted, flips the run to `env=staging`, and rolls the player back to day 1 in the next story.
- GoatCounter events: `glitch/view-N`, `solve-N`, `decoy-N`, `rollback-N`, `share-N`, `linkedin-N`.
- The game is not linked from the home page or `sitemap.xml` yet.
