#!/usr/bin/env node
// 用法：node scripts/build.mjs [--sample 12] [--base https://…/dist/]
// --sample N 只出 scripts/sample.json 里的前 N 个；不带就把 300 个全出。
// --base 决定 catalog 和 llms.txt 里直链的开头，不给就用 package.json 里的正式地址。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import * as csstree from 'css-tree';
import MagicString from 'magic-string';
import { loadFile, closure } from './lib/extract.mjs';
import VALUES from './values.mjs';
import { parseJs, walk, freeRefs, texts } from './lib/ast.mjs';

const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(HOME, ...p);
const read = (...p) => fs.readFileSync(at(...p), 'utf8');
const arg = (name) => { const i = process.argv.indexOf('--' + name); return i < 0 ? null : process.argv[i + 1]; };
const { version, homepage, repository } = JSON.parse(read('package.json'));
const REPO = repository.url.replace(/^git\+|\.git$/g, '');
const BASE = (arg('base') || homepage + 'dist/').replace(/\/?$/, '/');
const pinned = /@v?\d/.test(BASE); // 直链里已经带了标签（jsDelivr 那种）就不再加 ?v=
const link = (p) => BASE + p + (pinned ? '' : `?v=${version}`);

const FILES = ['wild-astra', 'wild-astra-more', 'wild-claude', 'wild-claude-more', 'wild-gemini', 'wild-gemini-more'];
const RUNTIME = read('scripts/lib/runtime.js').replace(/^\/\/.*\n/gm, '');
// 不报值的动效不用带上报值那几行
const runtime = (reports) => (reports ? RUNTIME.replace(/ *\/\/@change[{}]\n/g, '').replace(/ \/\/@change$/gm, '')
  : RUNTIME.replace(/ *\/\/@change\{[^]*?@change\}\n/, '').replace(/.*\/\/@change\n/g, '').replace(', onChange)', ')')).trim();
const BASE_CSS = read('scripts/lib/base.css').trim();
const ENV = ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'ResizeObserver', 'MutationObserver', 'addEventListener'];
// 允许直接用的浏览器全局。冒出名单外的名字就停下来看，免得漏抽了东西还不知道
const GLOBALS = new Set(['window', 'Boolean', 'BigInt', 'RegExp', 'Error', 'console', 'Reflect', 'CSS', 'Event', 'CustomEvent', 'PointerEvent', 'document', 'Math', 'JSON', 'Object', 'Array', 'Number', 'String', 'Set', 'Map', 'WeakMap', 'Promise', 'Date', 'Infinity', 'NaN', 'undefined', 'isNaN', 'parseInt', 'parseFloat', 'performance', 'getComputedStyle', 'DOMPoint', 'Path2D', 'Float32Array', 'Uint8Array', 'Uint8ClampedArray', 'Uint16Array', 'Uint32Array', 'Int32Array', 'Float64Array', 'Intl', 'Symbol', 'matchMedia', 'navigator', 'localStorage', 'innerWidth', 'innerHeight', 'scrollY', 'scrollTo', 'scrollBy', '$mw', 'Image', 'OffscreenCanvas', 'structuredClone', 'arguments', ...ENV]);

/* ---------- 样式：只留这个动效用得到的 ---------- */
function pickCss(css, words, rank) {
  const n = String(rank).padStart(2, '0'), own = new RegExp(`^w[acg]${n}(-|$)`);
  const used = (cls) => words.has(cls) || own.test(cls);
  const ast = csstree.parse(css), frames = new Set();
  csstree.walk(ast, {
    visit: 'Rule',
    enter(rule, item, list) {
      if (this.atrule && /keyframes$/.test(this.atrule.name)) return;
      rule.prelude.children.forEach((sel, i, sels) => {
        const cls = []; csstree.walk(sel, (x) => { if (x.type === 'ClassSelector') cls.push(x.name); });
        if (!cls.length) throw new Error('有条样式没带类名，会漏到宿主页面：' + csstree.generate(sel));
        if (!cls.every(used)) sels.remove(i);
      });
      if (rule.prelude.children.isEmpty) list.remove(item);
      else csstree.walk(rule.block, (x) => { if (x.type === 'Identifier') frames.add(x.name); });
    }
  });
  csstree.walk(ast, { visit: 'Atrule', enter(node, item, list) {
    if (/keyframes$/.test(node.name)) { const k = csstree.generate(node.prelude); if (!frames.has(k) && !words.has(k)) list.remove(item); }
    else if (node.block?.children.isEmpty) list.remove(item);
  } });
  return csstree.generate(ast).replace(/}(?=[.@])/g, '}\n');
}

