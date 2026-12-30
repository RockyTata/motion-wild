// 从六个源文件里把单个动效拆出来。六个文件有五种注册写法，这里各写一个识别器，全部走语法树。
import fs from 'node:fs';
import vm from 'node:vm';
import MagicString from 'magic-string';
import { parseJs, freeRefs, names, walk, kids, isFn, texts } from './ast.mjs';

const lit = (v) => JSON.stringify(v);
const isPush = (n, obj) => n?.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.property.name === 'push' && obj(n.callee.object);
const isDemos = (n) => n.type === 'MemberExpression' && n.property.name === 'WILD_DEMOS';
const isId = (name) => (n) => n.type === 'Identifier' && n.name === name;
const prop = (o, k) => o.properties.find((p) => (p.key.name ?? p.key.value) === k)?.value;

export function loadFile(path) {
  const code = fs.readFileSync(path, 'utf8');
  const ast = parseJs(code);
  const iife = ast.body.find((s) => s.type === 'ExpressionStatement' && s.expression.type === 'CallExpression' && isFn(s.expression.callee));
  const body = iife.expression.callee.body.body;
  const src = (n) => code.slice(n.start, n.end);

  // 顶层声明逐个登记，之后按「用到谁拿谁」挑
  const decls = [], found = [];
  const add = (node, bound, text) => decls.push({ node, bound, text, refs: freeRefs(node), at: node.start });
  const fnSrc = (node, method) => (method ? 'function ' + src(node) : src(node));
  const mountOf = (obj) => { const p = obj.properties.find((x) => x.key.name === 'mount'); return fnSrc(p.value, p.method); };

  for (const s of body) {
    if (s.type === 'VariableDeclaration') {
      for (const d of s.declarations) {
        add(d, names(d.id), `${s.kind} ${src(d)};`);
        // Gemini 第二批：const items = [[rank, id, …, mount], …]
        if (d.id.name === 'items' && d.init.type === 'ArrayExpression') d.init.elements.forEach((e) => found.push({ rank: e.elements[0].value, entry: src(e.elements[7]) }));
        if (d.id.name === 'toys') found.toys = d.init.elements;
      }
    } else if (/^(Function|Class)Declaration$/.test(s.type)) add(s, [s.id.name], src(s));
    else if (s.type === 'ExpressionStatement') {
      const e = s.expression;
      if (isPush(e, isDemos)) e.arguments.forEach((o) => found.push({ rank: prop(o, 'rank').value, entry: mountOf(o) })); // Gemini 第一批
      else if (isPush(e, isId('D'))) e.arguments.forEach((o) => found.push({ rank: prop(o, 'rank').value, entry: mountOf(o) })); // Claude 第一批
      else if (e.type === 'CallExpression' && isId('D')(e.callee)) found.push({ rank: e.arguments[0].value, entry: src(e.arguments[7]) }); // Claude 第二批
      else if (e.type === 'CallExpression' && isId('demo')(e.callee)) found.push({ rank: e.arguments[0].value, call: e }); // Astra 第二批
      else if (e.type === 'CallExpression' && isId('toys')(e.callee.object ?? {})) found.each = e.arguments[0]; // Astra 第一批
      else if (e.type === 'NewExpression') add(s, [], src(s)); // 有副作用的顶层语句，例如监听主题变化
    }
  }

  // Astra 第二批：demo(rank, slug, …, options) 摊平成常量 + 函数体
  const factory = body.find((s) => s.type === 'FunctionDeclaration' && s.id.name === 'demo');
  if (factory) {
    const mount = mountOf(findPush(factory).arguments[0]);
    for (const f of found) if (f.call) {
      f.consts = {};
      factory.params.forEach((p, i) => { const a = f.call.arguments[i]; f.consts[names(p)[0]] = a ? src(a) : src(p.right); });
      f.entry = mount; f.fold = { mode: f.call.arguments[7].value, rank: f.rank }; f.mode = f.fold.mode; f.ownText = f.call.arguments[9];
    }
  }
  // Astra 第一批：一张表 + 一个大 switch，按序号把别人的分支剪掉
  if (found.toys) {
    const mount = mountOf(findPush(found.each).arguments[0]);
    found.toys.forEach((t, i) => found.push({ rank: i + 1, entry: mount, fold: { n: i + 1 }, consts: { i: String(i), name: src(t.elements[1]) } }));
  }

  // 样式是运行时拼出来的，直接跑一遍文件拿成品，比猜表达式可靠
  const box = [], el = () => ({ style: {}, set textContent(v) { box.push(v); } });
  const g = { WILD_DEMOS: [], document: { createElement: el, head: { append() {}, appendChild() {} }, documentElement: {} }, MutationObserver: class { observe() {} }, matchMedia: () => ({}) };
  g.window = g;
  vm.runInNewContext(code, g);
  return { decls, found, css: box.join('\n'), meta: g.WILD_DEMOS };
}
function findPush(node) { let hit; walk(node, (n) => { if (!hit && isPush(n, isDemos)) hit = n; }); return hit; }

