# UXUI by Samer Tallauze

An independent design-inspiration archive curated by Samer Tallauze, with 50 individually routed editorial design studies and credited Behance sources.

## Run

`npm run build` generates the static site in `dist`. Run `npm test` to build and validate the collection. The project has no dependencies, runtime database, account requirement, or API keys.

## Original project assets

The original designers retain their rights. The archive's owner has stated that they have permission to use the selected works. The owner subsequently enabled authenticated Behance access, allowing the archive to record original still-image modules. Editorial covers remain as fallbacks for projects with no archived media. To add authorized project art, put the original JPG, JPEG, PNG, WebP, AVIF or GIF files in `media/<project-slug>/` (e.g. `media/zixo/01-cover.webp`, `02-overview.webp`). The first alphabetically sorted image becomes the thumbnail, and all images are displayed in order on the case page. Rebuild to publish them. Original source references are preserved in the repository and page metadata, with creator attribution displayed in the archive. The site makes no claims of authorship or independently verified project performance.

## Deployment

Configured for Vercel's static output. Production domain: https://uxui.samertall.com.

## Editorial data

`projects.tsv` contains each entry's slug, name, credit, Behance project path, focus, description, two editorial study notes. Categories are grouped in sets of ten in collection order.

## Source artwork archive

The authorized original still-image modules are recorded in `media-manifest.json`: 50 projects and 848 image URLs in the order observed in the original Behance galleries. `npm run mirror` downloads and validates the image bytes into local `media/<slug>/` directories; `npm run build` runs that mirror step before generating static HTML and copying the archived files into the deployed output. This keeps visitor-facing image requests same-origin and does not require Behance access after publication. Video/interactive embeds and any unavailable modules are not reproduced. Image bytes are generated assets rather than tracked in Git; the manifest and mirroring process are versioned in the repository.
