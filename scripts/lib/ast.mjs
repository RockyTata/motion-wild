// 语法树小工具：真作用域分析，用来回答「这段代码到底用到了外面的哪些名字」。
import { parse } from 'acorn';

export const parseJs = (code, sourceType = 'script') => parse(code, { allowReturnOutsideFunction: true, ecmaVersion: 'latest', sourceType, allowAwaitOutsideFunction: true });
export const isFn = (n) => /Function/.test(n.type);
export const kids = (n) => {
  const out = [];
  for (const k in n) {
    const v = n[k];
    if (Array.isArray(v)) v.forEach((x) => x && typeof x.type === 'string' && out.push(x));
    else if (v && typeof v.type === 'string') out.push(v);
  }
  return out;
};
export function walk(node, fn, parent = null) { if (fn(node, parent) === false) return; for (const k of kids(node)) walk(k, fn, node); }

export function names(p, out = []) { // 解构里绑定出来的名字
  if (!p) return out;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach((x) => names(x.type === 'RestElement' ? x.argument : x.value, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach((x) => names(x, out));
  else if (p.type === 'AssignmentPattern') names(p.left, out);
  else if (p.type === 'RestElement') names(p.argument, out);
  return out;
}
const lexical = (list, set) => list.forEach((s) => {
  if (s.type === 'VariableDeclaration' && s.kind !== 'var') s.declarations.forEach((d) => names(d.id).forEach((n) => set.add(n)));
  if (/^(Function|Class)Declaration$/.test(s.type)) set.add(s.id.name);
});
const vars = (node, set) => walk(node, (n) => {
  if (n !== node && isFn(n)) return false;
  if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach((d) => names(d.id).forEach((x) => set.add(x)));
});

export function freeRefs(node) {
  const free = new Set();
  const see = (name, scopes) => { if (!scopes.some((s) => s.has(name))) free.add(name); };
  const pattern = (p, sc) => { // 默认值和计算键里也会引用外面的名字
    if (!p || p.type === 'Identifier') return;
    if (p.type === 'AssignmentPattern') { pattern(p.left, sc); visit(p.right, sc); }
    else if (p.type === 'ObjectPattern') p.properties.forEach((x) => { if (x.computed) visit(x.key, sc); pattern(x.type === 'RestElement' ? x.argument : x.value, sc); });
    else if (p.type === 'ArrayPattern') p.elements.forEach((x) => pattern(x, sc));
    else if (p.type === 'RestElement') pattern(p.argument, sc);
    else visit(p, sc);
  };
  function visit(n, sc) {
    if (!n) return;
    if (isFn(n)) {
      const s = new Set(n.type === 'ArrowFunctionExpression' ? [] : ['arguments']);
      if (n.id) s.add(n.id.name);
      n.params.forEach((p) => names(p).forEach((x) => s.add(x)));
      if (n.body.type === 'BlockStatement') { vars(n.body, s); lexical(n.body.body, s); }
      const inner = [s, ...sc];
      n.params.forEach((p) => pattern(p, inner));
      if (n.body.type === 'BlockStatement') n.body.body.forEach((x) => visit(x, inner)); else visit(n.body, inner);
      return;
    }
    switch (n.type) {
      case 'Identifier': see(n.name, sc); return;
      case 'MemberExpression': visit(n.object, sc); if (n.computed) visit(n.property, sc); return;
      case 'Property': case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) visit(n.key, sc); visit(n.value, sc); return;
      case 'VariableDeclarator': pattern(n.id, sc); visit(n.init, sc); return;
      case 'LabeledStatement': visit(n.body, sc); return;
      case 'BreakStatement': case 'ContinueStatement': case 'MetaProperty': return;
      case 'CatchClause': { const s = new Set(names(n.param)); visit(n.body, [s, ...sc]); return; }
      case 'BlockStatement': { const s = new Set(); lexical(n.body, s); n.body.forEach((x) => visit(x, [s, ...sc])); return; }
      case 'SwitchStatement': { visit(n.discriminant, sc); const s = new Set(); n.cases.forEach((c) => lexical(c.consequent, s)); n.cases.forEach((c) => { visit(c.test, [s, ...sc]); c.consequent.forEach((x) => visit(x, [s, ...sc])); }); return; }
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': {
        const d = n.init || n.left, s = new Set(); if (d?.type === 'VariableDeclaration') lexical([d], s);
        kids(n).forEach((x) => visit(x, [s, ...sc])); return;
      }
      default: kids(n).forEach((x) => visit(x, sc));
    }
  }
  visit(node, []);
  return free;
}

// 代码里出现过的所有文字（字符串 + 模板字符串的固定段）
export function texts(node) {
  const out = [];
  walk(node, (n) => { if (n.type === 'Literal' && typeof n.value === 'string') out.push(n.value); if (n.type === 'TemplateElement') out.push(n.value.cooked); });
  return out;
}