/* ---------- 把私有依赖换成运行时给的 ---------- */
function rewire(code) {
  const ast = parseJs(code, 'module'), ms = new MagicString(code);
  const isWin = (n, p) => n.type === 'MemberExpression' && n.object.type === 'Identifier' && n.object.name === 'window' && n.property.name === p;
  walk(ast, (n) => {
    if (n.type === 'MemberExpression' && n.property.name === 'play' && isWin(n.object, 'WILD_HAPTIC')) { ms.overwrite(n.start, n.end, '$mw.play'); return false; }
    if (n.type === 'MemberExpression' && n.property.name === 'change' && isWin(n.object, 'WILD_HAPTIC')) { ms.overwrite(n.start, n.end, '$mw.change'); return false; }
    // 颜色从自己这层读，宿主在哪一级设的 --mw-* 都拿得到
    if (n.type === 'CallExpression' && n.callee.name === 'getComputedStyle' && n.arguments[0].type === 'MemberExpression' && n.arguments[0].property.name === 'documentElement') { ms.overwrite(n.arguments[0].start, n.arguments[0].end, '$mw.root'); return false; }
    for (const e of ENV) if (isWin(n, e)) { ms.overwrite(n.start, n.end, e); return false; }
  });
  return ms.toString();
}

// 剪掉用不到的分支后会留下成片空行，收一收；模板字符串里的换行是内容，不碰
function tidy(code) {
  const PRE = 'async()=>{', at = (n) => [n.start - PRE.length, n.end - PRE.length], parse = (c) => parseJs(`${PRE}${c}\n}`);
  const semi = new MagicString(code); // 块里独立的分号删了不影响语义
  walk(parse(code), (n) => { if (n.body?.forEach) n.body.forEach((x) => { if (x.type === 'EmptyStatement') semi.remove(...at(x)); }); });
  code = semi.toString();
  const ms = new MagicString(code), keep = [];
  walk(parse(code), (n) => { if (n.type === 'TemplateLiteral') keep.push(at(n)); });
  for (const m of code.matchAll(/\n[ \t]*(?=\n)/g)) if (!keep.some(([a, b]) => m.index >= a && m.index < b)) ms.remove(m.index, m.index + m[0].length);
  return ms.toString();
}

const esc = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
const indent = (s, by = '  ') => s.split('\n').map((l) => (l ? by + l : l)).join('\n');
const isState = (d) => d.node?.type === 'VariableDeclarator' && /^let /.test(d.text) && d.node.init?.type === 'Literal';

function assemble({ id, title, css, list, call, opts, value }) {
  const state = list.filter(isState), rest = list.filter((d) => !isState(d));
  const inner = tidy(rewire([...rest.map((d) => d.text), call].join('\n')).replaceAll('$mw.change?.(', '$mw.change('));
  // 类型表和源码必须对得上：写了类型就得真报值，真报值就得写类型
  if (!!value !== inner.includes('$mw.change(')) throw new Error(`${id}：values.mjs ${value ? '写了类型，源码却没报值' : '没写类型，源码却在报值'}`);
  const refs = freeRefs(parseJs(`async()=>{${inner}}`).body[0]);
  const env = ENV.filter((e) => refs.has(e));
  const bad = [...refs].filter((r) => !GLOBALS.has(r) && !(opts && (r === 'options' || r === 'el')) && !state.some((s) => s.bound.includes(r)));
  if (bad.length) throw new Error(`${id} 用到了名单外的名字：${bad}`);
  const code = `/*! motion-wild v${version} · ${id} · ${title} · MIT */
const ID = '${id}@${version}';
const CSS = \`${esc(BASE_CSS + '\n' + css)}\`;
${state.map((d) => d.text + '\n').join('')}
/** Mounts into \`el\` and returns a cleanup function. \`onFeedback(kind)\` fires on every tactile beat; nothing plays unless you pass it.${value ? ` \`onChange(value)\` fires when the state changes. value: \`${value[0]}\`. ${value[1]}.` : ''} */
export function mount(el, { onFeedback${value ? ', onChange' : ''}${opts ? ', ...options' : ''} } = {}) {
  const $mw = $scope(el, onFeedback${value ? ', onChange' : ''});
${env.length ? `  const { ${env.join(', ')} } = $mw;\n` : ''}${indent(inner)}
}
export default mount;

