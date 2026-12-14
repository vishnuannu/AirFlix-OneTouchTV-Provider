"use strict";

const BASE = "https://onetouchtv.vip";
const ROUTES = { recent: "/", kdrama: "/kdrama", cdrama: "/cdrama", movies: "/movies" };

function cleanText(value) {
  return String(value || "").replace(/<script[\\s\\S]*?<\\/script>/gi, "")
    .replace(/<style[\\s\\S]*?<\\/style>/gi, "")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"').replace(/\\s+/g, " ").trim();
}

function attr(tag, name) {
  const re = new RegExp(name + String.raw`\\s*=\\s*["']([^"']+)["']`, "i");
  const match = String(tag || "").match(re);
  return match ? match[1].replace(/&amp;/g, "&") : "";
}

function parseCards(html) {
  const output = [];
  const seen = new Set();
  const anchorRe = /<a\\b[^>]*href\\s*=\\s*["']([^"']+)["'][^>]*>([\\s\\S]*?)<\\/a>/gi;
  let match;
  while ((match = anchorRe.exec(String(html || "")))) {
    const href = match[1].replace(/&amp;/g, "&");
    if (!/^https?:\\/\\//i.test(href) && !href.startsWith("/")) continue;
    const inner = match[2];
    const title = cleanText(inner) || cleanText(attr(inner, "alt"));
    if (!title || title.length < 2 || /^(home|k-drama|c-drama|movies|privacy policy|disclaimer|dmca)$/i.test(title)) continue;
    const url = new URL(href, BASE).toString();
    if (new URL(url).hostname !== "onetouchtv.vip" || seen.has(url)) continue;
    const imageTag = inner.match(/<img\\b[^>]*>/i)?.[0] || "";
    const image = attr(imageTag, "data-src") || attr(imageTag, "data-lazy-src") || attr(imageTag, "src");
    if (!image && !/\\b(?:EP\\.?|END\\.?|Season)\\b/i.test(title)) continue;
    seen.add(url);
    output.push({ title, link: url, image: image ? new URL(image, BASE).toString() : "", tag: "OneTouchTV" });
  }
  return output;
}

async function requestPage(path, providerContext) {
  const { axios, commonHeaders = {} } = providerContext || {};
  if (!axios) throw new Error("AirFlix provider context does not expose axios");
  const response = await axios.get(new URL(path, BASE).toString(), {
    headers: { ...commonHeaders, "User-Agent": "Mozilla/5.0 (compatible; AirFlix-OneTouchTV/0.1)" },
    timeout: 20000
  });
  return typeof response.data === "string" ? response.data : String(response.data || "");
}

async function getPosts({ filter = "recent", page = 1, providerContext }) {
  const key = String(filter || "recent").toLowerCase();
  const route = ROUTES[key] || ROUTES.recent;
  const path = page > 1 ? route + (route.includes("?") ? "&" : "?") + "page=" + Math.max(1, Number(page) || 1) : route;
  return parseCards(await requestPage(path, providerContext));
}

async function getSearchPosts({ searchQuery, page = 1, providerContext }) {
  const query = String(searchQuery || "").trim();
  if (!query) return [];
  const path = "/?s=" + encodeURIComponent(query) + (Number(page) > 1 ? "&page=" + Number(page) : "");
  return parseCards(await requestPage(path, providerContext));
}

exports.getPosts = getPosts;
exports.getSearchPosts = getSearchPosts;
