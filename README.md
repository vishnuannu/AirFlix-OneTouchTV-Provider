# AirFlix OneTouchTV Provider

Independent AirFlix catalogue adapter for https://onetouchtv.vip/.

## Catalogue-first implementation

- Catalogue sections: Recent Drama, K-Drama, C-Drama, Ongoing and Movies.
- Search adapter.
- Poster/title card parsing with same-site URL validation.
- Title metadata and episode-list adapters.
- Pagination parameter support (requires live AirFlix validation).

## Playback and rights

This phase is catalogue-only. It does not resolve, extract, proxy, decrypt, or bypass third-party video hosts or DRM. Playback will be assessed separately and only direct media URLs supplied by an authorized source may be handed to AirFlix. Confirm distribution/playback rights before adding any host-specific resolver.

## AirFlix module contract

- `catalog.js`
- `posts.js`: `getPosts`, `getSearchPosts`
- `meta.js`: `getMeta`
- `episodes.js`: `getEpisodes`
- `stream.js`: guarded direct-media hand-off only

## Validation status

The catalogue adapters have been updated against the publicly visible OneTouchTV sections. The module has not yet been executed inside the AirFlix sandbox; selectors, pagination, metadata mapping and episode extraction still require an in-app end-to-end test before production use.
