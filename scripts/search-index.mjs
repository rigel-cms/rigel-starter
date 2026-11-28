import { existsSync } from "node:fs";
import { glob, readFile, writeFile } from "node:fs/promises";

let site;
export default {
  name: "starter-sitemap",
  hooks: {
    "astro:config:done": ({ config }) => { site = config.site; },
    "astro:build:done": async ({ dir }) => {
      if (!site) return;
      const locations = [];
      for await (const path of glob("**/index.html", { cwd: dir })) {
        const html = await readFile(new URL(path, dir), "utf8");
        const href = html.split("</head>", 1)[0].match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
        if (href) locations.push(`<url><loc>${href}</loc></url>`);
      }
      await writeFile(new URL("sitemap.xml", dir), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locations.sort().join("\n")}\n</urlset>\n`);
      const robots = new URL("robots.txt", dir);
      if (!existsSync(robots)) await writeFile(robots, `User-agent: *\nAllow: /\nSitemap: ${new URL("/sitemap.xml", site).href}\n`);
    },
  },
};