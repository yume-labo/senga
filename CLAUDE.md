# 線画メーカー 引き継ぎ書（CLAUDE.md）
2026/11/30 時点。このリポジトリ yume-labo/senga が本体の置き場所。

## 概要
写真 → えんぴつ風の線画に変換するブラウザツール（単一HTML）。果物などのスケッチ用。スマホ（Safari/Chrome）とPCの両対応、PWA対応。

- 公式URL: https://yume-labo.github.io/senga/ （Pages有効・main/root公開。**移行完了済み・動作確認済み 2026/11/30**）
- 旧URL https://yume-labo.github.io/tools/senga/ は yume-labo/yume-labo.github.io 側に**転送ページ**として残してある（知人に共有済みの可能性があるため**削除禁止**）
- トップ: https://yume-labo.github.io/ （線画メーカーのカードは /senga/ へリンク済み）
- 他の作品も同じ方式：1作品＝1リポジトリ（英数字スラッグ）、URLは yume-labo.github.io/<slug>/。トップ（yume-labo.github.io）のカードにリンクを足す
- リポジトリ名 senga は恒久スラッグ。リネーム・削除禁止
- 本体: このリポジトリのルートの `index.html`（他に manifest.webmanifest, sw.js, icon-192/512.png, apple-touch-icon.png）
- 公開URL・コミットに個人のGitHubユーザー名を出さないこと（組織名 yume-labo 経由で公開している理由）

## コミット規約
末尾に以下を付ける:
```
Co-Authored-By: Claude <noreply@anthropic.com>
Claude-Session: （そのセッションのURL）
```
push には Claude GitHub App が組織 yume-labo にインストールされている必要あり（導入済み）。

## 構造（index.html）
- 画面: `.stage`（スマホでは上部固定）= `.book`（canvas `#out`、消しゴム `#undo #esize #eraser`）＋ `.tools`（図形 `.grp` data-a=orig/tall/wide/sq/circle/dbl/star/heart/penta、`#flip`、ズーム `#zout #zv #zin`）／`.side` = `.photo#pick`、`.panel`（★1/★2スロット、`#reset`、スライダー `#amt #th #sm`、`.savebox`: `#saveImg` `#addTray` `.fname#fname`）、`.panel.tray`（`#thumbs`、チップ `#optLight #optGrid`、`#savePdf` `#printTray`）、`#toast`、`#printArea`
- 線画処理: 反転＋3回ボックスブラー＋色の覆い焼き。パラメータ amt/th/sm は各1〜5の5段階
- 主なJS: `render()`, `align()`（PCでパネル下端とスケッチブック下端を揃える）, `shapePath()`, 消しゴム(`toSrc/strokeSeg/redrawMask/updEdit/eRad`), `prep()/buildPrint()`, `trayMsg()`, `fname()`, `buildPdf()`（自前PDF生成）, `share()/download()`, `$('pick').onclick`（PCは showOpenFilePicker で前回フォルダ）, ドロップ読み込み, SW登録（https時のみ）
- 保存: タッチ端末は Web Share API（カメラロール）、PCはダウンロード。アプリ内ビューア（Claudeアプリ等）では保存不可 → トーストで「Safariで開いて」と表示
- トレイ: IndexedDB、最大10枚、{name,w,h,blob}

## 次セッションの作業（優先順）
1. 下記「2代目で対応済み」3件の実機確認結果を聞き、問題があれば直す（ユーザーのスマホは **iPhone**。「スマホ版Chrome」＝iPhone版Chrome＝中身はWebKit）

## 2代目セッションで対応済み（2026/11/30・実機未確認）
- **スマホChromeで初回だけ「この画面では保存できません」**：共有の前に PNG/PDF 生成の待ち時間があり「操作直後」と見なされず失敗していたと判断。スマホでは表示が変わるたびに PNG を先に作り（`prePng()`、render() 末尾から）、PDF もトレイ・オプション変更時に先に作る（`buildPrint()` 内で `pdfReady`）。保存ボタンでは待たずに共有を呼ぶ。それでも `NotAllowedError` のときは Android はダウンロードに自動切替、iOS は「もう一度押してください」。アプリ内ビューアの案内は iOS=Safari／Android=Chrome
- **PDF名に入力ファイル名を反映**：トレイに入れた後（または写真を読み込んだ後）にファイル名欄を打ち直したら、その名前.pdf（`typed` フラグ）。打ち直していなければ従来どおり「1枚目の名前.pdf」／名前が混在なら「1枚目の名前 ほかN枚.pdf」。すべて未入力なら「線画.pdf」
- **スマホでファイル名入力時に画面がずれる**（iPhone版Chromeのスクショで確認：入力時にページ全体が左へずれ、入力欄がキーボード上の帯に隠れる）：原因は `#toast` が `white-space:nowrap` で長文時に画面幅をはみ出し、WebKit がページを縮小・横スクロール可能にしていたこと（固定配置の要素は body の overflow-x:clip で切れない）。トーストを折り返し・最大幅「画面幅−32px」に。さらにスマホではファイル名入力中だけ `body.typing` で `.stage` の固定を外し、`fitName()` で入力欄を見えている範囲（visualViewport）の上から3割に出す。blur 後の固定復帰は0.4秒遅らせる（押したボタンに線画エリアがかぶらないように）
- PC の下端そろえ（1280×800）：パネル下端＝図形ツールバー下端＝750px で一致を確認

## 確認方法の注意
- 開発サンドボックスから github.io には接続できない。実機確認はユーザーが行う
- 変更後は `align()` による PC の下端そろえ（パネル下端＝図形ツールバー下端）が崩れていないか再確認する（消しゴム・チップ追加後に一度ズレ報告あり：708 vs 583 → 未再検証）
- レイアウトはスッキリさを保つ（ボタンを増やさない）

## ユーザーの方針
- 返信は日本語・端的・小見出し付き。毎回の返信末尾に「今すべきこと」を1つ、公開リンク（線画メーカー・トップ）を載せる
- 子どもの名前・写真・記録は公開リポジトリに置かない
