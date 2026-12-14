"use strict";

/**
 * Playback is deliberately not resolved from third-party embeds.
 * OnetouchTV's disclaimer says its video files are hosted by unrelated
 * third-party services. Add only direct media URLs from a source whose
 * distribution/playback rights have been confirmed by the operator.
 */
async function getStream({ link }) {
  const value = String(link || "").trim();
  if (/^https?:\\/\\//i.test(value) && /\\.(mp4|m3u8|mpd)(?:$|[?#])/i.test(value)) {
    return [{
      server: "Authorized direct source",
      link: value,
      type: /\\.m3u8(?:$|[?#])/i.test(value) ? "m3u8" : /\\.mpd(?:$|[?#])/i.test(value) ? "mpd" : "mp4",
      quality: "auto"
    }];
  }
  return [];
}
exports.getStream = getStream;
