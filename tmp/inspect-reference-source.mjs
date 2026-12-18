import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { load } from "cheerio";

const root = path.resolve("../DoRal/src/data/mirrored");
const files = (await readdir(root))
  .filter((name) => /^portfolio__.+\.html$/.test(name))
  .sort();

for (const filename of files) {
  const html = await readFile(path.join(root, filename), "utf8");
  const $ = load(html);
  const detail = $('[data-elementor-type="single-post"]').first();
  const title = $("meta[property='og:title']")
    .attr("content")
    ?.replace(/\s+-\s+DO-RAL d\.o\.o\.$/, "");
  const facts = [];
  detail.find(".elementor-text-editor.elementor-clearfix p").each((_, node) => {
    const element = $(node);
    const strong = element.find("strong").first();
    if (!strong.length) return;
    const label = strong.text().replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
    const clone = element.clone();
    clone.find("strong").first().remove();
    const value = clone.text().replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();
    facts.push({ label, value, href: element.find("a").first().attr("href") });
  });
  const prose = [];
  detail.find(".elementor-text-editor.elementor-clearfix p").each((_, node) => {
    const element = $(node);
    if (element.find("strong").length) return;
    const value = element.text().replace(/\s+/g, " ").trim();
    if (value) prose.push(value);
  });
  const images = [];
  const hero = $("meta[property='og:image']").attr("content");
  if (hero) images.push(hero);
  detail.find(".e-gallery-item").each((_, node) => {
    const value = $(node).attr("href") || $(node).find("[data-thumbnail]").attr("data-thumbnail");
    if (value && !images.includes(value)) images.push(value);
  });
  const links = [];
  detail.find("a[href]").each((_, node) => {
    const anchor = $(node);
    const href = anchor.attr("href");
    const label = anchor.text().replace(/\s+/g, " ").trim();
    if (href && /^https?:/.test(href) && !/doral\.si/.test(href) && label) {
      links.push({ label, href });
    }
  });
  console.log(JSON.stringify({ filename, title, facts, prose, images: images.length, links }, null, 2));
}
