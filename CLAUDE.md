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
- 画面: `.stage`（スマホでは上部固定）= `.book`（canvas `#out`、消しゴム `#undo #esize #eraser`）＋ `.tools`（図形 `.grp` data-a=orig/tall/wide/sq/circle/dbl/star/heart/penta、`#flip`、ズーム `#zout #zv #zin`）／`.side` = `.photo#pick`、`.panel`（★1/★2スロット、おすすめ設定 `.presets [data-p=std|clear|wc]`、スライダー `#amt #th #sm`、`.savebox`: `#saveImg` `#addTray` `.fname#fname`）、`.stage` 内 `.sname#fname2`（スマホ入力中だけ見える）、最下部 `.ver`（版の表示）、`.panel.tray`（`#thumbs`、`#savePdf` `#printTray`）、`#toast`、`#printArea`
- 線画処理: 反転＋3回ボックスブラー＋色の覆い焼き。パラメータ amt/th/sm は各1〜5の5段階
- 太さ(th): 濃い線（輪郭）だけを太くする（暗さ90超を強さに変換→`maxF()`で広げる→ぼかして角を丸め、ふちを締める）。薄い模様の線はつぶさない
- おすすめ設定 `PRESET`: 標準 amt3/th1/sm2、くっきり amt4/th1/sm1（輪郭スケッチ）、水彩 amt2/th1/sm4（影の濃淡）。値が一致するボタンを押した表示に（`markPreset()`）
- 消しゴム: `#esize` で 小→大→AI を切り替え（`eMode`）。AI消しゴム＝MediaPipe InteractiveSegmenter（magic_touch、jsdelivr の @mediapipe/tasks-vision@0.10.21 と storage.googleapis.com のモデル、計約16MB、初回のみ読み込み・端末内処理）。元のカラー写真 `srcC` をタップ位置で切り出し→AI選択の中で、タップ地点と似た色（＋少しずつ変わるグラデーション）でつながった部分だけにする（`colorPart()`。AIは葉と茎などを1つと見るため。色が混ざった物（犬など）は色ごとにタップが必要）→内側の小さな抜けを埋める（`fillHoles()`）→赤く表示（`aiSel`、`makeSel()`）→もう一度タップで消す（赤い選択中は ↶ が「選択をやめる」になる＝`updUndo()`。ズーム中は画面全体が赤くなり選び直せないことがあるため）。AIモードで1本指ドラッグ＝指で囲む（`lasso`→`lassoSel()`、AIなしで囲んだ内側を選ぶ）、移動・ズームは2本指（`strokes` に `{m:canvas}` として積むので↶で戻せる）。保存・トレイ追加の前に赤表示は外す（`clearSel()`）
- 主なJS: `process()`, `render()`, `align()`（PCでパネル下端とスケッチブック下端を揃える）, `shapePath()`, 消しゴム(`toSrc/strokeSeg/redrawMask/updEdit/eRad`), `prep()/buildPrint()`, `trayMsg()`, `fname()`, `buildPdf()`（自前PDF生成）, `share()/download()`, `$('pick').onclick`（PCは showOpenFilePicker で前回フォルダ）, ドロップ読み込み, SW登録（https時のみ）
- 保存: タッチ端末は Web Share API（カメラロール）、PCはダウンロード。アプリ内ビューア（Claudeアプリ等）では保存不可 → トーストで「Safariで開いて」と表示
- トレイ: IndexedDB、最大10枚、{name,w,h,blob}
- **イラスト（ver.14〜）**: おすすめ設定の4つ目 `[data-p=ill]#pill`。AI（AnimeGANv2 Hayao・アニメ／絵本風）で写真を変換してから線画にする。細かい模様・毛並みが減り輪郭がすっきり。端末内処理（APIトークン不要）。onnxruntime-web@1.29.0（jsdelivr、wasm約14MB、numThreads=1）＋モデル `sts-animegan@1.0.0/models/AnimeGANv2_Hayao.onnx`（npm→jsdelivr、約8.6MB）を初回だけ読み込み。**推論は Web Worker（Blob URL の module worker、`ILLW`／`illCall()`）で行う**（ver.15〜。画面側で計算すると終わるまでボタンが効かなくなると報告あり）。Worker が動かない端末だけ画面側で計算する予備 `illMain()`。テストは file:// だと module worker が読み込めないので、ローカルのHTTPサーバー（スクラッチパッドの srv.js 等）で開いて行う。長い辺640px・32の倍数で推論→元サイズに拡大→明るさ `gray` を差し替えて `process()`（元の明るさは `gray0`）。`illOn` 中はスライダーを動かしてもイラストのまま、写真を替えると自動で再変換。標準・くっきり・水彩を押すと元の写真に戻る。サンドボックスのPlaywrightで1枚約7秒（実機は未計測）。ライセンスはLICENSEに記載（AnimeGANの重みは非商用）。試した結果：色数を減らす加工（ポスタライズ）は線が汚くなり不採用、face_paint モデルは塗りつぶしが強すぎて不採用
- **スマホのファイル名入力（ver.10〜）**: 下の欄 `.savebox .fname`（中の `#fname` は readOnly・pointer-events:none）は、スケッチブック直下に重ねてある入力欄 `#fname2`（`.sname`、常に描画・普段は透明）の**ラベル（for=fname2）**として働く（`nameMode()`、`body.stagename`）。押すと `click` の中で `#fname2` にフォーカス（＋ラベル既定動作でも移る）→ 図形ボタン列を隠して入力欄を見せる（`body.typing`）。入力は `#fname` に同期、Enter／blur で戻す。絵の大きさ・位置もページのスクロールも変えない。入力欄がキーボードに隠れるときだけ `placeName()` が visualViewport を見て、見えている範囲の下端のすぐ上まで上げる（キーボードの高さは localStorage `senga-kb` に覚え、次回は最初からその位置）
  - **やってはいけない（実機で失敗済み）**: touchend で focus() する／直前まで display:none の欄へ focus() する → iPhone（Chrome=WebKit）でキーボードが出ず、フォーカスも入らないことがある。sticky を外す・スケッチブックを縮める → 「画面が飛ぶ」「普段の画面のまま打ちたい」と不評
