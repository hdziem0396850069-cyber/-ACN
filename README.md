# ĐACN

## Deploy to GitHub Pages

This is a static site. The `Deploy static site to GitHub Pages` workflow publishes it when changes are pushed to `main`.

1. Push the site changes to `main`; the workflow attempts to enable GitHub Pages and deploy the site.
2. If the workflow cannot enable Pages because of repository permissions, open **Settings → Pages** and set the source to **GitHub Actions**, then rerun the workflow.
3. After registering a custom domain, configure its DNS for GitHub Pages, add a root `CNAME` file containing the domain, then enter it under **Settings → Pages → Custom domain**. The workflow copies `CNAME` into the published site when present.
