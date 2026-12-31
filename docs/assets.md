# Image assets

All artwork remains Capcom's property and is used for identification and commentary. Record the source
URL, date retrieved, and processing steps here whenever an image asset changes.

|Asset|Source|Processing|
|-|-|-|
|[`src/assets/bof3-hero-light.webp`](../src/assets/bof3-hero-light.webp) and [`bof3-hero-dark.webp`](../src/assets/bof3-hero-dark.webp) (1200 x 1200)|[LaunchBox Games Database, Breath of Fire III images](https://gamesdb.launchbox-app.com/games/images/484-breath-of-fire-iii), original file [`6ae4e659-7dc9-4345-98ac-624ca675b6af.png`](https://images.launchbox-app.com/6ae4e659-7dc9-4345-98ac-624ca675b6af.png), retrieved 2026-12-19|[Saved source](../src/assets/sources/bof3-logo-original.png) is the classic PS1 logo with Japanese subtitle text (2400 x 1209). The subtitle area was masked to transparency, the logo was centered on a solid background matching Starlight's light (`#ffffff`) or dark (`#17181c`) page background, and each was resized and encoded as WebP quality 95.|
|[`public/icon.png`](../public/icon.png) (512 x 512) and [`public/apple-touch-icon.png`](../public/apple-touch-icon.png) (180 x 180)|Same classic logo source|Logo centered on the dark background (`#17181c`); PNG palette compression. The 512 px icon also serves as a Steam or desktop shortcut icon.|
|[`public/og-image.jpg`](../public/og-image.jpg) (1200 x 630)|Same classic logo source|Logo, title, and subtitle composed on the dark background (`#17181c`); JPEG quality 92. Used for `og:image` and `twitter:image`.|
|[`docs/assets/youtube-classic.webp`](assets/youtube-classic.webp) (1280 x 720)|YouTube video [Breath of Fire 3 - Classic](https://www.youtube.com/watch?v=rrq7uiPPyJs), thumbnail [`maxresdefault.jpg`](https://i.ytimg.com/vi/rrq7uiPPyJs/maxresdefault.jpg), retrieved 2026-12-19|YouTube thumbnail encoded to WebP with `cwebp -q 82`; used in the README video section.|
|[`docs/assets/youtube-enhanced.webp`](assets/youtube-enhanced.webp) (1280 x 720)|YouTube video [Breath of Fire 3 - Enhanced](https://www.youtube.com/watch?v=ez_YCtzMjKQ), thumbnail [`maxresdefault.jpg`](https://i.ytimg.com/vi/ez_YCtzMjKQ/maxresdefault.jpg), retrieved 2026-12-19|YouTube thumbnail encoded to WebP with `cwebp -q 82`; used in the README video section.|

The original classic logo source is kept in
[`src/assets/sources/bof3-logo-original.png`](../src/assets/sources/bof3-logo-original.png) for traceability
and regeneration. It is not bundled into the site.