- **アイコンとリンク表示（ver.11〜）**: アイコン（icon-192/512, apple-touch-icon）は「スケッチブック内のりんごの線画」（アプリのサンプル画像を線画化して作成）。リンクを貼ったときの表示用に `ogp.png`（1200×630）と og:* / description を head に設定（紹介文＝「画像を白黒の線画に変換します。塗り絵やスケッチの下絵に。」。以前はメタ情報がなく画面の文字がそのまま出ていた）。LINE等は以前のリンク表示を覚えていて更新が遅れるので、確認は新しい文面（例：URLの末尾に `?v=11`）で貼って行う。ホーム画面に追加済みのアイコンは作り直しで更新される
- **ダブルタップ拡大の防止（ver.12〜）**: 図形ボタンなどを続けて押すと、iPhone がダブルタップと見なしてページ全体を拡大していた（LINE内ブラウザのスクショで報告）→ 全要素に `touch-action:manipulation`（`#out` は none、スライダー `.sl` は pan-y のまま）
- **LINEのリンク表示**: LINE は URL ごとに表示を覚える。PagePoker（公式の更新ツール）は終了済みで、消す手段はない。ver.11 のロゴ・紹介文は、元のリンクでは数日〜2週間は古いまま出る（ユーザーが知人に送って古い表示になり不満）。**リンク表示に関わる変更（ogp・title・description）は、ユーザーが誰かに送る前に済ませる**こと
- **版の表示とキャッシュ**: 画面最下部に `ver. N`（`.ver`）。**公開するたびに1つ上げる**。ユーザーに「最下部が ver. N なら最新」と伝えて確認してもらう。GitHub Pages は max-age=600 のため、旧 sw.js（fetch をそのまま通す）では公開後10分ほど古い版が開くことがあった（スクショの画素を測って、直した版が届いていないと判明）→ sw.js は自サイトのファイルを `cache:'no-cache'` で毎回サーバー確認するように変更済み

## 著作権表示（ver.13〜）
- 最下部の版の表示の横に「© 2026 ゆめラボ　無断転載禁止」、`index.html` 先頭にコメント、`LICENSE`（All rights reserved。ツールの利用と、作った線画の利用は自由）。著作権者名は「ゆめラボ」（個人名は出さない）

