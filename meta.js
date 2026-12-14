"use strict";

const BASE = "https://onetouchtv.vip";

function decode(value) {
  return String(value || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'").replace(/<[^>]*>/g, " ").replace(/\\s+/g, " ").trim();
}
function metaTag(html, key) {
  const re = new RegExp('<meta[^>]+(?:property|name)=["\\']' + key + '["\\'][^>]+content=["\\']([^"\\']*)["\\']', "i");
  return decode(String(html || "").match(re)?.[1] || "");
}
function titleFrom(html) {
  return decode(String(html || "").match(/<title[^>]*>([\\s\\S]*?)<\\/title>/i)?.[1] || "");
}
function absolute(url) { return new URL(url, BASE).toString(); }

async function getMeta({ link, providerContext }) {
  const { axios, commonHeaders = {} } = providerContext || {};
  const url = absolute(String(link || ""));
  if (new URL(url).hostname !== "onetouchtv.vip") throw new Error("Unsupported OneTouchTV detail URL");
  const response = await axios.get(url, { headers: commonHeaders, timeout: 20000 });
  const html = typeof response.data === "string" ? response.data : String(response.data || "");
  const title = metaTag(html, "og:title") || titleFrom(html);
  const image = metaTag(html, "og:image");
  const synopsis = metaTag(html, "og:description") || metaTag(html, "description");
  const isSeries = /kdrama|cdrama|ongoing|series/i.test(url + " " + title);
  const id = url;
  const linkList = isSeries
    ? [{ title: "Episodes", episodesLink: id }]
    : [{ title: "Details", directLinks: [{ title: title || "Open title", link: id, type: "movie" }] }];
  return { title: title.replace(/\\s*[|–-]\\s*Onetouch TV.*$/i, ""), synopsis, image, type: isSeries ? "series" : "movie", tags: ["OneTouchTV"], linkList, externalUrl: url };
}
exports.getMeta = getMeta;
