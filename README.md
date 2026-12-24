# Archetype Systems

Informational website for an independent technology and systems engineering studio. The publishable site lives in `docs/`. The site uses HTML, CSS, the original vector artwork and one PNG social preview. No build step or package installation is required.

## Files

| Path | Purpose |
| --- | --- |
| `docs/index.html` | Homepage copy, navigation, project links, SEO and sharing metadata |
| `docs/assets/site.css` | Layout, typography, focus states and responsive rules |
| `docs/assets/mark.svg` | Brand mark and favicon |
| `docs/assets/structure.svg` | Original architectural study |
| `docs/assets/social.png` | 1200 × 630 share card |
| `docs/404.html` | Custom missing-page response, including links from nested paths |
| `docs/.nojekyll` | Serve the site as plain files |

## Preview on Windows

From the repository root, run:

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open <http://127.0.0.1:8000/>. Stop the server with Ctrl+C. Python's simple server has its own error page. The custom 404 uses the production project prefix; verify it on Pages by visiting a nonexistent nested address.

## Publish and update

Use the public repository `xhan145/archetype-systems`. Commit this README and the entire `docs` directory, including its dotfile. In **Settings → Pages → Build and deployment**, select **Deploy from a branch**, **main**, **/docs** and save. The intended URL is <https://xhan145.github.io/archetype-systems/>. Use the URL shown by Pages to verify deployment. No custom workflow, domain or paid service is needed.

Cloudflare Pages is an additional free host for the same `docs/` site. GitHub remains the source repository, and GitHub Pages remains the fallback. Cloudflare publishes only the approved files copied into `dist/` by `node scripts/publish-cloudflare.js`. See [CLOUDFLARE-DEPLOYMENT.md](CLOUDFLARE-DEPLOYMENT.md).

Edit the relevant files, preview locally, and commit to the publishing branch. Verify the Pages deployment for that commit. Open the published page in a fresh browser session, inspect the navigation and project links, and check a nested missing URL returns HTTP 404 with the studio homepage link. To roll back, revert the content commit and check the resulting deployment.

## Editorial and release checks

- The two project descriptions are based on the public [ROAR](https://github.com/xhan145/roar) and [LUMENDECK](https://github.com/xhan145/lumendeck) READMEs. Retain the experimental qualifier for spatial views until public evidence supports a change. Verify descriptions and issue links when updating them.
- Contact uses the projects’ public GitHub issue trackers. Do not publish personal addresses, credentials, private roadmaps, screenshots of workspaces or unreleased product details.
- Check desktop, 320-pixel mobile, keyboard navigation, visible focus and reduced motion. Keep external destinations explicit. The site itself runs no scripts and sets no cookies. The hosting provider and linked sites operate under their own policies.
- If the host or repository name changes, update the canonical and Open Graph URLs in the homepage and the project-absolute paths in the 404 page. Refresh the share card when the tagline, palette or mark changes.
- Keep the published directory limited to public site assets. GitHub Pages serves an informational showcase. Review [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) before changing its purpose.

## Multi-page FOUNDATION showcase

The business showcase branch includes six standalone pages in docs/: index.html, solutions.html, amazon.html, demos.html, projects.html, and about.html. Internal links are relative for GitHub project Pages and local previews. JavaScript assets foundation.js and amazon.js provide local-only demonstrations and calculators. These do not connect to real accounts, collect leads, transmit information, send messages, or persist inputs. Use fictional data only. The marketplace page is an independent engineering showcase, not a storefront or an Amazon integration. Review hosting terms before adding commercial intake.
