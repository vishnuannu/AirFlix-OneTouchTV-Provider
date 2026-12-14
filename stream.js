"use strict";
/**
 * Do not scrape third-party embeds or bypass DRM/access controls.
 * Only direct media URLs supplied by a source with verified playback rights
 * may be passed through to AirFlix.
 */
async function getStream({ link }) {
  const value = String(link || "").trim();
  if (!/^https?:\/\//i.test(value) || !/\.(?:mp4|m3u8|mpd)(?:$|[?#])/i.test(value)) return [];
  return [{
    server: "Authorized direct source", link: value,
    type: /\.m3u8(?:$|[?#])/i.test(value) ? "m3u8" : /\.mpd(?:$|[?#])/i.test(value) ? "mpd" : "mp4",
    quality: "auto"
  }];
}
exports.getStream = getStream;
