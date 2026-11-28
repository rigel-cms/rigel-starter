# Rigel starter

[![Rigel CMS](https://img.shields.io/npm/v/@rigel-cms/rigel?label=Rigel%20CMS)](https://www.npmjs.com/package/@rigel-cms/rigel)
[![Astro 7](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)](https://astro.build/)
[![Node.js 24](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)](package.json)
[![License](https://img.shields.io/badge/license-Apache--2.0-green)](LICENSE)

An Astro website with Rigel CMS configured for pages, blog posts, news and footer menus. Your content stays in the repository.

## Get started

Use Node.js 24 and pnpm 11:

```sh
pnpm install
pnpm dev
```

Open the local URL printed in your terminal. Visit `/rigel/` to edit content. Local mode writes files when you press Save; it does not create Git commits.

- `astro.config.mjs`: Rigel configuration and preview mappings.
- `src/content/schema.ts`: editable page and shared-content fields.
- `src/content/`: sample content to replace with your own.

Run `pnpm build` to build the website. GitHub editing requires a separate [authentication setup](https://rigelcms.dev/docs/github-publishing/).

[Documentation](https://rigelcms.dev/docs/) · [Rigel CMS source](https://github.com/rigel-cms/rigel)

## Optional English and French content

The default starter uses one content language. Enable the separate English and French example before starting or building:

```sh
RIGEL_CONTENT_MULTILANG=true pnpm dev
RIGEL_CONTENT_MULTILANG=true pnpm build
```

Visit `/en/studio/` and `/fr/studio/`, or `/en/articles/publishing/` and `/fr/articles/publishing/`. The example lives in `src/content/multilang/`; it leaves the original pages and articles in place. Each language has its own page type, section layout and article collection. Authors, logos and media are shared. Draft pages and articles stay out of production website routes.

In the editor, **Content language** filters annotated page types and collections. Unannotated content remains available in both languages. Settings > Interface changes the editor interface language; it does not translate content or choose its language. Settings > Content controls whether global search covers all content languages or only the current one. The website example reuses the existing navigation and footer rather than translating that shared chrome.

Run `RIGEL_CONTENT_MULTILANG=true pnpm test` for production route and content checks. With the opt-in development server already running, run `RIGEL_CONTENT_MULTILANG=true RIGEL_URL=http://localhost:4321/rigel/ pnpm test:browser multilang` for the browser regression. Run the same browser command without `RIGEL_CONTENT_MULTILANG` against a default server to check that the selector and example stay disabled. Browser checks use an isolated Chrome profile and restore edited fixture bytes; run them sequentially.

## Page templates

Core pages remain uncategorized. Legal is a native `DocumentDef.category` template, not an editable category field. Visit `/legal/example/`; its copy is a layout specimen, not a ready-to-use legal policy.

With multilingual content enabled, Legal examples are available under `/en/legal/example/` and `/fr/legal/example/`. Each template declares its own allowed sections and creation defaults. Newly saved Legal pages use the legal route prefix; Core pages keep ordinary routes. Editor and website mappings are in `astro.config.mjs`. Restart the local development server after schema changes so its manifest and write routes use the new definitions.

## Try the editor

1. In `/rigel/`, open **Pages → Home → Properties → Content**. Under **Structure**, copy **Hero · A brighter perspective.** Open **About** in the same editor tab. In its **Content → Structure** list, select the introduction and paste below it. The copy is independent of Home.
2. Remove the pasted Hero, then choose **Restore** where it was. Restore keeps its edits and position; try it before saving, leaving About, or changing the section order again.
3. Still on About, open **Page** and enter `5` for **Reading time (minutes)**. The preview shows “5 minutes.” Use **Revert Reading time (minutes)** to undo just that field. Under **SEO**, try a different SEO title without renaming the page. Choose **Save** only if you want to keep the edits; otherwise leave and choose **Discard changes**.
4. Open a **Blog** article and change **Page → Date**. The canvas shows a written-out date; the saved value stays in `YYYY-MM-DD` format. The page and article formats are declared in `src/formats.ts`.

[Editing and recovery](https://rigelcms.dev/docs/editing/) covers keyboard shortcuts, browser draft backups and GitHub revision history. [Media](https://rigelcms.dev/docs/media/) covers batch uploads, image processing and saved-content usage checks.

## Search indexing

The **No index (noindex)** switch in the SEO tab leaves a published page accessible but asks search engines to keep it out of results. It applies to pages and articles in every language. Rebuild after saving. Search engines need to crawl the page to read the directive, so don't block that URL in `robots.txt`.

Set `SITE_URL` to your public origin at build time (for example, `SITE_URL=https://your-domain.com pnpm build`). The build adds a canonical URL to each indexable page and lists those URLs in `/sitemap.xml`. `/robots.txt` points to the sitemap. Drafts, noindex pages, the CMS and preview templates stay out. Without `SITE_URL`, the starter omits canonicals and both discovery files rather than publishing localhost URLs.

Pages include Open Graph titles and descriptions for link previews. Published, indexable articles also include JSON-LD with their headline, byline and publication date when available.

Run `node tests/seo-output.mjs` for the production regression across page types, blog/news and localized articles. It builds temporary content fixtures and removes them in `finally`; run it separately from browser suites. With a local development server running, use `RIGEL_URL=http://localhost:4321/rigel/ pnpm test:browser seo` to check the switch, explicit Save, public metadata and reload roundtrip.

## License

[Apache-2.0](LICENSE). Copyright 2026 [Alex Zappa](https://alex.zappa.dev/) ([FreshJuice](https://freshjuice.dev/)).
