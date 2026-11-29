# 年末大掃除スタンプラリー

年末大掃除のスケジュールを「スタンプラリー」形式で楽しく進めるための静的 Web アプリ（PWA）です。  
外部フォントや外部画像を一切使わず、オフラインでも軽快に動作し、GitHub Pages にそのまま配置して公開できます。

## 主な機能

- **判子風スタンプ演出**: タスクをタップすると朱色の「済」スタンプが押印アニメーション付きで押されます（再タップで取り消し可能）。
- **自動保存（localStorage）**: スタンプの完了状態と押した日付をブラウザに自動保存し、スタンプ脇に押印日を表示します。
- **進捗ヘッダー**: 全体のスタンプ数・進捗バー・残件数をリアルタイム表示。全件達成時にはお祝いメッセージに切り替わります。
- **日程ごとの管理と「今日」バッジ**: 日程セクションごとに小さな進捗（例: `2/3`）を表示し、当日が 12 月の該当日に一致すると「今日」バッジで強調します。
- **準備とメモ・全リセット**: フィルター購入や粗大ごみ搬入先・ゴミの日のメモを下部に掲載し、フッターから確認ダイアログ付きで全スタンプをリセットできます。
- **PWA 対応**: `manifest.webmanifest` と Service Worker（`sw.js`）により、ホーム画面への追加やオフライン表示に対応しています。

## ファイル構成

```text
.
├── index.html             # アプリ本体（マークアップ・メモ欄・リセット確認ダイアログ）
├── style.css              # 和モダンデザイン（和紙質感・木目トリム・判子アニメーション）
├── app.js                 # スケジュール管理・スタンプ押印ロジック・localStorage 保存
├── manifest.webmanifest   # PWA マニフェスト（theme_color: #1F3D36）
├── sw.js                  # アプリシェルをキャッシュする Service Worker
├── icons/
│   └── icon.svg           # 判子モチーフのアプリアイコン（SVG）
└── README.md              # 概要と公開手順
```

## GitHub Pages での公開手順

1. GitHub 上に新しいリポジトリ（例: `osouji-stamp-rally`）を作成します。
2. このフォルダの内容をリポジトリの `main` ブランチへプッシュします。
   ```bash
   git init
   git add .
   git commit -m "Initial commit: 年末大掃除スタンプラリー"
   git branch -M main
   git remote add origin https://github.com/<ユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```
3. GitHub のリポジトリページで **Settings** → **Pages** を開きます。
4. **Build and deployment** の **Source** で `Deploy from a branch` を選択し、Branch に `main`、フォルダに `/ (root)` を指定して **Save** を押します。
5. 数分後に `https://<ユーザー名>.github.io/<リポジトリ名>/` で公開されます。スマートフォンのブラウザで開き、「ホーム画面に追加」するとアプリのように利用できます。
