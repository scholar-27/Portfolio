# Varsha Jha — Portfolio

Static, fully-animated, mobile-friendly portfolio (HTML + CSS + JS only — no PHP, no build tools).

## Files
| File | Purpose |
|---|---|
| `index.html` | Main portfolio |
| `project-sep.html`, `project-boss.html`, `project-qr.html` | Case-study pages |
| `404.html` | Custom "page not found" (GitHub Pages) |
| `assets/style.css` | Base design system |
| `assets/extra.css` | Extra animations + mobile layer |
| `assets/script.js`, `assets/extra.js` | Animations (no libraries) |
| `assets/resume.pdf`, `assets/profile.jpeg`, `assets/projects/` | Content |

## Run locally
Just double-click `index.html`, or:
```
python -m http.server 8000     # then open http://localhost:8000
```

## Deploy on GitHub Pages (free)
1. GitHub pe new repo banao, e.g. `varshajha.github.io` (ya koi bhi naam).
2. Is folder ki saari files repo me upload karo (`index.html` root me honi chahiye).
3. Repo → **Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save**.
4. 1–2 minute baad site live: `https://<username>.github.io/` (ya `/<repo-name>/`).

## Customise
- Links: `index.html` me `linkedin.com/...` aur `github.com/varshajha` check/update karo.
- Typing roles: `assets/extra.js` → `const roles=[...]`.
- Stats numbers: `index.html` → `.stats` section (`data-count`). "Months at MRK" automatic hai (May 2025 se).
- Hero big word: `index.html` → `.hero-bigtext`.

## Important (public repo)
MRK Foods ka confidential data, passwords, API keys ya internal screenshots repo me mat daalo.
