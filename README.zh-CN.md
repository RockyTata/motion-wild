<h1 align="center">motion-wild</h1>

<p align="center"><a href="README.md">English</a> &nbsp;|&nbsp; <b>简体中文</b> &nbsp;|&nbsp; <a href="README.ja.md">日本語</a></p>

<p align="center"><b>300 个能抓、能拉、能拧、能摇的微交互。</b></p>

<p align="center">每个都是一个独立的 ES 模块，零依赖，手感按物理来。给人用，也给 AI Agent 用：<br>点开就能玩，喜欢就一键复制给 AI，或者用一行 shadcn 命令装进项目。</p>

<p align="center">
  <img alt="300 个交互" src="https://img.shields.io/badge/300%20%E4%B8%AA%E4%BA%A4%E4%BA%92-F5B583">
  <img alt="零依赖" src="https://img.shields.io/badge/%E9%9B%B6%E4%BE%9D%E8%B5%96-F5B583">
  <img alt="184 个带状态" src="https://img.shields.io/badge/184%20%E4%B8%AA%E5%B8%A6%E7%8A%B6%E6%80%81-F5B583">
  <img alt="Agent 可用" src="https://img.shields.io/badge/Agent%20%E5%8F%AF%E7%94%A8-F5B583">
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License%20MIT-91D5A2"></a>
</p>

<p align="center"><a href="https://rocky233.vip/motion/"><img alt="▶ 在线试玩" src="https://img.shields.io/badge/%E2%96%B6%20%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-C65D21?style=for-the-badge" height="36"></a></p>

<p align="center">🌐 在线展示站和这份文档都支持<b>中文、English、日本語</b>三语，随时切换。</p>

<p align="center"><a href="https://rocky233.vip/motion/"><img src="assets/hero-eclipse.gif" width="820" alt="展示站录屏：依次切换日文、中文和英文，再把月亮拖到太阳上，黑夜变成白天"></a><br><sub>真站录屏。把月亮拖到太阳上，就能切换昼夜。</sub></p>

<p align="center"><a href="#动图画廊">动图画廊</a> · <a href="#30-秒上手">30 秒上手</a> · <a href="#分类">分类</a> · <a href="#api">API</a> · <a href="#用之前先知道">用之前先知道</a></p>

## 动图画廊

点图去展示站上手玩，点名字看源码。

<table>
  <tr>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-pull-lamp.gif" width="100%" alt="拉绳台灯开关"></a><br><a href="dist/items/pull-lamp.js"><b>拉绳台灯开关</b></a><br>拉一下绳子，灯就亮。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-guitar-string.gif" width="100%" alt="拨弦琴弦"></a><br><a href="dist/items/guitar-string.js"><b>拨弦琴弦</b></a><br>扫过六根弦，或者拉紧一根再松手。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-iron-field.gif" width="100%" alt="磁力铁屑阵"></a><br><a href="dist/items/iron-field.js"><b>磁力铁屑阵</b></a><br>拖动磁极，铁屑跟着转向。</td>
  </tr>
  <tr>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-snow-globe.gif" width="100%" alt="雪球摇晃飘雪"></a><br><a href="dist/items/snow-globe.js"><b>雪球摇晃飘雪</b></a><br>摇一摇，看雪慢慢落下来。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-runaway-button.gif" width="100%" alt="逃跑拒绝按钮"></a><br><a href="dist/items/runaway-button.js"><b>逃跑拒绝按钮</b></a><br>「不去」这个按钮，你按不到。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-solar-eclipse.gif" width="100%" alt="指尖拖动日全食"></a><br><a href="dist/items/solar-eclipse-drag.js"><b>指尖拖动日全食</b></a><br>把月亮推过去，推到全食。</td>
  </tr>
</table>

## 深色和浅色

展示站默认跟随系统，拖过月亮之后就按你选的来。模块默认深色，颜色可以换成你自己的。

<table>
  <tr>
    <td width="50%" align="center"><img src="assets/site-dark.png" width="100%" alt="深色"><br>深色</td>
    <td width="50%" align="center"><img src="assets/site-light.png" width="100%" alt="浅色"><br>浅色</td>
  </tr>
</table>

## 30 秒上手

### 1. 网页上一键复制给 AI

