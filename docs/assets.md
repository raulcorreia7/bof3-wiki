# Image assets

All artwork remains Capcom's property and is used for identification and commentary. Record the source
URL, date retrieved, and processing steps here whenever an image asset changes.

|Asset|Source|Processing|
|-|-|-|
|[`src/assets/bof3-hero.webp`](../src/assets/bof3-hero.webp) (1200 x 1200)|[LaunchBox Games Database, Breath of Fire III images](https://gamesdb.launchbox-app.com/games/images/484-breath-of-fire-iii), original file [`6ae4e659-7dc9-4345-98ac-624ca675b6af.png`](https://images.launchbox-app.com/6ae4e659-7dc9-4345-98ac-624ca675b6af.png), retrieved 2026-12-19|[Saved source](../src/assets/sources/bof3-logo-original.png) is the classic PS1 logo with Japanese subtitle text (2400 x 1209). The subtitle area was masked to transparency, the logo was centered on a charcoal plate, and the result was resized and encoded as WebP quality 95.|
|[`public/icon.png`](../public/icon.png) (512 x 512) and [`public/apple-touch-icon.png`](../public/apple-touch-icon.png) (180 x 180)|Same classic logo source|Logo centered on a dark square plate; PNG palette compression. The 512 px icon also serves as a Steam or desktop shortcut icon.|
|[`public/og-image.jpg`](../public/og-image.jpg) (1200 x 630)|Same classic logo source|Logo, title, and subtitle composed on the dark site background; JPEG quality 92. Used for `og:image` and `twitter:image`.|

The original source image is kept in [`src/assets/sources/`](../src/assets/sources/bof3-logo-original.png) for
traceability and regeneration. It is not bundled into the site.
