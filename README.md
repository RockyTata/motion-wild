<h1 align="center">motion-wild</h1>

<p align="center"><b>English</b> &nbsp;|&nbsp; <a href="README.zh-CN.md">简体中文</a> &nbsp;|&nbsp; <a href="README.ja.md">日本語</a></p>

<p align="center"><b>300 micro-interactions you grab, pull, wind and shake.</b></p>

<p align="center">Each one is a single ES module with zero dependencies. Built for people and for AI agents:<br>play with it, then copy it to your AI or add it with one shadcn command.</p>

<p align="center">
  <img alt="300 Interactions" src="https://img.shields.io/badge/300%20Interactions-F5B583">
  <img alt="Zero Dependencies" src="https://img.shields.io/badge/Zero%20Dependencies-F5B583">
  <img alt="184 Stateful" src="https://img.shields.io/badge/184%20Stateful-F5B583">
  <img alt="Agent-Ready" src="https://img.shields.io/badge/Agent--Ready-F5B583">
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License%20MIT-91D5A2"></a>
</p>

<p align="center"><a href="https://rocky233.vip/motion/"><img alt="▶ Live Demo" src="https://img.shields.io/badge/%E2%96%B6%20Live%20Demo-C65D21?style=for-the-badge" height="36"></a></p>

<p align="center">🌐 The demo site and this README both come in <b>English, 简体中文 and 日本語</b>. Switch any time.</p>

<p align="center"><a href="https://rocky233.vip/motion/"><img src="assets/hero-eclipse.gif" width="820" alt="The demo site: switching between English, Japanese and Chinese, then dragging the moon over the sun to turn night into day"></a><br><sub>Recorded from the real site. Drag the moon over the sun to swap night and day.</sub></p>

<p align="center"><a href="#gallery">Gallery</a> · <a href="#get-started-in-30-seconds">Get started</a> · <a href="#categories">Categories</a> · <a href="#api">API</a> · <a href="#know-before-you-use-it">Know before you use it</a></p>

## Gallery

Click a picture to play with the live version. Click a name to read its source.

<table>
  <tr>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-pull-lamp.gif" width="100%" alt="Pull-Cord Lamp"></a><br><a href="dist/items/pull-lamp.js"><b>Pull-Cord Lamp</b></a><br>Pull the cord to switch the light.</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-guitar-string.gif" width="100%" alt="Plucked Strings"></a><br><a href="dist/items/guitar-string.js"><b>Plucked Strings</b></a><br>Strum all six, or pull one and let go.</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-iron-field.gif" width="100%" alt="Magnetic Filings"></a><br><a href="dist/items/iron-field.js"><b>Magnetic Filings</b></a><br>Drag the pole and the filings follow.</td>
  </tr>
  <tr>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-snow-globe.gif" width="100%" alt="Snow Globe Shake"></a><br><a href="dist/items/snow-globe.js"><b>Snow Globe Shake</b></a><br>Shake it, then watch the snow settle.</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-runaway-button.gif" width="100%" alt="Runaway Decline Button"></a><br><a href="dist/items/runaway-button.js"><b>Runaway Decline Button</b></a><br>The “No” button (不去) refuses to be pressed.</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-solar-eclipse.gif" width="100%" alt="Totality Scrub"></a><br><a href="dist/items/solar-eclipse-drag.js"><b>Totality Scrub</b></a><br>Slide the moon across to reach totality.</td>
  </tr>
</table>

## Dark and light

The site follows your system theme until you drag the moon. The modules are dark by default and take your own colors.

<table>
  <tr>
    <td width="50%" align="center"><img src="assets/site-dark.png" width="100%" alt="Dark"><br>Dark</td>
    <td width="50%" align="center"><img src="assets/site-light.png" width="100%" alt="Light"><br>Light</td>
  </tr>
</table>

## Get started in 30 seconds

### 1. Copy it to your AI

