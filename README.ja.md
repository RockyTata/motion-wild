<h1 align="center">motion-wild</h1>

<p align="center"><a href="README.md">English</a> &nbsp;|&nbsp; <a href="README.zh-CN.md">简体中文</a> &nbsp;|&nbsp; <b>日本語</b></p>

<p align="center"><b>つかむ、引く、回す、振る。300 のマイクロインタラクション。</b></p>

<p align="center">ひとつひとつが独立した ES モジュールで、依存ゼロ。動きは物理の手ざわり。人にも AI エージェントにも使いやすく：<br>触って遊んで、気に入ったら AI にコピー。shadcn のコマンド 1 行でも追加できます。</p>

<p align="center">
  <img alt="300 Interactions" src="https://img.shields.io/badge/300%20Interactions-F5B583">
  <img alt="依存ゼロ" src="https://img.shields.io/badge/%E4%BE%9D%E5%AD%98%E3%82%BC%E3%83%AD-F5B583">
  <img alt="184 は状態つき" src="https://img.shields.io/badge/184%20%E3%81%AF%E7%8A%B6%E6%85%8B%E3%81%A4%E3%81%8D-F5B583">
  <img alt="Agent 対応" src="https://img.shields.io/badge/Agent%20%E5%AF%BE%E5%BF%9C-F5B583">
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/License%20MIT-91D5A2"></a>
</p>

<p align="center"><a href="https://rocky233.vip/motion/"><img alt="▶ デモで遊ぶ" src="https://img.shields.io/badge/%E2%96%B6%20%E3%83%87%E3%83%A2%E3%81%A7%E9%81%8A%E3%81%B6-C65D21?style=for-the-badge" height="36"></a></p>

<p align="center">🌐 デモサイトもこのドキュメントも<b>日本語・English・简体中文</b>の 3 言語対応。いつでも切り替えられます。</p>

<p align="center"><a href="https://rocky233.vip/motion/"><img src="assets/hero-eclipse.gif" width="820" alt="デモサイトの録画：日本語・中国語・英語を切り替え、月を太陽に重ねて夜を昼に変える"></a><br><sub>実際のサイトを録画したものです。月を太陽に重ねると昼と夜が入れ替わります。</sub></p>

<p align="center"><a href="#ギャラリー">ギャラリー</a> · <a href="#30-秒で始める">30 秒で始める</a> · <a href="#カテゴリ">カテゴリ</a> · <a href="#api">API</a> · <a href="#使う前に">使う前に</a></p>

## ギャラリー

画像を押すとデモサイトへ、名前を押すとソースへ移動します。

<table>
  <tr>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-pull-lamp.gif" width="100%" alt="引き紐ランプスイッチ"></a><br><a href="dist/items/pull-lamp.js"><b>引き紐ランプスイッチ</b></a><br>ひもを引くと明かりがつきます。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-guitar-string.gif" width="100%" alt="ギター弦はじき"></a><br><a href="dist/items/guitar-string.js"><b>ギター弦はじき</b></a><br>6 本をかき鳴らすか、1 本を引いて放します。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-iron-field.gif" width="100%" alt="磁力砂鉄アート"></a><br><a href="dist/items/iron-field.js"><b>磁力砂鉄アート</b></a><br>磁極を動かすと砂鉄が向きを変えます。</td>
  </tr>
  <tr>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-snow-globe.gif" width="100%" alt="スノードーム揺らし"></a><br><a href="dist/items/snow-globe.js"><b>スノードーム揺らし</b></a><br>振って、雪が落ち着くのを眺めます。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-runaway-button.gif" width="100%" alt="逃げるお断りボタン"></a><br><a href="dist/items/runaway-button.js"><b>逃げるお断りボタン</b></a><br>「行かない」（不去）のボタンは押せません。</td>
    <td width="33%" valign="top"><a href="https://rocky233.vip/motion/"><img src="assets/demo-solar-eclipse.gif" width="100%" alt="皆既日食スライダー"></a><br><a href="dist/items/solar-eclipse-drag.js"><b>皆既日食スライダー</b></a><br>月をすべらせて皆既食まで。</td>
  </tr>
</table>

## ダークとライト

サイトは最初はシステム設定に従い、月を動かした後は選んだテーマになります。モジュールは標準でダーク、色は自由に変えられます。

<table>
  <tr>
    <td width="50%" align="center"><img src="assets/site-dark.png" width="100%" alt="ダーク"><br>ダーク</td>
    <td width="50%" align="center"><img src="assets/site-light.png" width="100%" alt="ライト"><br>ライト</td>
  </tr>
</table>

## 30 秒で始める

### 1. サイトから AI にコピー

