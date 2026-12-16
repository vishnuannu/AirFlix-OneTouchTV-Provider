"use strict";

const BASE = "https://onetouchtv.vip";
const ROUTES = {
  recent: "/",
  kdrama: "/kdrama",
  cdrama: "/cdrama",
  ongoing: "/ongoing",
  movies: "/movies"
};

function cleanText(value) {
  return String(value || "")
    .replace(/<script[\\s\\S]*?<\\/script>/gi, "")
    .replace(/<style[\\s\\S]*?<\\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&#(\\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\\s+/g, " ")
    .trim();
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
    const inner = match[2];
    if (!/^https?:\\/\\//i.test(href) && !href.startsWith("/")) continue;

    const url = new URL(href, BASE);
    if (url.hostname !== "onetouchtv.vip" || seen.has(url.toString())) continue;

    const title = cleanText(inner) || cleanText(attr(inner, "alt"));
    if (!title || title.length < 2 ||
        /^(home|k-drama|c-drama|movies|ongoing|privacy policy|disclaimer|dmca)$/i.test(title)) continue;

    const imageTag = inner.match(/<img\\b[^>]*>/i)?.[0] || "";
    const image = attr(imageTag, "data-src") ||
      attr(imageTag, "data-lazy-src") ||
      attr(imageTag, "data-original") ||
      attr(imageTag, "src");

    // Skip navigation/text links; retain poster-backed cards and episode-labelled cards.
    if (!image && !/\\b(?:EP\\.?|END\\.?|Season)\\b/i.test(title)) continue;

    seen.add(url.toString());
    output.push({
      title,
      link: url.toString(),
      image: image ? new URL(image, BASE).toString() : "",
      tag: "OneTouchTV"
    });
  }
  return output;
}

async function requestPage(path, providerContext) {
  const { axios, commonHeaders = {} } = providerContext || {};
  if (!axios) throw new Error("AirFlix provider context does not expose axios");

  const response = await axios.get(new URL(path, BASE).toString(), {
    headers: {
      ...commonHeaders,
      "User-Agent": "Mozilla/5.0 (compatible; AirFlix-OneTouchTV/0.2)"
    },
    timeout: 20000
  });
  return typeof response.data === "string" ? response.data : String(response.data || "");
}

function pagePath(route, page) {
  const number = Math.max(1, Number(page) || 1);
  if (number === 1) return route;
  // The site uses WordPress-style listing pages; keep the page parameter
  // explicit until AirFlix end-to-end testing confirms its live pagination URL.
  return route + (route.includes("?") ? "&" : "?") + "page=" + number;
}

async function getPosts({ filter = "recent", page = 1, providerContext }) {
  const key = String(filter || "recent").toLowerCase();
  const route = ROUTES[key] || ROUTES.recent;
  return parseCards(await requestPage(pagePath(route, page), providerContext));
}

async function getSearchPosts({ searchQuery, page = 1, providerContext }) {
  const query = String(searchQuery || "").trim();
  if (!query) return [];
  const number = Math.max(1, Number(page) || 1);
  const path = "/?s=" + encodeURIComponent(query) + (number > 1 ? "&page=" + number : "");
  return parseCards(await requestPage(path, providerContext));
}

exports.getPosts = getPosts;
exports.getSearchPosts = getSearchPosts;
