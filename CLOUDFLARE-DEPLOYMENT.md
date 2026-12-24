# Cloudflare Pages deployment

This document describes the free Cloudflare Pages host for the Archetype Systems public website. GitHub remains the source repository. GitHub Pages remains the fallback host.

## Live hosts

| Host | Role | URL |
| --- | --- | --- |
| Cloudflare Pages | Additional production host | Pending first verified deployment |
| GitHub Pages | Existing fallback | https://xhan145.github.io/archetype-systems/ |

## Architecture

Cloudflare Pages remains available and is the selected free architecture because it provides Git-connected builds, preview deployments, rollbacks, and a `pages.dev` hostname without a custom domain.

Workers Static Assets is the current recommendation for new Cloudflare sites, but this migration prefers Pages while Pages remains supported and can serve `https://archetype-systems.pages.dev`.

The configuration uses static files only:

- No Pages Functions
- No Worker script
- No environment variables
- No paid image, analytics, storage, or compute products
- Static asset requests on the Pages Free plan are free and unlimited

## Repository discovery baseline

- Repository: https://github.com/xhan145/archetype-systems
- Default and production branch: `main`
- Baseline commit: `066de46867aa3348b7ade600343e1f236c102f2c`
- GitHub Pages source: `main` / `docs`
- Build step: none for the website itself
- Jekyll: disabled with `docs/.nojekyll`
- GitHub Actions: none
- Public website directory: `docs/`
- Repository root is not a public deployment directory

## Publish boundary

Cloudflare does not publish the repository root. The build command copies an allowlist of approved files from `docs/` into `dist/`:

```text
node scripts/publish-cloudflare.js
```

The script fails if `docs/` contains unexpected files, if an approved file is missing, or if a sensitive pattern is detected. GitHub Pages continues to serve `docs/` directly.

`docs/404.html` keeps the GitHub Pages project prefix `/archetype-systems/`. The Cloudflare publish step rewrites that prefix to `/` so nested missing pages still load CSS, the favicon, and the homepage link.

## Pages project settings

| Setting | Value |
| --- | --- |
| Project name | `archetype-systems` |
| Framework preset | None |
| Production branch | `main` |
| Build command | `node scripts/publish-cloudflare.js` |
| Build output directory | `dist` |
| Root directory | repository root |
| Environment variables | none |
| Preview deployments | enabled for non-production branches |

## Automatic deployment

A push to `main` builds and deploys production. Other branches receive preview deployments when Git integration is connected. A failed build does not replace the last successful production deployment.

## Rollback

1. Open the Cloudflare dashboard.
2. Go to **Workers & Pages** → **archetype-systems** → **Deployments**.
3. Open the actions menu for a previous successful production deployment.
4. Choose **Rollback to this deployment**.

GitHub Pages rollback remains a content revert on `main`, followed by verification of https://xhan145.github.io/archetype-systems/.

To stop Cloudflare builds without deleting the last successful deployment, disable automatic production deployments in the Pages project branch controls.

## Free-tier cost

Pages Free plan: $0 recurring hosting. Static asset requests are free and unlimited. This project does not enable Functions, Workers Paid, custom domains, or other billable products.

## Security headers

Cloudflare responses use `dist/_headers` for frame protection, content-type protection, referrer policy, permissions policy, CSP, and HSTS. The existing page-level CSP and visual design are preserved.
