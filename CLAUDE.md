# 線画メーカー 引き継ぎ書（CLAUDE.md）
2026/11/30 時点。このリポジトリ yume-labo/senga が本体の置き場所。

## 概要
写真 → えんぴつ風の線画に変換するブラウザツール（単一HTML）。果物などのスケッチ用。スマホ（Safari/Chrome）とPCの両対応、PWA対応。

- 新URL（移行先）: https://yume-labo.github.io/senga/ （リポジトリの Pages 設定を有効化後に有効。mainブランチ・ルート公開）
- 旧URL（移行完了までは現役）: https://yume-labo.github.io/tools/senga/ （yume-labo/yume-labo.github.io 側）
- トップ: https://yume-labo.github.io/
- 移行手順の残り: ①Pages有効化 ②新URLの動作確認 ③トップページ(yume-labo.github.io の index.html)のリンクを新URLへ ④旧 `tools/senga/index.html` を新URLへの転送ページ（meta refresh + リンク）に置換。**知人に共有済みのURLを404にしないため、旧URLは削除しない**
- リポジトリ名 senga は恒久スラッグ。リネーム・削除禁止
- 本体: ルートの `index.html`（他に manifest.webmanifest, sw.js, icon-192/512.png, apple-touch-icon.png）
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
1. **PDF保存にも入力ファイル名を反映**する（現状は画像保存のみ反映。`buildPdf()` / `#savePdf` の保存名を `fname()` 由来にする。未入力時の既定名も決める。トレイ複数枚のPDFのときの名前の付け方も確認）
2. **スマホでファイル名入力時に画面がずれる**不具合の修正（`.stage` がsticky、入力フォーカス時のキーボード表示・ズームが原因の可能性。input の font-size を16px以上にする、visualViewport で位置補正、focus時のscroll制御などを検討）。**ユーザーが後で画面を添付する**ので、まず再現状況を確認する
3. **スマホ版Chromeで、ファイル名を入力して保存すると初回だけ「この画面では保存できません。Safariで開いてください」と出る**（2回目は保存できる）。初回から出ないように直す。仮説: 入力のblur/キーボード操作後に Web Share API が「ユーザー操作直後」と見なされず失敗している／`navigator.canShare` 判定タイミング。共有前に長い非同期処理（blob生成）を挟まず、事前にファイルを用意しておく、失敗時は自動でダウンロードにフォールバックする、など

## 確認方法の注意
- 開発サンドボックスから github.io には接続できない。実機確認はユーザーが行う
- 変更後は `align()` による PC の下端そろえ（パネル下端＝図形ツールバー下端）が崩れていないか再確認する（消しゴム・チップ追加後に一度ズレ報告あり：708 vs 583 → 未再検証）
- レイアウトはスッキリさを保つ（ボタンを増やさない）

## ユーザーの方針
- 返信は日本語・端的・小見出し付き。毎回の返信末尾に「今すべきこと」を1つ、公開リンク（線画メーカー・トップ）を載せる
- 子どもの名前・写真・記録は公開リポジトリに置かない
