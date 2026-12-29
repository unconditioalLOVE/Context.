# Context.

Margin.の国語・現代文版。淡いワイン色の読解環境で、段落要約、全体要約、筆者の主張、関連論文、単語・熟語カードを一緒に管理します。

## 起動・公開
GitHub PagesのSettings → Pagesで、mainブランチの / (root) を選択してください。本文はリポジトリに入れず、端末内・同意したユーザーの個別アカウント領域だけに保存します。

## アカウント同期
同じSupabase Authプロジェクト（Margin.）を使います。新しい `context_data` テーブルを [setup.sql](setup.sql) で作成してください。Margin.の既存テーブルは変更しません。RLSの所有者制限が有効です。ログイン後は変更を保存し、他端末で同じアカウントから確認できます。ゲスト既存データの取り込みは明示操作のみ。新規登録の確認メールを利用するなら Authentication → URL Configuration で公開URLを Redirect URLs に追加します。

## 本文取り込み
- Margin.と同じJSON専用の教材読み込み。JSONファイルを選ぶかJSONテキストを貼り、検証して読み込む。
- 本文・設問・解答の画像やPDFはChatGPTへ渡し、専用プロンプトで作成されたJSONのみ取り込みます。
- 全体要約、各段落の原文・要約・役割、主張、構成、重要語彙。AIの要約は原文と照合してください。Geminiキーは希望した場合に限り、この端末のアカウント別領域に保存します。
- 語彙カードは単語・熟語、読み、意味、完全な例文、メモ。ChatGPTのJSONでは例文を空にし、登録時にGeminiで例文を自動生成します。キー未設定時は生成待ちとし、設定後に補完します。単語帳から語句だけで追加し、Geminiで不足する読み・意味・例文を補完。Margin.同様に重複検知、固定、覚えていない、逆モード、一覧、カード反転・長押し・スワイプ・判定取り消しに対応。

## 論文
Crossref REST APIのジャーナル論文情報を検索。任意のCiNii ResearchアプリIDを設定するとCiNiiも検索。J-STAGEやCiNiiの公式検索リンクから確認・手動登録も可能。取得・確認済み抄録を使って、要約と教材テーマの関連を別々に生成。書誌情報だけでは論文の結論を生成しません。論文の掲載誌、著者、発行年およびDOI/原典リンクを表示。検索結果は査読済みを保証しません。
- [Crossref REST API](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)
- [CiNii Research OpenSearch](https://support.nii.ac.jp/ja/cir/r_opensearch)
- [Gemini API](https://ai.google.dev/gemini-api/docs)

APIキーはユーザーが自身の利用枠を確認し、必要な操作でだけ送信します。外部AIサービスの費用は保証しません。

## 設問と解答根拠
本文・問題・解答の複数ファイルはChatGPTに送り、JSONを取り込みます。問題は questions 配列に分け、非空欄問題は paragraph (1から)・quote（原文と完全一致）・occurrence を指定。問題ごとに本文で根拠を強調します。空欄問題は kind: blank, blanks: [{paragraph,marker,answer,occurrence}] を指定し、保存された原文を変えず表示時に補充します。補充箇所は普通の本文として表示し、位置が確認できない場合は自動で埋めません。

本文・問題・模範解答のChatGPT取り込み専用プロンプトは [PROMPT.md](PROMPT.md) に保存。アプリの「ChatGPT用プロンプトをコピー」からも利用できます。

アプリの初期テーマはライト。設定からダークまたは端末連動に切替できます。専用のPWAマニフェスト、ホーム画面アイコンを同梱。
