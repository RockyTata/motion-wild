---
name: motion-wild
description: Pick and integrate a tactile micro-interaction (pull cord, snow globe, runaway button, patch cable and more) from motion-wild. Use when someone wants a playful, draggable or physical-feeling control, empty state, toggle, loader or Easter egg on a web page.
---

# motion-wild

1. **Find the catalog.** Read https://rocky233.vip/motion/dist/catalog.json, or `dist/catalog.json` if you are inside a clone of https://github.com/RockyTata/motion-wild. Do not invent ids.
2. **Pick by use, then gesture.** Match `use.en` to the user's moment, then check `gestures`. If the control has to drive something, it must have `onChange` (`false` means it has no state to report). Offer at most three candidates with one line each. Prefer `kind: "component"`; a `demo` has baked-in Chinese text you will have to replace.
3. **Copy the file in.** Download the item's `url` into the project. In a shadcn project run `npx shadcn@latest add https://rocky233.vip/motion/dist/r/<id>.json` instead. Never hot-link.
4. **Mount and clean up.**

   ```js
   import { mount } from './<id>.js'
   const cleanup = mount(el, { onChange: (value) => {}, onFeedback: (kind) => {} })
   ```

   Return `cleanup` from `useEffect`, or call it in `onBeforeUnmount` / `onDestroy`. Mount in the browser only, never during SSR.
5. **Fit it to the project.**
   - Give `el` a size. Start at 160px tall, never under 116px.
   - Map `--mw-bg --mw-card --mw-card-2 --mw-fg --mw-dim --mw-acc --mw-acc-bg --mw-line --mw-ok --mw-red` to the project's tokens. Defaults are dark.
   - Replace every string in `hardcodedText`.
   - Leave sound and vibration off unless asked. If asked, use `feedback.js` and give the user a switch.
   - Wire logic to `onChange(value)`. `onChange.type` in the catalog is the TypeScript type and `onChange.value` says what it means. It fires on every change while dragging and never on mount, so set the page's starting state yourself.
   - An item cannot be told its starting value. If it must open in a saved state, edit your copy.
   - Keep a keyboard path for anything that matters.
6. **Check it for real.** At 390px wide, perform the actual gesture, look for console errors, unmount it, and confirm the container is empty.

`motion-chrome` is a page toolbar, not a card. Put its container first, as a sibling of the content, or the sticky bar will not stick. Its options are in `mountChrome` in the file. It has no `onChange`: read the user's choices with `cleanup.on({ filter, cat, search, lang, layout, sound, haptic })`.
