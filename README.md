# Jan Hendrik Dahlhues · dahlhues.com

The portfolio is a static site. Run `python3 -m http.server 4317 --bind 127.0.0.1` in this directory, then open [the local preview](http://127.0.0.1:4317/). Deployment uses the root document and existing `CNAME`. There is no build step or production dependency on an AI service.

- `index.html` contains the biography, project links, work history and education. The selected work covers the Ericsson thesis, [Guangfu Fun](https://guangfu.fun/), [JanChinese](https://github.com/JanHendrik2k/janchinese), [ProduceIO](https://github.com/JanHendrik2k/ProduceIO) and [mobile cloud offloading](https://github.com/JanHendrik2k/EP2200_Project).
- `css/portfolio.css` and `js/portfolio.js` control layout, motion, navigation and optional synthesized ambient audio. Native scrolling and the browser’s reduced-motion setting work throughout.
- `assets/` contains web-ready images, a portrait derived from `img/newpic.jpg`, and self-hosted DM Sans, Caveat and IBM Plex Mono with their licenses. Caveat is subset to the portrait caption. The three ProduceIO stills, caption track and sample episode are in `assets/produceio/`. Original generated illustrations and the Guangfu Ride reference screenshot are in `assets/art/`.
- `nycu/` redirects old [Guangfu Fun](https://github.com/JanHendrik2k/GuangfuModel) links to [guangfu.fun](https://guangfu.fun/). With JavaScript enabled, the redirect preserves query strings and fragments for shared rides.

## Illustration workflow

The optional helper requires Node.js and a signed-in local Google Antigravity CLI (`agy`). Run `agy usage` to check account quota. The following example starts a new image generation and consumes included quota.

```sh
node tools/illustrate.mjs evening "Create a 16:9 dusk variation of assets/art/horizon.jpg. Keep the mountains and paper texture."
```

The helper invokes Antigravity’s [built-in Nano Banana image subagent](https://antigravity.google/blog/nano-banana-3/) in a fresh session. It disables credit overages, excludes API keys and saves the result to `assets/art/` without replacing existing files. Image model selection is managed by Google. If quota is exhausted, wait for the reset. Export approved images as WebP before referencing them in the page. For parallax assets, preserve the alpha channel. Check desktop, narrow portrait and landscape layouts, then test with reduced motion enabled.

## Original template

The prior site was based on [Draco](https://github.com/afnizarnur/draco) by Afnizar Nur Ghifari. Its retained template files are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The redesigned homepage uses its own markup, styles and scripts.