[デモサイト](https://rocky233.vip/motion/)で気に入ったものを選び、「**AI 用にコピー**」を押して、Claude Code、Cursor、Codex などのエージェントに貼り付けます。ファイルの場所、マウント用コード、注意点まで入っています。

### 2. エージェントに選んでもらう

この 1 行を渡します：

```text
https://rocky233.vip/motion/dist/llms.txt を読んで、このページに合うものを選んで。
```

スキルを入れておけば、次からは自分で調べてくれます：

```sh
git clone https://github.com/RockyTata/motion-wild
mkdir -p ~/.claude/skills
cp -r motion-wild/skills/motion-wild ~/.claude/skills/
```

上は Claude Code 用のパスです。ほかのエージェントでは、同じフォルダをスキルの読み込み先に置いてください。

### 3. shadcn で追加

```sh
npx shadcn@latest add https://rocky233.vip/motion/dist/r/pull-lamp.json
```

モジュール本体、型定義、小さな React ラッパーが入ります：

```tsx
import { PullLamp } from "@/components/motion-wild/pull-lamp"

<PullLamp onChange={(lit) => setDark(!lit)} />
```

React を使わない場合は [`dist/items/`](dist/items) からファイルをコピーして、`mount` を呼びます。[API](#api) を参照してください。

## 特長

- **1 つにつき 1 ファイル。** gzip で約 4 KB、最大でも 15 KB。ビルド不要です。
- **状態を受け取れる。** 184 個は `onChange` で値を返します。スイッチ、スライダー、ダイヤルなどです。
- **タッチでもマウスでも。** `npm run verify` が本物の Chrome で全部を両方の操作で動かします。
- **後片付けまで。** `cleanup()` が、追加したノード、スタイル、タイマー、リスナーをすべて消します。
- **標準では静か。** オンにしない限り、音も振動も出ません。

### カテゴリ

| カテゴリ | 数 | たとえば |
| --- | ---: | --- |
| 光 | 64 | 引き紐ランプスイッチ、万華鏡シンメトリー、懐中電灯サーチ |
| 機械 | 64 | 真鍮金庫ダイヤル、フィルム巻き上げレバー、機械式ダイヤル錠 |
| 感触 | 47 | マッチ擦り着火、テープちぎり剥がし、風船パンパン破裂 |
| 物理 | 46 | ニュートンのゆりかご、ドミノ連鎖倒し、重力ビー玉バウンド |
| 仕掛け | 42 | 折り鶴ひらき、秘境ジッパー、パチンコ送信 |
| 文字 | 31 | 文字ドミノ倒し、たんぽぽ綿毛文字、タイプライター改行 |
| 反応 | 5 | ミニマル砂時計バー、急速チャージフラッシュ、Bluetoothペアリング波 |
| 質感 | 1 | メタル銘板打刻 |

全リストは [`catalog.json`](dist/catalog.json) にあります。サイズ、操作、値の型も載っています。サイト上部の日食ツールバーもモジュールです：[`motion-chrome.js`](dist/items/motion-chrome.js)。

## API

```js
import { mount } from './pull-lamp.js'

const cleanup = mount(document.querySelector('#lamp'), {
  onChange: (lit) => { document.documentElement.dataset.theme = lit ? 'light' : 'dark' },
  onFeedback: (kind) => console.log(kind),
})

cleanup()   // 画面を離れるとき
```

コンテナにはサイズを指定してください。高さ 160px くらいから試すのがおすすめです。

| オプション | 呼ばれるとき |
| --- | --- |
| `onChange(value)` | 状態が変わったとき。マウント時には呼ばれません。値の型と意味はカタログにあり、状態を持たないものは `"onChange": false` です。 |
| `onFeedback(kind)` | 手ごたえのある瞬間。`tick`、`tap`、`thud`、`confirm` など。すべてにあります。 |

音や振動をつけたいときは、付属のシンセを使い、ユーザーがオンにできるようにします：

```js
import { createFeedback } from './feedback.js'

const fb = createFeedback()   // 音も振動も最初はオフ
mount(el, { onFeedback: fb.play })
soundButton.onclick = () => fb.setSoundOn(!fb.isSoundOn())
```

### 配色

親要素のどこかで次の変数を設定します。標準はダークなので、明るいページでは設定が必要です。

`--mw-bg` `--mw-card` `--mw-card-2` `--mw-fg` `--mw-dim` `--mw-acc` `--mw-acc-bg` `--mw-line` `--mw-ok` `--mw-red`

## 使う前に

- カタログで `demo` とあるものは、中国語の文字が描き込まれています。`hardcodedText` に一覧があるので差し替えてください。
- 値は外に出るだけで、渡すことはできません。保存した状態から始めたいときは、コピーしたファイルを編集します。
- ほとんどはポインター操作専用です。大事な機能にはキーボードの手段も残してください。
- `button { … }` のようなページ全体のスタイルは中にも効きます。困る場合は shadow root にマウントしてください。
- ファイルはプロジェクトにコピーして使い、直リンクは避けてください。

## 開発

```sh
npm install
npm run build     # src/ -> dist/
npm run verify    # 本物の Chrome でタッチとマウスの両方を試す
```

`src/` には元の 6 ファイルとツールバーが入っています。`scripts/build.mjs` が、使うコードと CSS だけを残して 1 つずつ切り出します。自分でホストするなら `npm run build -- --base https://example.com/motion/dist/` でビルドしてください。

## ライセンス

[MIT](LICENSE)