${runtime(value)}
`;
  const ast = parseJs(code, 'module');
  walk(ast, (n) => { // 私有全局一个都不许剩
    if (n.type === 'Identifier' && /^(WILD_|MOTION_CHROME)/.test(n.name)) throw new Error(`${id} 还留着 ${n.name}`);
  });
  return code;
}

/* ---------- 顶栏 ---------- */
function buildChrome() {
  const file = loadChrome();
  const css = csstree.generate(csstree.parse(read('src/motion-chrome.css'))).replace(/}(?=[.@])/g, '}\n');
  return assemble({ id: 'motion-chrome', title: 'Eclipse toolbar', css, list: file, opts: true, call: `// 宿主容器也不能成为吸顶的边界，卸载时原样还回去
const was = el.style.display;
el.style.display = 'contents';
const cleanup = () => { $mw.destroy(); el.style.display = was; };
return Object.assign(cleanup, mountChrome($mw.root, options));` });
}
function loadChrome() {
  const code = read('src/motion-chrome.js'), body = parseJs(code).body[0].expression.callee.body.body, src = (n) => code.slice(n.start, n.end);
  return body.flatMap((s) => {
    if (s.type === 'VariableDeclaration') return s.declarations.map((d) => ({ node: d, bound: [d.id.name], text: `${s.kind} ${src(d)};` }));
    return s.type === 'FunctionDeclaration' ? [{ node: s, bound: [s.id.name], text: src(s) }] : [];
  });
}

/* ---------- 手势：从代码里看它听什么 ---------- */
function gestures(item, body, note) {
  if (item.mode) return { fire: ['tap'], switch: ['tap'], hold: ['hold'], spring: ['drag'], turn: ['drag'] }[item.mode] || ['drag'];
  if (item.rank <= 34) { const g = []; if (/[拖拉扯拨扫撕搓擦划推甩拽刷]|滑动|移动|绕/.test(note)) g.push('drag'); if (/按住|长按|按得/.test(note)) g.push('hold'); if (/点一下|点任意/.test(note) || !g.length) g.push('tap'); return g; }
  const t = new Set(), ast = parseJs(`(${body})`);
  walk(ast, (n) => {
    const name = n.type === 'CallExpression' ? n.callee.name ?? n.callee.property?.name : n.type === 'MemberExpression' ? n.property.name : null;
    if (n.type === 'Literal' && n.value === 'pointermove' || name === 'drag' || name === 'onpointermove') t.add('drag');
    if (n.type === 'Literal' && n.value === 'click' || name === 'tap' || name === 'onclick') t.add('tap');
    if (/按住|长按/.test(note)) t.add('hold');
  });
  return t.size ? [...t] : ['tap'];
}

/* ---------- 开工 ---------- */
const wild = {}; vm.runInNewContext(FILES.length && ['i18n-ac', 'i18n-c2', 'i18n-g', 'uses-map'].map((f) => read('src', f + '.js')).join('\n'), { window: wild, WILD_I18N: undefined });
const CAT = { 物理玩具: 'physics', 机械拟物: 'mechanical', 趣味戏法: 'trick', 光影空间: 'light', 解压感官: 'sensory', 文字实验: 'type', 反馈: 'feedback', 质感: 'material' };
const samples = JSON.parse(read('scripts/sample.json')), only = arg('sample') ? samples.slice(0, +arg('sample')) : null;

const all = FILES.flatMap((f) => {
  const file = loadFile(at('src', f + '.js'));
  return file.found.map((item) => ({ file, item, meta: file.meta.find((m) => m.rank === item.rank) }));
});
if (all.length !== 300 || all.some((x) => !x.meta)) throw new Error(`应该认出 300 个，实际 ${all.length}`);

const todo = only ? only.map((id) => all.find((x) => x.meta.id === id) || (() => { throw new Error('没有这个 id：' + id); })()) : all.sort((a, b) => a.meta.rank - b.meta.rank);
fs.rmSync(at('dist'), { recursive: true, force: true });
fs.mkdirSync(at('dist/items'), { recursive: true }); fs.mkdirSync(at('dist/r'), { recursive: true });

const pascal = (id) => id.replace(/(^|-)(\w)/g, (_, a, b) => b.toUpperCase());
const catalog = [];
const put = (entry, code) => {
  fs.writeFileSync(at('dist/items', entry.id + '.js'), code);
  Object.assign(entry, { bytes: Buffer.byteLength(code), gzip: gzipSync(code).length, file: `items/${entry.id}.js`, url: link(`items/${entry.id}.js`), registry: link(`r/${entry.id}.json`) });
  catalog.push(entry);
  if (entry.id !== 'motion-chrome') fs.writeFileSync(at('dist/r', entry.id + '.json'), JSON.stringify(registry(entry, code), null, 2) + '\n');
  else delete entry.registry;
};
function registry(entry, code) {
  const Name = pascal(entry.id), v = entry.onChange;
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json', name: entry.id, type: 'registry:component', title: entry.name.en, description: entry.use.en,
    files: [
      { path: `lib/motion-wild/${entry.id}.js`, type: 'registry:lib', target: `lib/motion-wild/${entry.id}.js`, content: code },
      { path: `lib/motion-wild/${entry.id}.d.ts`, type: 'registry:lib', target: `lib/motion-wild/${entry.id}.d.ts`, content: `export interface MountOptions {
  onFeedback?: (kind: string) => void
${v ? `  /** ${v.value}. */\n  onChange?: (value: ${v.type}) => void\n` : ''}}
export declare function mount(el: HTMLElement, options?: MountOptions): () => void
export default mount
` },
      { path: `components/motion-wild/${entry.id}.tsx`, type: 'registry:component', target: `components/motion-wild/${entry.id}.tsx`, content: `"use client"

