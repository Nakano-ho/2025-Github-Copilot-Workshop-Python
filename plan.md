# 段階的実装計画（ポモドーロタイマー）

## Phase 0: 足場づくり
- create_appファクトリとBlueprint登録（views/api）
- config.py（Dev/Test/Prod）と依存注入の枠
- requirements/pyproject、ruff/black/pytestセットアップ、最小CI（lint+unit）
- templates/staticディレクトリ準備、ベースレイアウト仮置き

## Phase 1: コアタイマー（フロント純ロジック）
- static/js/timer.js: Timerクラス（start/pause/resume/reset/tick, onComplete）
- static/js/state.js: モード遷移（focus→short→…→long）、auto startロジック
- Jest等でtimer/stateをユニットテスト（バックグラウンド補正含む）
- 仮UI（index.html）で数字とボタンだけ動く状態

## Phase 2: 設定・永続化（サーバ最小）
- models/settings.py, repositories/settings_repository.py（SQLite/SQLAlchemy）
- services/settings_service.py（バリデーション付き）
- routes/api.py: GET/PUT /api/settings
- フロントapi.js/storage.jsで設定取得・保存、UI反映
- APIテスト（Flask test_client）とサービス単体テスト

## Phase 3: セッション履歴の保存
- models/session.py, session_repository.py, history_service.py
- POST /api/session, GET /api/history（簡易フィルタ）
- タイマー完了でPOST、簡易履歴リスト表示
- API/サービスのテスト追加

## Phase 4: UI仕上げ・通知/音/A11y
- index.htmlをモックに寄せる（モードタブ、次モード、本日合計、レスポンシブ）
- ui.jsでボタンバインド、ARIA/キーボード、ライブリージョン
- 通知許可フローと終了音（設定に従う、テストではスタブ）
- スタイル調整（テーマ変数、レスポンシブ）

## Phase 5: 復元とエラーハンドリング強化
- localStorage復元（開始時刻・残り秒・モード）、破損時のフォールバック
- バリデーション・エラー表示（設定フォーム、APIエラーのトースト）
- タイマー状態の一貫性テスト（リロード後の再開、auto start）

## Phase 6: 運用・拡張の土台
- Dockerfile/docker-compose（SQLiteボリューム）、gunicorn起動
- CIにAPIテスト/Jestテスト統合
- 簡易統計（本日合計の計算）をサービス層へ移しテスト

## 以降の拡張候補
- 詳細統計/タグ/メモ、PWA/オフライン、WebSocketによるサーバ主導タイマー
- マルチユーザ対応、テーマ/ショートカット、外部連携、E2E（Playwright）
