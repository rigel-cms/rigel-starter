import assert from "node:assert/strict";
import { readFile, writeFile, rm, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const created = [];
const routes = [];
const site = "https://journal.example";
const headline = 'Field notes: "</script>" & more';
function articleSchemas(html) {
  return [...html.matchAll(/<script\b[^>]*\btype="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(match => JSON.parse(match[1])).filter(schema => ["BlogPosting", "NewsArticle", "Article"].includes(schema["@type"]));
}
function build(multilingual = process.env.RIGEL_CONTENT_MULTILANG, origin = process.env.SITE_URL) {
  const result = spawnSync("pnpm", origin ? ["build", "--site", origin] : ["build"], { encoding: "utf8", env: { ...process.env, SITE_URL: origin ?? "", NODE_ENV: "production", RIGEL_CONTENT_MULTILANG: multilingual ?? "false" } });
  assert.equal(result.status, 0, result.stdout + result.stderr);
}
async function fixture(folder, data, route, state, collection) {
  const slug = `seo-regression-${state}`;
  const file = `${folder}/${slug}.json`;
  await writeFile(file, JSON.stringify(data), { flag: "wx" });
  created.push(file);
  routes.push({ route: route.replace("{slug}", slug), state, collection });
}
try {
  build("true", "");
  for (const name of ["sitemap.xml", "robots.txt"]) await assert.rejects(readFile(`dist/${name}`), { code: "ENOENT" });
  const [defaultPost] = articleSchemas(await readFile("dist/blog/typography-check/index.html", "utf8"));
  assert.ok(defaultPost, "A published article still has structured data without a site URL");
  assert.equal(defaultPost.mainEntityOfPage, undefined, "Do not publish a guessed canonical origin");
  const manifest = JSON.parse(await readFile("dist/rigel/manifest.json", "utf8"));
  for (const type of manifest.schema.documents.filter(type => !type.shared)) {
    const sample = manifest.documents.find(doc => doc.type === type.name);
    assert.ok(sample, `${type.name}: sample page`);
    for (const state of ["true", "false", "missing", "draft"]) {
      const slug = `seo-regression-${state}`;
      const data = { ...sample.data, _id: `${type.name}:${slug}`, slug, draft: state === "draft" };
      delete data.noindex;
      if (state !== "missing") data.noindex = state !== "false";
      await fixture(type.folder, data, manifest.preview.documents[type.name].url, state);
    }
  }
  for (const collection of manifest.collections) {
    const preview = manifest.preview.collections[collection.name];
    assert.deepEqual(articleSchemas(await readFile(`dist${preview.new ?? preview.template}index.html`, "utf8")), [], `${collection.name}: no article schema on preview templates`);
    const folder = collection.locale ? `src/content/multilang/${collection.locale}/articles` : `src/content/${collection.name}`;
    const sample = JSON.parse(await readFile(`${folder}/${(await readdir(folder)).find(file => !file.startsWith(".") && file.endsWith(".json"))}`, "utf8"));
    for (const state of ["true", "false", "missing", "draft"]) {
      const authors = state === "missing" ? [] : ["author:alex", "author:rigel-studio"];
      const frontmatter = {
        ...sample.frontmatter, title: headline, metaTitle: "Separate SEO title", date: state === "missing" ? "" : "2026-05-14",
        author: collection.name === "news" ? authors : authors[0] ?? "", slug: `seo-regression-${state}`, draft: state === "draft",
      };
      delete frontmatter.noindex;
      if (state !== "missing") frontmatter.noindex = state !== "false";
      await fixture(folder, { ...sample, frontmatter }, preview.url, state, collection);
    }
  }
  build("true", site);
  const sitemap = new Set([...(await readFile("dist/sitemap.xml", "utf8")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
  assert.ok(sitemap.has(`${site}/`));
  assert.ok([...sitemap].every(url => url.startsWith(`${site}/`) && !/^\/(rigel|preview|demo)(\/|$)/.test(new URL(url).pathname)));
  assert.equal((await readFile("dist/robots.txt", "utf8")).trim(), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml`);
  for (const { route, state, collection } of routes) {
    const file = `dist${route}index.html`;
    const indexable = state === "missing" || state === "false";
    assert.equal(sitemap.has(`${site}${route}`), indexable, `Sitemap: ${route}`);
    if (state === "draft") { await assert.rejects(readFile(file), { code: "ENOENT" }); continue; }
    const html = await readFile(file, "utf8");
    assert.equal(html.includes(`<link rel="canonical" href="${site}${route}">`), indexable, `Canonical: ${route}`);
    const robots = [...html.matchAll(/<meta\b[^>]*name="robots"[^>]*>/g)].map(match => match[0]);
    assert.equal(robots.length, state === "true" ? 1 : 0, `${route}: exactly one noindex tag only when enabled`);
    if (state === "true") {
      assert.match(robots[0], /content="noindex"/);
      assert.doesNotMatch(robots[0], /nofollow/);
    }
    assert.match(html, /<main id="main">/, `${route}: published content remains accessible`);
    const articles = articleSchemas(html);
    assert.equal(articles.length, collection && state !== "true" ? 1 : 0, `${route}: article schema only on indexable articles`);
    if (articles.length) {
      const [article] = articles;
      assert.equal(article["@context"], "https://schema.org");
      assert.equal(article["@type"], { blog: "BlogPosting", news: "NewsArticle" }[collection.name] ?? "Article");
      assert.equal(article.headline, headline);
      assert.equal(article.inLanguage, collection.locale ?? "en");
      assert.equal(article.mainEntityOfPage, new URL(route, site).href);
      assert.equal(article.datePublished, state === "missing" ? undefined : "2026-05-14");
      assert.deepEqual(article.author?.map(author => author.name), state === "missing" ? undefined : collection.name === "news" ? ["Alex", "Rigel Studio"] : ["Alex"]);
    }
  }
  console.log(`PASS: ${routes.length} built SEO routes across all page types and article locales: robots tags, draft exclusion and safely encoded article structured data`);
} finally {
  for (const file of created) await rm(file);
  build();
}
