"use strict";

const BASE = "https://onetouchtv.vip";
function text(value) {
  return String(value || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\\s+/g, " ").trim();
}
async function getEpisodes({ url, providerContext }) {
  const { axios, commonHeaders = {} } = providerContext || {};
  const pageUrl = new URL(String(url || ""), BASE);
  if (pageUrl.hostname !== "onetouchtv.vip") throw new Error("Unsupported OneTouchTV episode page");
  const response = await axios.get(pageUrl.toString(), { headers: commonHeaders, timeout: 20000 });
  const html = typeof response.data === "string" ? response.data : String(response.data || "");
  const out = [];
  const seen = new Set();
  const re = /<a\\b[^>]*href=["']([^"']+)["'][^>]*>([\\s\\S]*?)<\\/a>/gi;
  let match;
  while ((match = re.exec(html))) {
    const href = new URL(match[1].replace(/&amp;/g, "&"), BASE);
    const title = text(match[2]);
    if (href.hostname !== "onetouchtv.vip" || !title || !/(?:EP\\.?\\s*\\d+|Episode\\s*\\d+|Part\\s*\\d+)/i.test(title)) continue;
    if (seen.has(href.toString())) continue;
    seen.add(href.toString());
    out.push({ title, link: href.toString(), type: "series" });
  }
  return out;
}
exports.getEpisodes = getEpisodes;
