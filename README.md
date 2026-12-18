# DomainOps

Static domain management dashboard. No build step or package installation required.

## Run locally

Open `index.html` or run `python -m http.server 8000` from this folder and visit http://localhost:8000.

## Structure

- `index.html`: dashboard markup
- `assets/css/style.css`: original styles
- `assets/js/core.js`: shared state, storage, filters and helpers
- `assets/js/charts.js`: chart rendering
- `assets/js/dashboard.js`: dashboard, tables, alerts and costs
- `assets/js/domains.js`: navigation and domain CRUD
- `assets/js/import.js`: JSON parsing and original data view
- `assets/js/app.js`: import/export events and startup

Scripts are classic scripts and must retain their HTML loading order.

## Deploy

Upload the contents of this folder to the repository root. For GitHub Pages, select Settings > Pages > Deploy from a branch > main > /(root). For Cloudflare Pages, use no framework, no build command, and repository root as output directory.

## Data

Data is stored in browser localStorage, not on a server. Export JSON before changing deployment origin and import it again on the new site. No live registrar integration is added. Existing application logic and chart colors are preserved.