Open the [demo](https://rocky233.vip/motion/), find one you like and press **Copy for AI**. Paste it into Claude Code, Cursor, Codex or any other agent. The text already has the file address, the mount code and the rules to follow.

### 2. Point your agent at the catalog

Paste this line:

```text
Read https://rocky233.vip/motion/dist/llms.txt and pick one that fits my page.
```

Or install the skill, so your agent can look things up by itself:

```sh
git clone https://github.com/RockyTata/motion-wild
mkdir -p ~/.claude/skills
cp -r motion-wild/skills/motion-wild ~/.claude/skills/
```

That path is for Claude Code. For other agents, copy the same folder to wherever they load skills from.

### 3. Add it with shadcn

```sh
npx shadcn@latest add https://rocky233.vip/motion/dist/r/pull-lamp.json
```

You get the module, its types and a small React wrapper:

```tsx
import { PullLamp } from "@/components/motion-wild/pull-lamp"

<PullLamp onChange={(lit) => setDark(!lit)} />
```

No React? Copy the file from [`dist/items/`](dist/items) and call `mount` yourself. See [API](#api).

## What's inside

- **One file each.** About 4 KB gzipped, 15 KB at most. No build step.
- **Real state.** 184 of them report a value through `onChange`: switches, sliders, dials, steppers, pickers.
- **Touch and mouse.** Every item is played both ways in a real Chrome by `npm run verify`.
- **Clean exit.** `cleanup()` removes every node, style, timer and listener the item added.
- **Quiet by default.** Nothing makes sound or vibrates unless you turn it on.

### Categories

| Category | Items | For example |
| --- | ---: | --- |
| Light | 64 | Pull-Cord Lamp, Kaleidoscope Bloom, Flashlight Beam |
| Mechanical | 64 | Brass Vault Dial, Film Advance Lever, Cipher Drums |
| Sensory | 47 | Matchbox Strike, Masking Tape Peel, Balloon Inflate & Pop |
| Physics | 46 | Newton's Cradle, Domino Cascade, Gravity Marble |
| Tricks | 42 | Origami Crane Unfold, Night Sky Zipper, Slingshot Message |
| Type | 31 | Word Dominoes, Dandelion Breeze, Carriage Return |
| Feedback | 5 | Hourglass Bar, Fast-Charge Surge, Pairing Ripple |
| Material | 1 | Stamped Serial Plate |

The full list, with sizes, gestures and value types, is in [`catalog.json`](dist/catalog.json). The eclipse toolbar at the top of the site is a module too: [`motion-chrome.js`](dist/items/motion-chrome.js).

## API

```js
import { mount } from './pull-lamp.js'

const cleanup = mount(document.querySelector('#lamp'), {
  onChange: (lit) => { document.documentElement.dataset.theme = lit ? 'light' : 'dark' },
  onFeedback: (kind) => console.log(kind),
})

cleanup()   // when the view goes away
```

Give the container a size. 160px tall is a good start.

| Option | When it fires |
| --- | --- |
| `onChange(value)` | The state changed. Not called on mount. The value's type and meaning are in the catalog; items without a state have `"onChange": false`. |
| `onFeedback(kind)` | A tactile beat happened: `tick`, `tap`, `thud`, `confirm` and so on. All items have it. |

Want sound or vibration? Use the optional synth and let people switch it on:

```js
import { createFeedback } from './feedback.js'

const fb = createFeedback()   // sound and vibration both start off
mount(el, { onFeedback: fb.play })
soundButton.onclick = () => fb.setSoundOn(!fb.isSoundOn())
```

### Colors

Set these on any parent. The defaults are dark, so a light page has to set them.

`--mw-bg` `--mw-card` `--mw-card-2` `--mw-fg` `--mw-dim` `--mw-acc` `--mw-acc-bg` `--mw-line` `--mw-ok` `--mw-red`

## Know before you use it

- Items marked `demo` in the catalog have Chinese text drawn into them. `hardcodedText` lists it so you can replace it.
- Values go out, not in. To start from a saved state, edit your copy of the file.
- Most items are pointer-only. Keep a keyboard path for anything that matters.
- Global rules on your page such as `button { … }` still reach inside. Mount into a shadow root if that is a problem.
- Copy the file into your project. Please don't hot-link it.

## Development

```sh
npm install
npm run build     # src/ -> dist/
npm run verify    # plays every item in a real Chrome, by touch and by mouse
```

`src/` holds the original six files plus the toolbar. `scripts/build.mjs` cuts each item out with only the code and CSS it uses. To host your own copy, build with `npm run build -- --base https://example.com/motion/dist/`.

## License

[MIT](LICENSE)
