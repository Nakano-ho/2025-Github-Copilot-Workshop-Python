# Webアプリケーションアーキテクチャ案

## 目的 / スコープ
- Flask + HTML/CSS/JavaScriptでポモドーロタイマーを実装するための設計方針を共有。
- ユニットテスト容易性と拡張性を重視し、最小MVPからのスケールを想定。

## 全体方針
- タイマーはクライアント主導（JSでカウントダウン）。サーバは設定・履歴保存に集中。
- シンプルなHTTP API構成（REST）で開始し、必要ならWebSocketによるサーバ主導タイマーへ拡張可能。
- 依存注入（DI）と層分割でテスト容易性を確保。

## ディレクトリ/構成（案）
- app.py: Flaskアプリファクトリ`create_app(config)`。Blueprint登録。
- config.py: Dev/Test/Prod設定。TESTING=Trueで外部通知など無効化。
- routes/
  - views.py: HTMLレンダリング（`/`, `/settings`, `/history`）。
  - api.py: JSON API（設定/履歴/状態）。
- services/
  - settings_service.py: 設定取得・更新のビジネスロジック。
  - history_service.py: セッション記録/集計ロジック。
- repositories/
  - settings_repository.py, session_repository.py: 永続化抽象（SQLAlchemy/SQLite実装、テスト用インメモリ実装）。
- models/
  - settings.py, session.py: ORMモデル or DTO。
- static/
  - css/: ベースとコンポーネント、テーマ変数。
  - js/: timer.js, state.js, api.js, ui.js, storage.js。
  - sounds/, img/。
- templates/: index.html, settings.html, history.html, partials/。
- tests/: unit（services, repositories, timer/stateロジック）, api（Flask test_client）、frontend（Jest optional）。

## 依存/抽象（テスト容易性のため）
- TimeProvider: 現在時刻を提供する抽象。テストで固定時刻を注入。
- Storage/Repositoryインターフェイス: 設定・履歴のCRUDを抽象化し、テストでモック/インメモリ差し替え。
- Configオブジェクト: `create_app(config)`で注入。DB URIやフラグを切替。
- Validation: Pydantic/Marshmallow等でリクエスト/レスポンススキーマを定義し、エラー系テストを容易に。

## データモデル（MVP）
- Settings: duration_focus, duration_short, duration_long, auto_start, sound_on, notify_on。（将来user_idを追加可能）
- Session: id, type(focus/short/long), started_at, ended_at, duration_sec, note?（将来user_idを追加可能）
- SQLite + SQLAlchemyを想定。マイグレーションは後続。

## API設計（HTTP）
- GET /api/settings: 設定取得。
- PUT /api/settings: 設定更新（バリデーション付き）。
- GET /api/state: 現在のモード/残り回数など（任意）。
- POST /api/session: セッション完了時の保存（開始時ログを分ける場合はstart/completeを分離）。
- GET /api/history?from=...&to=...: 履歴取得。
- 将来: /ws/timer（サーバ主導タイマー運用時）。

## フロントエンド構成
- index.html: ダッシュボード。モード切替、残り時間表示、Start/Pause/Reset、次モード表示。
- timer.js: 副作用の少ない`Timer`クラス（start/pause/resume/reset/tick, onCompleteコールバック）。`Date.now()`差分でバックグラウンドでも正確に。
- state.js: アプリ状態（focus/short/long、サイクル数、自動開始設定）。モード遷移を純粋関数化。
- api.js: 設定/履歴APIクライアント。
- storage.js: localStorageラップ（直近の開始時刻/残り秒/モードを保存・復元）。
- ui.js: DOMバインド、ボタンハンドラ、通知・音のトリガ。ARIA/キーボード対応。

## ロジック/状態遷移
- クライアントが残り時間を保持し、クラッシュ/リロード時にstorageから復元。
- サイクル: focus×4→long。各focus後にshort。auto_start設定がONなら次モード自動開始。
- タイマー完了時に通知/音を発火し、必要に応じてセッション保存APIを叩く。

## テスト戦略
- Unit (Python): services/repositoriesをモック/インメモリで検証。TimeProviderをスタブ。バリデーションエラーの分岐を網羅。
- API: Flask test_clientで設定CRUD/履歴保存をテスト。不正入力で400、存在しないリソースで404など。
- Frontend unit (JS): timer/stateの純粋ロジックをJest等でテーブル駆動テスト。Date.now()をスタブし、一時停止/再開/経過計算を検証。
- E2E (後続): Playwright/Cypressで開始→完了→履歴反映→通知までを1本。

## 通知・音・アクセシビリティ
- Web通知: 初回許可取得。完了時に通知。テスト/CIでは通知呼び出しをスタブ。
- 音: 短い効果音をHTMLAudioElementで再生。ミュート設定反映。
- A11y: ボタンにrole/aria-label、キーボード操作、ライブリージョンで残り時間読み上げ。

## デプロイ/運用
- Dockerfile + docker-compose（SQLiteファイルにボリューム）。
- WSGIはgunicorn、静的配信はnginx（開発はFlask dev server）。
- CI: pytest、ruff/flake8、black。フロントロジックを追加する場合はnpm testも組み込み。
