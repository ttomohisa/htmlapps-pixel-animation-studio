# Pixel Animation Studio

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-pixel-animation-studio/)

[English README](README.md)

ブラウザーでドット絵を1コマずつ描き、動きを確認してアニメーションGIFやPNGで保存できます。

[Pixel Animation Studioを開く](https://ttomohisa.github.io/htmlapps-pixel-animation-studio/) · [スマホの画面](assets/screenshot-mobile.png) · [ダウンロード](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/releases)

[![猫のドット絵を編集中の画面。キャンバスの下に各フレームが並びます。](assets/screenshot.png)](https://ttomohisa.github.io/htmlapps-pixel-animation-studio/)

## アニメーションを作る

1. 16×16、32×32、64×64、128×128からサイズを選びます。長方形にするには「サイズを指定」を開き、幅と高さをそれぞれ1〜128 pxで入力します。「PNGを選択」で画像から始めることもできます。
2. 「鉛筆」で最初の1コマを描きます。「消しゴム」で消し、「塗りつぶし」でつながった範囲を塗り、「スポイト」で絵から色を拾えます。鉛筆と消しゴムは1・2・4 pxの3段階です。マウスを動かすと、描く前にブラシの範囲を確認できます。
3. 「フレーム」で「複製」を押し、猫のしっぽの先など、動かしたい部分だけ描き直します。Onion Skinをオンにすると、直前の絵が薄く重なります。「追加」で空のフレームを挿入し、左右の矢印で順番を入れ替えられます。
4. 「表示時間」を20〜5000 msの範囲で10 ms刻みに設定します。新しいフレームは100 msです。複製すると絵と表示時間を引き継ぎます。全フレームを同じ時間に揃えるには「すべてに適用」を押します。
5. 「プレビュー」で「再生」を押すと「一時停止」に切り替わります。「最初から」で1コマ目に戻ります。2コマ以上のときはスライダーを動かすと再生が止まり、編集するフレームを変えずに好きなコマを確認できます。
6. 「書き出し」で拡張子を除いたファイル名を入力します。アニメーションを保存するには「GIFを保存」、あとで編集を続けたいときは「プロジェクトを保存」を選びます。

PCのプレビューでは、絵の下に再生ボタンがあります。スマホでは画面下の「編集」「フレーム」「プレビュー」「書き出し」で画面を切り替えます。サイズと自動保存の状態はキャンバスの下、「PNGを追加」は「フレーム」、「新しいキャンバス」は「書き出し」の一番下にあります。

## 描画と選択

- PCではホイールで拡大・縮小します。キャンバスにフォーカスを合わせ、`Space`を押しながらドラッグすると表示位置を動かせます。倍率の数字を押すと絵全体が収まります。
- スマホでは1本指で描き、2本指で移動・拡大・縮小します。塗りつぶしとスポイトは指を離したときに実行します。途中でタッチ操作がキャンセルされると、色や絵は変わりません。
- 「選択」で四角く囲むか、「すべて選択」を押します。範囲の内側をドラッグすると絵が移動します。貼り付けるには「コピー」か「切り取り」の後に貼り付け先を選びます。貼り付けの起点は選択範囲の左上です。キャンバスをはみ出した部分は切れます。
- ツールを切り替えると選択は解除されます。スマホで画面を切り替えた場合、選択範囲は残りますが、選択の操作ボタンは「編集」にだけ表示されます。
- 描画の履歴はフレームごとに最大100回分残ります。**フレーム自体の削除**を取り消すには、削除直後のメッセージで「元に戻す」を押します。

`Tab`で操作先を選び、`Space`または`Enter`でボタンを押せます。

| キー | 操作 |
| --- | --- |
| `Ctrl` / `⌘` + `Z` | 元に戻す |
| `Ctrl` / `⌘` + `Shift` + `Z` または `Ctrl` / `⌘` + `Y` | やり直す |
| `Ctrl` / `⌘` + `C`・`X`・`V` | アプリ内でコピー・切り取り・貼り付け |
| `Delete` または `Backspace` | 選択した部分を削除 |
| `Esc` | 選択解除 |
| 矢印キー | 選択した部分を1 px移動。`Shift`を押しながらなら5 px |

## 読み込みと書き出し

**画像の読み込みはPNGのみです。** 複数枚をまとめて選べます。PCでは読み込み欄や編集中の画面にドロップすることもできます。新規作成時は最初に読み込めたPNGのサイズ（最大128×128 px）が基準です。以降は同じサイズの画像だけを、ブラウザーから受け取った順に末尾へ追加します。合計128フレームまでです。

読み込めなかった理由を押すと、該当するファイル名が表示されます。サイズが違うときは画像の寸法も確認できます。自動で縮小したり、切り抜いたりすることはありません。スマホでは「フレーム」で結果を確認できます。一部だけ読み込めて「編集」が開いたときは、メッセージの「詳細」からも移動できます。

「書き出し」でファイル名を入力すると、形式ごとに保存時の名前が表示されます。下の例は`cat`と入力した場合です。

| 形式 | 保存される内容 |
| --- | --- |
| 現在のフレーム（PNG） | 1コマ目なら`cat-frame-01.png`。「フレーム」で選んだ絵を1×・2×・4×・8×で保存します。拡大しても輪郭がぼやけず、透明部分も残ります。 |
| Animated GIF | `cat.gif`。全フレームを元のサイズと表示時間で再生します。プレビューの「ループ」をオフにしてもGIFは繰り返し再生されます。1コマにつき透明色を含めて最大256色で、半透明は透明か不透明に変わります。 |
| Sprite Sheet | `cat-spritesheet.png`。全フレームを元のサイズで1枚のPNGに並べます。「横一列」か、列数を指定できる「Grid」を選びます。保存前に「Sprite Sheetプレビュー」で配置を確認できます。 |
| 編集用プロジェクト | `cat.pixel-project.json`。全フレーム、表示時間、描画色、最近使った色、編集中のフレーム、ファイル名、編集・書き出しの設定を保存します。操作履歴、選択範囲、クリップボード、表示倍率は含みません。 |

グリッドやOnion Skinは画像に入りません。横長のSprite Sheetを保存できない場合は「Grid」で列数を調整してください。

大きな作品はGIFの生成時にメモリを多く使います。透明部分のあるコマとないコマが混ざると、表示ソフトによっては背景色や前のコマが残ることがあります。使うソフトで再生して確かめてください。

レイヤー、パレットファイル、アニメーションタグ、アニメーションWebPの書き出しには対応していません。GIF・JPEG・WebP・Aseprite形式の読み込みや、Sprite Sheetをコマごとに分割する機能もありません。

## 編集を再開する

- **ファイルに残す場合**：「書き出し」で「プロジェクトを保存」を選びます。開始画面か「書き出し」の「プロジェクトを開く」で`.pixel-project.json`（最大12 MiB）を選ぶと、別の端末でも再開できます。編集中の作品がある場合は、ファイルの内容を検証した後に置き換えるか確認します。キャンセルすると今の作品が残ります。
- **自動保存から戻す場合**：IndexedDBが使える場合、同じブラウザーに1作品を自動保存します。「自動保存済み」と表示されてからタブを閉じてください。次に開いたときは「続きから」が選ばれているので、そのまま`Enter`を押しても再開できます。`Esc`や×ボタン、確認画面の外側を押して閉じた場合も元の作品が開きます。「新しく作る」を選ぶと自動保存した作品は消えます。
- **別の作品を始める前に、大切な作品はファイルにも保存してください。** 保存中に閉じると直前の変更が残らないことがあります。サイトデータを消したり、ブラウザーやWeb版・ローカル版を切り替えたりすると、自動保存から戻せない場合があります。自動保存が使えなくても描画やファイルの保存はできます。

## プライバシーとオフライン利用

インストールや登録は不要です。PNGやプロジェクトの読み込み、描画、書き出しはブラウザー内で処理し、作品をアップロードしません。`localStorage`が使える場合は、選んだ言語を記録します。Web版は最初にHTMLを取得しますが、編集中にアプリから外部通信は行いません。アクセス解析、CDN、外部フォントは使用せず、`connect-src 'none'`を設定しています。GitHubへのリンクを押すと外部サイトが開きます。

Chromium系ブラウザー、Firefox、Safariの現行版を想定しています。オフラインで使うには、ダウンロードしたリポジトリ直下の[pixel-animation-studio.html](pixel-animation-studio.html)か、[リリース](https://github.com/ttomohisa/htmlapps-pixel-animation-studio/releases)の`pixel-animation-studio.html`を`file://`で直接開きます。ローカルサーバーは不要です。ファイルサイズの小さい自己展開版`pixel-animation-studio.self-extract.html`には`DecompressionStream`が必要です。開けない場合は通常版をお使いください。

「EN」「JA」で言語を切り替えます。PCでもスマホでも右上の「？」から「使い方と注意事項」を開き、末尾の「アプリ情報」でバージョン、MIT License、生成日時（UTC）を確認できます。スマホではページ下部のフッターと「完全ローカル処理」の表示を省いています。

## 開発とビルド

このブランチのバージョンは **v1.0.7** です。生成したHTMLを直接編集せず、`src/index.template.html`を変更します。WindowsでPowerShellとNode.js 18以降を使い、次の順に実行してください。

```powershell
./scripts/check-powershell-syntax.ps1
./build-standalone.ps1
Copy-Item ./dist/index.html ./pixel-animation-studio.html -Force
./scripts/check-repository.ps1
Copy-Item ./dist/index.html ./pixel-animation-studio.html -Force
```

ビルドだけなら`build-standalone.bat`を実行します。通常版`dist/index.html`と自己展開版`dist/index.self-extract.html`が生成されます。リポジトリの検証では再ビルドし、生成日時を除いてルートのHTMLと一致すること、自己展開後の内容が通常版とバイト単位で一致することを確認します。[オフライン検証手順](VERIFY_OFFLINE.md)・[開発への参加方法](CONTRIBUTING.md)も参照してください。

Pagesの公開元がGitHub Actionsなら、`main`へのプッシュで[Pagesの公開処理](.github/workflows/deploy-pages.yml)が始まります。[リリース処理](.github/workflows/release-on-merge.yml)はこれとは別です。`app.config.json`のバージョンを変更したPRをマージし、マージ先のコミットの検証に通り、変更履歴に該当バージョンがある場合に、タグとGitHub Releaseを作成し、通常版・自己展開版のHTMLを添付します。既存のReleaseは重複作成しません。

## ライセンス

Copyright © 2026 ttomohisa. [MIT License](LICENSE)。GIFのエンコーダーはアプリ内の実装で、実行時に外部ライブラリは使いません。[第三者ライセンスに関する注記](THIRD_PARTY_NOTICES.md)を参照してください。
