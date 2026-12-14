# AirFlix OneTouchTV Provider

Independent AirFlix provider adapter for the public catalogue at https://onetouchtv.vip/.

## Initial implementation (0.1.0)

- Provider manifest and AirFlix module exports.
- Catalogue sections: Recent, K-Drama, C-Drama and Movies.
- Search adapter.
- Title metadata adapter.
- Episode-list adapter.
- Guarded direct-media hand-off for MP4, HLS and DASH URLs explicitly supplied by an authorized source.

## Playback and rights

OnetouchTV's disclaimer describes it as an indexing service and says video files are hosted by third-party services. This adapter does not extract, proxy, decrypt, or bypass third-party video hosts or DRM. The stream module accepts only direct media URLs supplied by an authorized source. Obtain confirmation of distribution/playback rights before adding any host-specific resolver.

## AirFlix module contract

- `catalog.js`
- `posts.js`: `getPosts`, `getSearchPosts`
- `meta.js`: `getMeta`
- `episodes.js`: `getEpisodes`
- `stream.js`: `getStream`

## Test status and limitations

The module exports follow the existing AirFlix provider layout, but this first scaffold has not yet been run inside the AirFlix sandbox. Live HTML selectors, search pagination, metadata mapping, episode extraction and playback hand-off require an end-to-end test in AirFlix before being marked production-ready.
