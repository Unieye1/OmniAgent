import * as cheerio from "cheerio";

export async function extractWebpage({ url }) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch webpage: ${response.status}`);
  }

  const html = await response.text();

  const $ = cheerio.load(html);

  // Remove unnecessary elements
  $("script, style, nav, footer, header, aside").remove();

  const title = $("title").text().trim();

  const content = $("body").text()
    .replace(/\s+/g, " ")
    .trim();

  return {
    url,
    title,
    content,
  };
}