import * as React from "react"
import { mount, type MountOptions } from "@/lib/motion-wild/${entry.id}"

type Props = ${v ? 'Omit<React.ComponentProps<"div">, "onChange">' : 'React.ComponentProps<"div">'} & MountOptions

export function ${Name}({ onFeedback, ${v ? 'onChange, ' : ''}style, ...props }: Props) {
  const ref = React.useRef<HTMLDivElement>(null)
  const latest = React.useRef<MountOptions>({})
  React.useEffect(() => { latest.current = { onFeedback${v ? ', onChange' : ''} } })
  React.useEffect(() => mount(ref.current!, {
    onFeedback: (kind) => latest.current.onFeedback?.(kind),
${v ? '    onChange: (value) => latest.current.onChange?.(value),\n' : ''}  }), [])
  return <div ref={ref} style={{ height: 160, ...style }} {...props} />
}
` }
    ]
  };
}

for (const { file, item, meta } of todo) {
  const { entry, list, copy } = closure(file, item), en = wild.WILD_I18N[meta.id]?.en ?? {}, ja = wild.WILD_I18N[meta.id]?.ja ?? {};
  // 这两个名字只喂给读屏标签，直接换成英文
  for (const d of list) if (d.own && (d.bound[0] === 'name' || d.bound[0] === 'note')) d.text = `const ${d.bound[0]} = ${JSON.stringify(d.bound[0] === 'name' ? en.name : en.note)};`;
  const words = new Set(texts(parseJs(`async()=>{${list.map((d) => d.text).join('\n')}\n;(${entry})}`)).flatMap((t) => t.match(/[A-Za-z_][\w-]*/g) || []));
  const css = pickCss(file.css, words, meta.rank);
  const value = VALUES[meta.rank];
  const code = assemble({ id: meta.id, title: en.name, css, list, value, call: `(${entry})($mw.root);\n${value ? '$mw.ready();\n' : ''}return $mw.destroy;` });
  const zhUse = meta.use || wild.WILD_USES[meta.rank];
  put({
    id: meta.id, rank: meta.rank, kind: copy.length ? 'demo' : 'component', category: CAT[meta.cat] || meta.cat, author: meta.maker,
    name: { en: en.name, zh: meta.name, ja: ja.name }, use: { en: en.use, zh: zhUse, ja: ja.use }, how: { en: en.note, zh: meta.note, ja: ja.note },
    gestures: gestures(item, entry, meta.note), onChange: value ? { type: value[0], value: value[1] } : false, ...(copy.length ? { hardcodedText: copy } : {})
  }, code);
}
put({
  id: 'motion-chrome', rank: 0, kind: 'component', category: 'toolbar', author: 'Claude',
  name: { en: 'Eclipse Toolbar', zh: '日食顶栏', ja: '日食ツールバー' },
  use: { en: 'Sticky page header with day/night, language, sound, layout, search and category controls', zh: '页面顶栏：切昼夜、换语言、开关声音、换列数、搜索和分类', ja: '昼夜・言語・音・列数・検索・分類をまとめた固定ヘッダー' },
  how: { en: 'Drag the moon over the sun to switch themes.', zh: '把月亮拖到太阳上，天就黑了。', ja: '月を太陽に重ねると夜になります。' }, gestures: ['tap', 'drag'], onChange: false
}, buildChrome());
fs.copyFileSync(at('src/feedback.js'), at('dist/feedback.js'));

const vars = Object.fromEntries([...BASE_CSS.matchAll(/var\((--mw-[\w-]+),((?:[^()]|\([^()]*\))+)\)/g)].map((m) => [m[1], m[2]]));
fs.writeFileSync(at('dist/catalog.json'), JSON.stringify({ name: 'motion-wild', version, license: 'MIT', homepage, repository: REPO, total: 300, released: todo.length, signature: 'mount(el, { onFeedback, onChange }?) => cleanup', reportsValue: catalog.filter((c) => c.onChange).length, feedbackKinds: ['tick', 'tap', 'thud', 'confirm', 'reject', 'spring', 'pluck', 'zip', 'bubble', 'shatter', 'heartbeat'], cssVariables: vars, items: catalog }, null, 2) + '\n');
fs.writeFileSync(at('dist/llms.txt'), `# motion-wild v${version}