// 已知某个变量恒等于某值时，把 switch 的其他分支和永远走不到的 if / 三元剪掉。一轮剪最外层，剪到不再变化
export function specialize(entry, fold) {
  for (let round = 0; round < 40; round++) {
    const head = '(', ast = parseJs(head + entry + ')'), ms = new MagicString(head + entry + ')');
    const text = (n) => ms.original.slice(n.start, n.end);
    const fn = ast.body[0].expression;
    let n = 0;
    const val = (e) => { // 只算「变量 === 数字」这类
      if (e.type === 'Identifier' && e.name in fold) return { v: fold[e.name] };
      if (e.type === 'Literal') return { v: e.value };
      if (e.type === 'BinaryExpression' && ['===', '!==', '<', '>', '<=', '>='].includes(e.operator)) {
        const a = val(e.left), b = val(e.right); if (!a || !b) return null;
        return { v: { '===': a.v === b.v, '!==': a.v !== b.v, '<': a.v < b.v, '>': a.v > b.v, '<=': a.v <= b.v, '>=': a.v >= b.v }[e.operator] };
      }
      if (e.type === 'LogicalExpression' && e.operator !== '??') {
        const a = val(e.left); if (!a) return null;
        return (e.operator === '&&') === !!a.v ? val(e.right) : a;
      }
      return null;
    };
    const visit = (node, top) => {
      if (isFn(node) && !top && node.params.some((p) => names(p).some((x) => x in fold))) return; // 里层同名参数，不是那个变量
      if (node.type === 'IfStatement') {
        const t = val(node.test);
        if (t) { ms.overwrite(node.start, node.end, t.v ? text(node.consequent) : node.alternate ? text(node.alternate) : ';'); n++; return; }
      }
      if (node.type === 'ConditionalExpression') {
        const t = val(node.test);
        if (t) { ms.overwrite(node.start, node.end, `(${text(t.v ? node.consequent : node.alternate)})`); n++; return; }
      }
      if (node.type === 'LogicalExpression' && node.operator !== '??') {
        const a = val(node.left);
        if (a) { ms.overwrite(node.start, node.end, (node.operator === '&&') === !!a.v ? `(${text(node.right)})` : String(a.v)); n++; return; }
      }
      if (node.type === 'SwitchStatement') {
        const d = val(node.discriminant);
        if (d) {
          let at = node.cases.findIndex((c) => c.test && val(c.test)?.v === d.v);
          if (at < 0) at = node.cases.findIndex((c) => !c.test);
          const ends = (list) => { const l = list.at(-1); return l && (/^(Break|Return)Statement$/.test(l.type) || (l.type === 'BlockStatement' && ends(l.body))); };
          const keep = new Set(); // 没写 break 的会接着往下掉，跟着留下
          for (let i = at; i >= 0 && i < node.cases.length; i++) { keep.add(i); if (ends(node.cases[i].consequent)) break; }
          if (!keep.size) { ms.overwrite(node.start, node.end, ';'); n++; return; }
          // 只剩一个分支、且只有末尾一个 break：连 switch 的壳一起去掉
          const only = keep.size === 1 && node.cases[at].consequent, tail = only && only.at(-1);
          let breaks = 0; if (only) only.forEach((c) => walk(c, (x) => { if (x.type === 'BreakStatement') breaks++; }));
          if (tail?.type === 'BreakStatement' && breaks === 1 && only.length > 1) { ms.overwrite(node.start, node.end, `{ ${ms.original.slice(only[0].start, only.at(-2).end)} }`); n++; return; }
          const drop = node.cases.filter((c, i) => !keep.has(i));
          if (drop.length) { drop.forEach((c) => ms.remove(c.start, c.end)); n++; return; }
        }
      }
      kids(node).forEach((k) => visit(k, false));
    };
    visit(fn, true);
    if (!n) return entry;
    entry = ms.toString().slice(1, -1);
  }
  throw new Error('剪枝没有收敛');
}

// 从入口出发，把真正用到的顶层声明一层层找齐
export function closure(file, item) {
  let entry = item.entry;
  if (item.fold) entry = specialize(entry, item.fold);
  const node = parseJs(`(${entry})`).body[0].expression;
  const own = Object.entries(item.consts || {}).map(([k, v]) => { const text = `const ${k} = ${v};`; return { bound: [k], text, refs: freeRefs(parseJs(text).body[0]), at: Infinity, own: true }; });
  const table = [...own, ...file.decls], picked = new Set(), have = new Set(), queue = [...freeRefs(node)], globals = new Set();
  const drain = () => {
    while (queue.length) {
      const name = queue.pop(); if (have.has(name)) continue; have.add(name);
      const d = table.find((x) => x.bound.includes(name));
      if (!d) { globals.add(name); continue; }
      picked.add(d); d.bound.forEach((x) => have.add(x)); d.refs.forEach((r) => queue.push(r));
    }
  };
  drain();
  // 有副作用的语句：它碰到的顶层名字全都已经被选中，才跟着带上
  const top = new Set(table.flatMap((d) => d.bound));
  for (const d of file.decls) if (!d.bound.length && [...d.refs].filter((r) => top.has(r)).every((r) => have.has(r))) { picked.add(d); d.refs.forEach((r) => queue.push(r)); }
  drain();
  const list = [...picked].sort((a, b) => a.at - b.at);
  // 写死在画面里的中文：接入时多半要换掉，列给 AI 看
  const visible = [entry, ...(item.consts ? [item.consts.render, item.consts.options].filter(Boolean) : [])];
  const copy = [...new Set(visible.flatMap((c) => texts(parseJs(`(${c})`))).flatMap((t) => t.match(/[\p{Script=Han}][\p{Script=Han}\p{P}\w ]*/gu) || []).map((t) => t.trim().replace(/[<"'`].*$/, '')))];
  return { entry, list, globals, copy };
}
export { lit };