打开[展示站](https://rocky233.vip/motion/)，挑一个喜欢的，点「**复制给 AI**」，粘贴给 Claude Code、Cursor、Codex 或别的 Agent。文件地址、挂载代码和注意事项都写在里面了。

### 2. 让 Agent 自己挑

把这句话丢给它：

```text
读一下 https://rocky233.vip/motion/dist/llms.txt ，挑一个适合我这个页面的。
```

也可以装上 Skill，以后它自己会查：

```sh
git clone https://github.com/RockyTata/motion-wild
mkdir -p ~/.claude/skills
cp -r motion-wild/skills/motion-wild ~/.claude/skills/
```

上面是 Claude Code 的路径。别的 Agent 把同一个文件夹放到它读 Skill 的位置就行。

### 3. 用 shadcn 装进项目

```sh
npx shadcn@latest add https://rocky233.vip/motion/dist/r/pull-lamp.json
```

会装进来模块本体、类型声明和一个 React 小封装：

```tsx
import { PullLamp } from "@/components/motion-wild/pull-lamp"

<PullLamp onChange={(lit) => setDark(!lit)} />
```

没用 React 的话，从 [`dist/items/`](dist/items) 复制文件，自己调 `mount`，看 [API](#api)。

## 有什么

- **一个交互一个文件。** gzip 后约 4 KB，最大 15 KB，不用构建。
- **状态拿得到。** 其中 184 个会通过 `onChange` 报值，有开关、滑杆、转盘、步进器和选择器。
- **触屏和鼠标都能用。** `npm run verify` 会在真 Chrome 里把每个都用两种方式玩一遍。
- **走得干净。** `cleanup()` 会清掉它加过的节点、样式、定时器和监听。
- **默认安静。** 你不打开，就不会出声，也不会震动。

### 分类

| 分类 | 数量 | 比如 |
| --- | ---: | --- |
| 光影 | 64 | 拉绳台灯开关、万花筒对称转、手电筒探照灯 |
| 机械 | 64 | 保险箱转盘锁、胶片过片扳手、机械密码滚轮 |
| 解压 | 47 | 划火柴燃火星、胶带撕拉卷起、气球按爆解压 |
| 物理 | 46 | 牛顿摆撞击、多米诺推倒、重力弹珠碰壁 |
| 戏法 | 42 | 折纸千纸鹤展、拉链拉开秘境、弹弓发射消息 |
| 文字 | 31 | 文字多米诺倒、吹散蒲公英字、打字机咔嗒回车 |
| 反馈 | 5 | 极简沙漏进度、快充闪电飙升、蓝牙配对波纹 |
| 质感 | 1 | 金属铭牌刻印 |

完整清单在 [`catalog.json`](dist/catalog.json)，体积、手势和报值类型都有。展示站顶上的日食顶栏也是一个模块：[`motion-chrome.js`](dist/items/motion-chrome.js)。

## API

```js
import { mount } from './pull-lamp.js'

const cleanup = mount(document.querySelector('#lamp'), {
  onChange: (lit) => { document.documentElement.dataset.theme = lit ? 'light' : 'dark' },
  onFeedback: (kind) => console.log(kind),
})

cleanup()   // 页面离开时调用
```

容器要有尺寸，高度可以从 160px 开始试。

| 选项 | 什么时候触发 |
| --- | --- |
| `onChange(value)` | 状态变了。挂载时不会触发。值的类型和含义写在 catalog 里，没有状态的交互标着 `"onChange": false`。 |
| `onFeedback(kind)` | 该有手感的那一下，比如 `tick`、`tap`、`thud`、`confirm`。每个交互都有。 |

想要声音或震动，可以用附带的合成器，让用户自己打开：

```js
import { createFeedback } from './feedback.js'

const fb = createFeedback()   // 声音和震动默认都是关的
mount(el, { onFeedback: fb.play })
soundButton.onclick = () => fb.setSoundOn(!fb.isSoundOn())
```

### 配色

在任意父元素上设这些变量。默认是深色，浅色页面需要自己设一遍。

`--mw-bg` `--mw-card` `--mw-card-2` `--mw-fg` `--mw-dim` `--mw-acc` `--mw-acc-bg` `--mw-line` `--mw-ok` `--mw-red`

## 用之前先知道

- catalog 里标着 `demo` 的，画面里写死了中文。`hardcodedText` 列出了是哪些字，方便你替换。
- 值只往外报，不能传进去。想从保存过的状态开始，改你复制的那份文件。
- 大多数只支持指针操作。重要的功能请另外留一条键盘能走的路。
- 页面上的全局样式（比如 `button { … }`）会影响到里面。介意的话，挂到 shadow root 里。
- 请把文件复制进项目，别直接外链。

## 开发

```sh
npm install
npm run build     # src/ -> dist/
npm run verify    # 在真 Chrome 里用触屏和鼠标把每个都玩一遍
```

`src/` 里是最初的六个源文件和顶栏，`scripts/build.mjs` 把每个交互单独切出来，只带它用到的代码和样式。想自己托管，用 `npm run build -- --base https://example.com/motion/dist/` 构建。

## 许可证

[MIT](LICENSE)