> Tactile micro-interactions. Each item is one self-contained ES module: no dependencies, no build step, MIT.

Every module exports \`mount(el, { onFeedback, onChange } = {})\` and returns a cleanup function. Call the cleanup when the view unmounts.
Give \`el\` a size (160px tall is a good start). Copy the file into the project instead of hot-linking it.
Colors come from \`--mw-*\` custom properties: ${Object.keys(vars).filter((v) => !/font|height/.test(v)).join(', ')}. Defaults are a dark palette, so on a light page map them to the page's own tokens.
Items never make sound or vibrate. \`onFeedback(kind)\` tells you when they would; \`feedback.js\` is an optional engine for it, off by default.
\`component\` items have no baked-in copy. \`demo\` items contain Chinese text (listed under \`hardcodedText\` in catalog.json) that you should replace.
Items marked \`onChange\` below call \`onChange(value)\` whenever their state changes; the type is next to the mark, and catalog.json says what the value means. It does not fire on mount. The rest are gestures with no state to report: use \`onFeedback\` or your own click handler.
Values go out, not in: to start from a saved state or drive an item from outside, edit your copy.

## Items

${catalog.map((c) => `- [${c.name.en}](${c.url}): ${c.kind}; ${c.gestures.join('/')}; ${c.onChange ? `onChange \`${c.onChange.type}\`; ` : ''}${(c.gzip / 1024).toFixed(1)} KB gzip. ${c.use.en}. ${c.how.en}`).join('\n')}

## More

- Demo: ${homepage}
- Source: ${REPO}
- [catalog.json](${link('catalog.json')}): everything above as data, in English, Chinese and Japanese
- shadcn: \`npx shadcn@latest add ${BASE}r/<id>.json\`
`);
console.log(`v${version}：${todo.length} 个动效 + 顶栏，其中 ${catalog.filter((c) => c.onChange).length} 个会报值`);
if (only) for (const c of catalog) console.log(`${c.id.padEnd(22)} ${c.kind.padEnd(10)} ${String(c.bytes).padStart(6)} B  gzip ${String(c.gzip).padStart(5)}  ${c.gestures}`);
else { const z = catalog.map((c) => c.gzip).sort((a, b) => a - b); console.log('gzip 中位', z[z.length >> 1], '最大', z.at(-1), 'component', catalog.filter((c) => c.kind === 'component').length); }