## 次セッションの作業（優先順）
1. ver.10 のファイル名入力（押すと毎回キーボードが出るか・絵が動かないか）の実機確認結果を聞く。あわせて下記「2代目で対応済み」の実機確認結果を聞き、問題があれば直す（ユーザーのスマホは **iPhone**。「スマホ版Chrome」＝iPhone版Chrome＝中身はWebKit）
2. AI消しゴムの精度・速さの感想を聞く。サンプルのりんごで葉をタップ→りんご全体が選ばれると報告あり（AIはタップ位置が少しずれるだけで結果が大きく変わる）→色で絞り込む処理を追加済み。さらにズームで葉をタップ→茎も選ばれると報告→常に「タップした色のまとまり」に変更＋「指で囲む」を追加。物（人・動物・建物）は選べるが、何もない白い背景や、線画どうしがくっついた所は苦手（テストで確認）。改善案：なぞって選ぶ（scribble）、選択範囲の足し引き
3. おすすめ設定（くっきり・水彩）の値をユーザーの好みで微調整

## 2代目セッションで対応済み（2026/11/30・実機未確認）
- PR #1（保存・画面ずれ・PDF名）はマージ済み。続けて：「うすく（なぞり用）」「マス目」ボタン削除、「元に戻す」→おすすめ設定（標準・くっきり・水彩）、太さは輪郭線だけ太く、AI消しゴム追加
- **スマホChromeで初回だけ「この画面では保存できません」**：共有の前に PNG/PDF 生成の待ち時間があり「操作直後」と見なされず失敗していたと判断。スマホでは表示が変わるたびに PNG を先に作り（`prePng()`、render() 末尾から）、PDF もトレイ・オプション変更時に先に作る（`buildPrint()` 内で `pdfReady`）。保存ボタンでは待たずに共有を呼ぶ。それでも `NotAllowedError` のときは Android はダウンロードに自動切替、iOS は「もう一度押してください」。アプリ内ビューアの案内は iOS=Safari／Android=Chrome
- **PDF名に入力ファイル名を反映**：トレイに入れた後（または写真を読み込んだ後）にファイル名欄を打ち直したら、その名前.pdf（`typed` フラグ）。打ち直していなければ従来どおり「1枚目の名前.pdf」／名前が混在なら「1枚目の名前 ほかN枚.pdf」。すべて未入力なら「線画.pdf」
- **スマホでファイル名入力時に画面がずれる**（iPhone版Chromeのスクショで確認：入力時にページ全体が左へずれ、入力欄がキーボード上の帯に隠れる）：原因は `#toast` が `white-space:nowrap` で長文時に画面幅をはみ出し、WebKit がページを縮小・横スクロール可能にしていたこと（固定配置の要素は body の overflow-x:clip で切れない）。トーストを折り返し・最大幅「画面幅−32px」に。スマホのファイル名入力の現行方式は下の「スマホのファイル名入力」を参照
- **入力時の左ずれ 再対策**（トースト修正後も iPhone版Chrome で左ずれが残ると報告。入力欄の高さは改善）：viewport に `minimum-scale=1`、`html{overflow-x:hidden}`、入力中に横スクロールが起きたら左端へ戻す `unshift()`。実機未確認。まだ残るなら、はみ出し要素を実機で調べる手段（一時的なデバッグ表示など）を検討
- PC の下端そろえ（1280×800）：パネル下端＝図形ツールバー下端＝750px で一致を確認

## 確認方法の注意
- テスト用のスクショ・一時ファイルは必ずスクラッチパッド（リポジトリの外）に出す。Playwright の screenshot の相対パスはカレントディレクトリに出るので、リポジトリ内から実行しない（`git add -A` で混ざって公開された前例あり）
- 開発サンドボックスから github.io には接続できない。実機確認はユーザーが行う
- 変更後は `align()` による PC の下端そろえ（パネル下端＝図形ツールバー下端）が崩れていないか再確認する（消しゴム・チップ追加後に一度ズレ報告あり：708 vs 583 → 未再検証）
- レイアウトはスッキリさを保つ（ボタンを増やさない）

## ユーザーの方針
- 返信は日本語・端的・小見出し付き。毎回の返信末尾に「今すべきこと」を1つ、公開リンク（線画メーカー・トップ）を載せる
- 子どもの名前・写真・記録は公開リポジトリに置かない
