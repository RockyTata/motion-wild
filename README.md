# motion-wild

300 micro-interactions you grab, pull, wind and shake: a lamp cord, a vault dial, a snow globe, a button that sulks. Each one is a single ES module with no dependencies.

**[Try them](https://rocky233.vip/motion/)** · [llms.txt](https://rocky233.vip/motion/dist/llms.txt) · [catalog.json](https://rocky233.vip/motion/dist/catalog.json)

```js
import { mount } from './pull-lamp.js'

const cleanup = mount(document.querySelector('#lamp'), {
  onChange: (lit) => { document.documentElement.dataset.theme = lit ? 'light' : 'dark' }
})
// when the view goes away
cleanup()
```

Copy the file you want from [`dist/items/`](dist/items) and give its container a size. 160px tall is a good start.

## With an AI agent

- Press **Copy for AI** on any card of the demo and paste it to your agent.
- Or give it this: `Read https://rocky233.vip/motion/dist/llms.txt and pick one that fits my page.`
- Or install the skill:

  ```sh
  git clone https://github.com/RockyTata/motion-wild
  cp -r motion-wild/skills/motion-wild ~/.claude/skills/
  ```

  For other agents, copy the same folder to wherever they load skills from.

## With shadcn

```sh
npx shadcn@latest add https://rocky233.vip/motion/dist/r/pull-lamp.json
```

You get the module, its types and a small React wrapper:

```tsx
import { PullLamp } from "@/components/motion-wild/pull-lamp"

<PullLamp onChange={(lit) => setDark(!lit)} />
```

## API

`mount(el, { onFeedback, onChange })` returns `cleanup()`, which removes every node, style, timer and listener it added.

| Option | When it fires |
| --- | --- |
| `onChange(value)` | The state changed. 184 items have it: switches, sliders, dials, steppers, pickers. Not called on mount. |
| `onFeedback(kind)` | A tactile beat happened: `tick`, `tap`, `thud`, `confirm` and so on. All items have it. |

The value's type and meaning are listed under `onChange` in the catalog; items without a state have `"onChange": false`.

Nothing makes sound or vibrates by default. To add either, use the optional synth and let people switch it on:

```js
import { createFeedback } from './feedback.js'

const fb = createFeedback()   // sound and vibration both start off
mount(el, { onFeedback: fb.play })
soundButton.onclick = () => fb.setSoundOn(!fb.isSoundOn())
```

## Colors

Set `--mw-bg`, `--mw-card`, `--mw-card-2`, `--mw-fg`, `--mw-dim`, `--mw-acc`, `--mw-acc-bg`, `--mw-line`, `--mw-ok` and `--mw-red` on any parent. The defaults are dark, so a light page has to set them.

## Know before you use it

- Items marked `demo` in the catalog have Chinese text drawn into them. `hardcodedText` lists it so you can replace it.
- Values go out, not in. To start from a saved state, edit your copy of the file.
- Most items are pointer-only. Keep a keyboard path for anything that matters.
- Global rules on your page such as `button { … }` still reach inside. Mount into a shadow root if that is a problem.

## Development

```sh
npm install
npm run build     # src/ -> dist/
npm run verify    # plays every item in a real Chrome, by touch and by mouse
```

`src/` holds the original six files plus the toolbar. `scripts/build.mjs` cuts each item out with only the code and CSS it uses. To host your own copy, build with `npm run build -- --base https://example.com/motion/dist/`.

## License

[MIT](LICENSE)
