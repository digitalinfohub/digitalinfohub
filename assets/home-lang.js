/* Digital Infohub — homepage copy in the four priority languages.
   English is the default; Japanese, German and Korean replace the homepage's
   interface copy (navigation, hero, section headings, leads, buttons,
   newsletter, footer). Article and tool names stay in their own language
   because they are content.

   The switcher itself lives in the header (assets/site.js, window.DIH_LANG) and
   stores one key for the whole site, `dih_lang`; this file paints the homepage
   from that same choice and repaints whenever `dih:langchange` fires. */
(function () {
  'use strict';

  var KEY = 'dih_lang';
  var html = document.documentElement;

  /* ------------------------------------------------------------- copy tables
     Keys are CSS selectors. A string fills the first match; an array fills the
     matches in document order. Values are HTML so inline <b>/<em>/<span> keep
     their styling. */
  var COPY = {
    ja: {
      /* header + drawer */
      '.dih-nav a': { '/': 'ホーム', '/blog': 'ブログ', '/techtopics': '技術ガイド', '/software': 'ソフトウェア', '/games': 'ゲーム', '/vr': 'VR', '/coincompass': 'マーケット', '/app': 'その他' },
      '.dih-actions .dih-cta': '購読する',
      '.dih-drawer-grid a': ['ホーム', 'Digi', 'ブログ', '技術ガイド', 'ソフトウェア', 'テック製品', 'ゲーム', 'VR', 'マーケット', 'その他'],
      '.dih-drawer-sub a': ['📰 テックニュース', '🎯 テッククイズ', '⚡ ツール', '🥽 VRハブ', '🎯 VRゲーム', '🖼️ VR体験', '🧰 サービス', '⌨️ ターミナルモード', '📊 よく開くページ', '✉️ お問い合わせ'],
      '.dih-drawer-cta': '✉️ 購読する — 週1回のテック情報',
      '.dih-drawer-note': 'Digital Infohub · すべての人にテクノロジーを、すべての疑問にガイドを。',
      '.dih-ticker-label': '<span class="dih-dot"></span> ライブ',
      '.dih-ticker-more': 'マーケット →',
      '.home-jump a': ['🚀 ここから', '🧭 ハブを見る', '🥽 VR・AR', '📈 マーケット', '📰 ニュース', '📝 解説', '⌨️ ターミナル'],

      /* hero */
      '#heroLine1': 'デジタルの世界を、',
      '#dynamicBadge': '物理の世界に、デジタルの人生を',
      '#heroSubText': '独立系のテックメディアと無料の道具箱が、同じタブに。<b>35本のやさしいガイド</b>、60以上のブラウザツール、12の小さなゲーム、ライブ相場、そして<b>歩いて入れるVR</b>。インストールもアカウントも不要、ペイウォールもありません。',
      '.hero-stat span': ['わかりやすいガイド', '無料ツール', 'VR・空間', 'ペイウォール'],
      '#homeCommunity .dih-eyebrow': 'コミュニティ',
      '#commTitle': 'ここは<b>部屋</b>です、<em>拡声器ではありません</em>',
      '#homeCommunity .dih-section-head p': '他の訪問者のヒント・質問・制作物と、ライブのラウンジ。投稿ページとチャットに同期しています。どのみちアカウントも要りません。',
      '#homeCommunity .home-comm-actions a': ['何か共有する →', 'チャットを開く'],
      '#homeCommunity .home-comm-head b': ['最近の投稿', 'ライブラウンジ'],
      '#homeCommunity .home-comm-head a': ['すべての投稿 →', 'チャットに参加 →'],
      '#homeAnswer': '<b>ひと言で:</b> Digital Infohub は無料の独立系テックメディアであり、ブラウザの道具箱です。ガイドは技術の仕組みを平易な言葉で説明し、ツールは紙・写真・音楽・旅行といった日常の用事をタブの中で片づけられる形に変えます。ライブ相場とニュースが文脈を添え、3D と AR は、出かける前に空間を確かめられるようにします。ダウンロードもアカウントも不要です。 <span class="hero-updated">最終更新 <time datetime="2026-12-04">2026年12月4日</time></span>',

      /* about */
      /* the bridge */
      '#homeBridge .dih-eyebrow': '橋渡し',
      '#bridgeTitle': '物理の毎日に、<em>動くデジタルの分身を。</em>',
      '.bridge-lead': 'Digital Infohub は、あなたがすでに生きている2つの世界をつなぐ橋です。机の上の請求書、写真の入った箱、頭に浮かんだメロディ、授業のノート、ずっと計画している旅 — どれにもデジタルの相方がいます。このサイトは、その相方をいま開いているブラウザの中に作ります。見るだけのコピーではなく、実際に使うデジタルのほうを。',
      '.bridge-labels span:first-child': '物理の世界で',
      '.bridge-labels span:last-child': 'デジタルの世界で',
      '.bridge-pillar b': ['インストール不要', 'アップロード不要', '支払い不要'],
      '.bridge-pillar small': ['どのツールも、開いているタブの中で動きます', 'ファイルはあなたの端末から出ません', 'アカウントもメールもペイウォールもなし'],
      '.bridge-phys b': ['紙の請求書', '写真の箱', '頭の中のメロディ', '授業のノート', '紙に描いた旅', '美術館のチケット'],
      '.bridge-phys small': ['複写伝票とファイル棚', 'プリント、ネガ、引き出し', '口ずさんで、忘れてしまう', '余白とマーカーと推測', '印刷した地図と為替の計算', 'ひとつの午後、ひとつの街'],
      '.bridge-digi b': ['請求書メーカー', 'レイヤー対応フォトエディタ', 'MIDIシーケンサー', '35本のやさしいガイド', 'たび組トラベルプランナー', '歩いて入れるVR美術館'],
      '.bridge-digi small': ['明細と1つの税率、印刷またはPDF保存', 'レイヤー、12種の合成モード、PNG書き出し', 'ピアノロールとBPM、DAWで開ける.mid', '用語を、出会う順番で解説', '円予算、為替レート、持ち物リスト', 'Artify Space、ヘッドセット不要'],
      '.bridge-quote': '“物理の世界は、なくならない。<span>二重になる。</span>”',
      '.bridge-note': '人生はひとつ、世界はふたつ。デジタルの半分も、あなたと同じだけ働くべきです。一度だけ訪れるメタバースではなく、書類にも写真にも音楽にも疑問にも、毎週使うデジタルの生活を。',
      '.bridge-actions a': ['道具箱からはじめる <span aria-hidden="true">→</span>', '美術館に入ってみる'],

      /* straight answers */
      '#homeFaq .dih-eyebrow': '率直な答え',
      '#faqTitle': 'ここは何か、<em>平易な言葉で</em>',
      '.faq-lead': '長くとどまる前に、みんなが聞く5つの質問。売り文句のない答えです。',
      '.faq-item summary': ['Digital Infohub とは何ですか？', '本当に全部無料ですか？', 'ファイルをアップロードする必要はありますか？', '誰のためのサイトですか？', '5分で何ができますか？'],
      '.faq-item p': [
        'Digital Infohub は、日常の物理的なものを動くデジタルの相方に変える、無料の独立系サイトです。紙の請求書は採番されたPDFに、写真の箱はレイヤー編集に、CDの棚は音楽スタジオに、人に聞くような疑問は平易なガイドに、計画中の旅は円の予算になります。すべてブラウザの中で、インストールもアップロードもありません。',
        'はい。ガイド、ツール、ゲーム、VRの部屋はすべて無料で、アカウントもメールもカードも不要です。サイトは購読ではなく広告で支えられており、ペイウォールのページはありません。',
        'いいえ。ツールはブラウザの中で動くよう作られているので、請求書も写真も音声も書類も端末から出ません。アップロードの手順も、サーバー上のコピーもありません。',
        'テクノロジーに率直な答えを求める人すべてに。初めてノートPCを開く人、今日請求書や履歴書が必要な人、専門用語なしでAIや半導体を理解したい人に。',
        '請求書や履歴書を作る、画像を圧縮する、円で旅の予算を組む、2分のゲームで遊ぶ、ずっと聞いている用語を1本のガイドで読む。'
      ],

      '#homeAbout .dih-eyebrow': 'これは何か',
      '#aboutTitle': 'テックメディアと道具箱が、<em>ひとつのタブに。</em>',
      '#homeAbout .about-copy p': [
        'Digital Infohub は、テクノロジーについて率直な答えがほしい人のための独立系サイトです。それが何で、いくらかかり、時間をかける価値があるのか。ガイドは前提知識なしで読めます。ツールは、いまお使いのブラウザで動きます。登録を求めるものはありません。',
        'ひとりのデザイナーが作り、維持しています。購読ではなく広告で支えられているので、初めてノートPCを開く人にも、月曜にソフトを出荷する人にも、同じページが開かれています。'
      ],
      '.about-actions a': ['35本のガイドを見る →', '道具箱を開く', 'このサイトの作り方 →'],
      '.about-do-label': 'ここに来る理由は、主に6つ',
      '.about-row b': ['理解する', '仕事を終わらせる', '2分だけ休む', 'VR・ARに入る', '質問する', '価格を見る'],
      '.about-row small': [
        'AI・半導体・セキュリティ・クラウドを、専門用語なしで。',
        '請求書、履歴書、ローン返済、単位変換 — 無料ツール60以上。',
        '小さなゲームが12本。キーボードでも指先でも、ダウンロードなし。',
        'VRゲーム3本と歩いて入れる美術館。ヘッドセットはなくても。',
        'Digi が自分の言葉で答え、然るべきガイドへ案内します。',
        '株と暗号資産を、チャートの壁ではなく平易な要約で。'
      ],

      /* paths */
      '#homePaths .dih-eyebrow': '進み方を選ぶ',
      '#pathsTitle': 'はじめてですか、それとも<em>深くまで?</em>',
      '#homePaths .chapter-copy > p': '入口は2つ。どちらも同じライブラリを使い、違うのは「どこまで知っている前提か」です。',
      '#homePaths .dih-view-all': 'すべてのページを見る →',
      '#homePaths figcaption': '<b>ライブラリはひとつ、速さは2通り。</b> 上に平易な答え、下に詳しい話。',
      '.path-tag': ['テックは初めて', 'テックに慣れている'],
      '.path-card h3': ['配線より、言葉から。', '前置きは飛ばして、先端へ。'],
      '.path-card > p': [
        'ここでは前提知識を求めません。各ガイドは、人が実際に検索する問いから始まり、用語をその場で説明し、最後に「ではどうするか」で終わります。10分読むほうが、午後じゅう掲示板を追うより役に立ちます。',
        'モデル、ファブ、CDN が何かはご存じのはず。ここにあるのは、ベンダーの化粧を落とした深さです。何が変わり、いくらかかり、月曜の朝にどう動くか。'
      ],
      '.path-list li b': ['技術ガイド、ゼロから', 'オンラインで身を守る', '有料アプリの代わりになるツール', 'ターミナルモード', 'ノイズのないマーケット', 'クリエイティブスタジオ'],
      '.path-list li span': [
        '35本の解説: AIとは何か、なぜ半導体が価格を決めるのか、詐欺はどう届くのか。',
        'パスキー、セッション管理、アカウント乗っ取りを防ぐ2つの習慣。',
        '請求書、履歴書、ローン返済、変換 — 無料、タブの中で、アップロードなし。',
        'サイト全体を操作するシェル — ls、cd、cat、top、ask。キーボードでハブを動かす。',
        'ライブ価格と、ローソク足だけではない文脈付きのデイリーブリーフ。',
        'かつてサブスクが必要だった15のブラウザアプリ。スペクトログラム音楽、本物のMIDI書き出し、レイヤー写真編集。'
      ],
      '.path-actions a': ['最初のガイドを読む', 'ツールを試す', 'ターミナルを開く', '今日の分析を読む'],

      /* banner */
      '.hub-slide-tag': ['新着 · 日本デスク', 'ピクセルパレス', 'ターミナルモード'],
      '.hub-slide-copy h2': ['たび組 — 海外旅行を、円で計画する。', '12の小さなゲーム。2分の休憩。', 'Linux のようにハブを見る。'],
      '.hub-slide-copy p': [
        '予算、円安の実費、航空券の相場、ホテル価格、英語圏8カ国の詰め込みチェックリスト。',
        'Block Defender、Neon Horizon、Perfect Pour、Snake、2048 など12本。それぞれ独立したページで、キーボードでも指でも遊べます。',
        'ブラウザの中のシェル — <code>ls</code>、<code>cd</code>、<code>cat</code>、<code>top</code>、<code>ask</code>。<code>help</code> と打てば、キーボードだけでサイト全体を探せます。'
      ],
      '.hub-slide-cta': ['たび組を開く →', 'アーケードへ →', 'ターミナルを開く →'],

      /* most opened */
      '#homeInterest .dih-eyebrow': '注目ページ',
      '#interestTitle': 'よく開かれているページ',
      '#homeInterest .dih-section-head p': 'この端末で開いたページ順。初めてなら、よく使われる入口を表示します。',
      '#homeInterest .dih-view-all': '一覧を見る →',

      /* promo bands */
      '.promo-eyebrow': ['<i></i> クリエイティブスタジオ · 公開中', '<i></i> ピクセルパレス', '<i></i> VR・AR · 新着'],
      '#studioBandTitle': 'かつて<span>サブスク</span>が必要だったソフト',
      '#arcadeBandTitle': '12本のゲーム。<span>ダウンロードはゼロ。</span>',
      '#vrBandTitle': 'スクロールするだけにしない。<span>中に入ろう。</span>',
      '#creativeStudio .promo-head p': '新しいブラウザアプリ15本。スペクトログラムに音楽を描き、MIDIを組んで本物の .mid を書き出し、写真をレイヤーで編集し、コマ送りでアニメーション。画像フォルダの圧縮も、favicon一式の生成も。無料・プライベート・インストール不要。',
      '.arcade .promo-head p': 'Block Defender、Neon Horizon、Perfect Pour を筆頭に、12台のアーケード。キーボードでもマウスでも指でも動きます。2分の休憩、アカウントなし、インストールなし。',
      '.vr-band .promo-head p': 'ブラウザゲーム3本と、歩いて入れる美術館1つ。VR・AR・通常の3Dで動きます。ヘッドセットがあればそれで、なければポケットのスマホで、あるいは今お使いのノートPCで。インストールも登録も不要です。',
      '.promo-actions a': ['新しい15本を見る →', 'すべてのカテゴリを見る', 'ドラムマシン', 'アーケードへ →', 'タイピング速度を測る', 'VRハブを開く →', 'VRゲーム', 'VR体験'],

      /* explore */
      '#homeExplore .dih-eyebrow': 'ハブの全体',
      '#exploreTitle': '7つの部屋、<em>1ページ</em>',
      '#homeExplore .chapter-copy > p': '終わらないスクロールなしで、ハブ全体を。部屋を選び、4〜5個見て、次へ。',
      '#homeExplore .dih-view-all': '道具箱を開く →',
      '#homeExplore figcaption': '<b>7つのタブ、それぞれ数点のピック。</b> ガイド、ツール、ゲーム、VR、マーケット、ニュース、ブログ。',
      '.hub-tab': ['🎮 ゲーム', '🥽 VR・AR', '🛠️ ソフトウェア', '🧠 ガイド', '📈 マーケット', '📰 ニュース', '📝 ブログ'],

      /* markets + news */
      '#marketPulse .dih-eyebrow': 'マーケットパルス',
      '#pulseTitle': 'ライブ価格を、ノイズなしで',
      '#marketPulse .dih-view-all': '開く →',
      '.pulse-note': '遅延した価格 · 投資助言ではありません',
      '#homeNews .dih-eyebrow': 'ライブデスク',
      '#homeNewsTitle': '新しいテックニュース',
      '#homeNews .dih-view-all': 'すべてのニュース →',

      /* briefing */
      '#homeBriefing .dih-eyebrow': '今日のブリーフィング',
      '#briefingTitle': 'いまテックを動かしている話',
      '#homeBriefing .dih-section-head p': '読むだけでなく、動く必要がある人のための分析。',
      '#homeBriefing .dih-view-all': 'すべての記事 →',

      /* newsletter + more */
      '#homeApp .dih-eyebrow': '近くに',
      '#newsletterTitle': '週1通のメール。ハブをポケットに。',
      '#homeApp > div > p': 'ホーム画面に保存すれば、ガイドとツールがオフラインでも。週1回のブリーフをメールで受け取ることも。どちらも無料です。',
      '#pwaInstall': 'アプリを入れる',
      '#homeApp .dih-btn-primary': '無料で購読 →',
      '.dih-explore > .dih-eyebrow': 'さらに見る',
      '.home-more-links a': ['⌨️ ターミナルモード', '🛠️ ソフトウェア', '🎮 ピクセルパレス', '🥽 VR・AR', '💻 テック製品', '📰 ニュース', '✉️ ニュースレター'],

      /* footer */
      '.dih-footer-brand > p': 'すべての人のための独立系テックハブ。AIリサーチ、相場の動き、実用的なガイド、無料ツール、そしてAIガイドのDigi。',
      '.dih-footer-brand .dih-pill': '<span class="dih-dot"></span> 毎日更新',
      '.dih-footer-col h3': ['探す', '会社', '一歩先へ'],
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': 'ブログと分析', '/techtopics': '技術ガイド', '/software': 'ソフトとツール', '/terminal': 'ターミナルモード', '/techproducts': 'テック製品', '/games': 'ピクセルパレス', '/vr': 'VR・AR', '/digi': 'Digi AIガイド', '/news': 'ライブニュース', '/quiz': 'テッククイズ', '/about': '私たちについて', '/services': 'サービス', '/advertise': '広告掲載', '/coincompass': 'CoinCompass', '/privacy-policy': 'プライバシー' },
      '.dih-footer-cta p': '週1通のメール。本当に大事なAI・相場・ソフトの話。',
      '.dih-footer-cta .dih-btn': '無料で購読',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · 独立系テクノロジーメディア',
      '.dih-footer-bottom nav a': { '/blog': 'ブログ', '/techtopics': 'ガイド', '/software': 'ツール', '/contact': 'お問い合わせ', '/terminal': 'ターミナル', '/vr': 'VR', '/sitemap.xml': 'サイトマップ' }
    },

    de: {
      '.dih-nav a': { '/': 'Start', '/blog': 'Blog', '/techtopics': 'Tech-Themen', '/software': 'Software', '/games': 'Spiele', '/vr': 'VR', '/coincompass': 'Märkte', '/app': 'Mehr' },
      '.dih-actions .dih-cta': 'Abonnieren',
      '.dih-drawer-grid a': ['Start', 'Digi', 'Blog', 'Tech-Themen', 'Software', 'Tech-Produkte', 'Spiele', 'VR', 'Märkte', 'Mehr'],
      '.dih-drawer-sub a': ['📰 Tech-News', '🎯 Tech-Quiz', '⚡ Werkzeuge', '🥽 VR-Hub', '🎯 VR-Spiele', '🖼️ VR-Erlebnisse', '🧰 Leistungen', '⌨️ Terminalmodus', '📊 Meistgeöffnete Seiten', '✉️ Kontakt'],
      '.dih-drawer-cta': '✉️ Abonnieren — Tech-Intel jede Woche',
      '.dih-drawer-note': 'Digital Infohub · Technik für alle, mit einer Antwort auf jede Frage.',
      '.dih-ticker-label': '<span class="dih-dot"></span> Live',
      '.dih-ticker-more': 'Märkte →',

      '#heroLine1': 'Die digitale Welt,',
      '#dynamicBadge': 'Die physische Welt, mit einem digitalen Leben',
      '#heroSubText': 'Ein unabhängiges Tech-Magazin und ein kostenloser Werkzeugkasten im selben Tab: <b>35 verständliche Leitfäden</b>, über 60 Browser-Werkzeuge, zwölf kleine Spiele, Live-Märkte und <b>VR, in die Sie hineingehen können</b>. Nichts zu installieren, kein Konto, keine Paywall.',
      '.hero-stat span': ['Klare Leitfäden', 'Kostenlose Tools', 'VR-Spiele & Räume', 'Paywalls'],
      '#homeCommunity .dih-eyebrow': 'Community',
      '#commTitle': 'Der Hub ist ein <b>Raum</b>, <em>kein Megafon</em>',
      '#homeCommunity .dih-section-head p': 'Tipps, Fragen und Projekte anderer Besucher plus die Live-Lounge — synchron mit der Beitragsseite und dem Chat. Dafür ist kein Konto nötig.',
      '#homeCommunity .home-comm-actions a': ['Etwas teilen →', 'Chat öffnen'],
      '#homeCommunity .home-comm-head b': ['Neueste Beiträge', 'Live-Lounge'],
      '#homeCommunity .home-comm-head a': ['Alle Beiträge →', 'Chat beitreten →'],
      '#homeAnswer': '<b>Kurz gesagt:</b> Digital Infohub ist eine kostenlose, unabhängige Tech-Publikation und ein Werkzeugkasten für den Browser. Die Leitfäden erklären Technik in Alltagssprache, die Werkzeuge machen Papierkram, Fotos, Musik und Reiseplanung direkt im Tab erledigbar, Live-Märkte und News liefern den Kontext, und die 3D- und AR-Teile lassen Sie einen Raum ansehen, bevor Sie sich festlegen — ohne Downloads, ohne Konto. <span class="hero-updated">Zuletzt aktualisiert <time datetime="2026-12-04">4. Dezember 2026</time></span>',

      '#homeBridge .dih-eyebrow': 'Die Brücke',
      '#bridgeTitle': 'Ihr Alltag, <em>mit einem nutzbaren digitalen Gegenstück.</em>',
      '.bridge-lead': 'Digital Infohub ist die Brücke zwischen den zwei Welten, in denen Sie ohnehin leben. Die Rechnung auf dem Schreibtisch, die Schachtel mit Fotos, die Melodie im Kopf, die Notizen aus dem Kurs, die Reise, die Sie seit Wochen planen — alles davon hat eine digitale Fassung. Diese Seite baut sie in dem Browser, den Sie schon offen haben. Kein Abbild zum Anschauen, sondern die Fassung, die Sie benutzen.',
      '.bridge-labels span:first-child': 'In der physischen Welt',
      '.bridge-labels span:last-child': 'In der digitalen',
      '.bridge-pillar b': ['Nichts zu installieren', 'Nichts hochgeladen', 'Nichts zu bezahlen'],
      '.bridge-pillar small': ['jedes Werkzeug läuft im offenen Tab', 'Ihre Dateien bleiben auf Ihrem Gerät', 'kein Konto, keine E-Mail, keine Paywall'],
      '.bridge-phys b': ['Eine Papierrechnung', 'Eine Schachtel Fotos', 'Eine Melodie im Kopf', 'Ein Stapel Notizen', 'Eine Reise auf Papier', 'Ein Museumsticket'],
      '.bridge-phys small': ['Durchschlag und Aktenordner', 'Abzüge, Negative, eine Schublade', 'Einmal gesummt, dann vergessen', 'Randnotizen und Textmarker', 'Ausdrucke und Währungsrechnen', 'Ein Nachmittag, eine Stadt'],
      '.bridge-digi b': ['Rechnungsgenerator', 'Foto-Editor mit Ebenen', 'MIDI-Sequenzer', '35 Leitfäden in Alltagssprache', 'たび組 Reiseplaner', 'VR-Museum zum Hineingehen'],
      '.bridge-digi small': ['Positionen, ein Steuersatz, drucken oder als PDF speichern', 'Ebenen, 12 Mischmodi, PNG-Export', 'Klavierrolle, BPM, eine .mid für jede DAW', 'Die Begriffe, in der Reihenfolge, in der sie auftauchen', 'Yen-Budget, Wechselkurs, Packliste', 'Artify Space, Headset optional'],
      '.bridge-quote': '„Die physische Welt verschwindet nicht. <span>Sie bekommt eine zweite Fassung.</span>“',
      '.bridge-note': 'Ein Leben, zwei Welten — und die digitale Hälfte sollte genauso arbeiten wie Sie. Kein Metaversum für einen Besuch, sondern ein digitales Leben, das Sie wirklich nutzen: für die Papiere, die Fotos, die Musik und die Fragen.',
      '.bridge-actions a': ['Mit dem Werkzeugkasten starten <span aria-hidden="true">→</span>', 'Das Museum betreten'],

      '#homeFaq .dih-eyebrow': 'Klare Antworten',
      '#faqTitle': 'Was das hier ist, <em>in einfachen Worten</em>',
      '.faq-lead': 'Die fünf Fragen, die vor dem Bleiben kommen. Antworten ohne Marketing.',
      '.faq-item summary': ['Was ist Digital Infohub?', 'Ist wirklich alles kostenlos?', 'Muss ich meine Dateien hochladen?', 'Für wen ist das gedacht?', 'Was kann ich in fünf Minuten tun?'],
      '.faq-item p': [
        'Digital Infohub ist eine kostenlose, unabhängige Seite, die den Dingen des Alltags eine nutzbare digitale Fassung gibt. Aus einer Papierrechnung wird eine nummerierte PDF, aus einer Schachtel Fotos ein Editor mit Ebenen, aus einem Regal voller CDs ein Musikstudio, aus einer Frage, die Sie einem Menschen stellen würden, ein Leitfaden in Alltagssprache, und aus einer geplanten Reise ein Yen-Budget — alles im Browser, ohne Installation und ohne Upload.',
        'Ja. Jeder Leitfaden, jedes Werkzeug, jedes Spiel und jeder VR-Raum ist kostenlos und braucht weder Konto noch E-Mail oder Karte. Die Seite finanziert sich über Werbung statt über Abos, und keine Seite liegt hinter einer Paywall.',
        'Nein. Die Werkzeuge laufen im Browser, deshalb bleiben Rechnungen, Fotos, Audio und Dokumente auf Ihrem Gerät. Es gibt keinen Upload-Schritt und keine Kopie auf einem Server.',
        'Für alle, die eine klare Antwort auf eine Technikfrage wollen: jemand, der den ersten Laptop öffnet, ein Profi, der heute eine Rechnung oder einen japanischen Lebenslauf braucht, oder ein Leser, der KI und Chips ohne Fachchinesisch verstehen möchte.',
        'Eine Rechnung oder einen japanischen Lebenslauf erstellen, ein Bild komprimieren, ein Reisebudget in Yen planen, zwei Minuten spielen oder einen Leitfaden lesen, der einen Begriff erklärt, den Sie ständig hören.'
      ],

      '#homeAbout .dih-eyebrow': 'Was das ist',
      '#aboutTitle': 'Ein Tech-Magazin und ein Werkzeugkasten, <em>in einem Tab.</em>',
      '#homeAbout .about-copy p': [
        'Digital Infohub ist eine unabhängige Seite für alle, die eine klare Antwort auf eine Technikfrage wollen: was es ist, was es kostet und ob es Ihre Zeit wert ist. Die Leitfäden setzen nichts voraus. Die Werkzeuge laufen in Ihrem Browser. Nichts hier verlangt eine Anmeldung.',
        'Die Seite wird von einem Designer gebaut und gepflegt und über Werbung statt über Abos finanziert. Deshalb sehen jemand mit dem ersten Laptop und jemand, der am Montag Software ausliefert, dieselben Seiten.'
      ],
      '.about-actions a': ['Die 35 Leitfäden ansehen <span aria-hidden="true">→</span>', 'Werkzeugkasten öffnen', 'Wie die Seite gebaut ist <span aria-hidden="true">→</span>'],
      '.about-do-label': 'Sechs Gründe, hierher zu kommen',
      '.about-row b': ['Etwas verstehen', 'Eine Aufgabe erledigen', 'Zwei Minuten Pause', 'In VR oder AR gehen', 'Eine Frage stellen', 'Preise prüfen'],
      '.about-row small': [
        'KI, Chips, Sicherheit und Cloud, ohne Fachchinesisch.',
        'Rechnung, Lebenslauf, Kreditrate, Einheiten — über 60 kostenlose Werkzeuge.',
        'Zwölf kleine Spiele, mit Tastatur oder Daumen, ohne Download.',
        'Drei VR-Spiele und ein Museum zum Hineingehen, Headset optional.',
        'Digi antwortet in Ihren Worten und führt Sie zum passenden Leitfaden.',
        'Aktien und Krypto mit einer klaren Zusammenfassung statt einer Chartwand.'
      ],

      '#homePaths .dih-eyebrow': 'Wählen Sie einen Weg',
      '#pathsTitle': 'Neu in der Technik oder <em>schon tief drin?</em>',
      '#homePaths .chapter-copy > p': 'Zwei kuratierte Einstiege aus derselben Bibliothek — der Unterschied ist, wie viel Vorwissen sie voraussetzen.',
      '#homePaths .dih-view-all': 'Alle Seiten ansehen →',
      '#homePaths figcaption': '<b>Eine Bibliothek, zwei Geschwindigkeiten.</b> Oben die klare Antwort, darunter die Details.',
      '.path-tag': ['Neu in der Technik', 'Technik-vertraut'],
      '.path-card h3': ['Mit den Wörtern anfangen, nicht mit der Verkabelung.', 'Den Einstieg überspringen. Zu den Rändern gehen.'],
      '.path-card > p': [
        'Nichts hier setzt Vorwissen voraus. Jeder Leitfaden beginnt mit der Frage, die Menschen wirklich suchen, erklärt die Begriffe unterwegs und endet damit, was zu tun ist — zehn Minuten Lesen schlagen einen Nachmittag im Forum.',
        'Sie wissen bereits, was ein Modell, ein Werk und ein CDN sind. Hier bekommen Sie Tiefe ohne Verkaufsprosa: was sich geändert hat, was es kostet und was am Montagmorgen zu tun ist.'
      ],
      '.path-list li b': ['Tech-Themen von null', 'Sicher online bleiben', 'Werkzeuge statt Abo-Apps', 'Terminalmodus', 'Märkte ohne Lärm', 'Creative Studio'],
      '.path-list li span': [
        '35 Erklärungen: was KI wirklich ist, warum Chips die Preise bestimmen, wie ein Betrug in Ihren Posteingang kommt.',
        'Passkeys, Sitzungshygiene und die zwei Gewohnheiten, die die meisten Kontoübernahmen stoppen.',
        'Rechnung, Lebenslauf, Kreditrate, Umrechnung — kostenlos, im Tab, nichts hochgeladen.',
        'Eine echte Shell über die ganze Seite — ls, cd, cat, top, ask. Steuern Sie den Hub per Tastatur.',
        'Live-Kurse und ein tägliches Briefing mit Kontext, nicht nur Kerzen.',
        'Fünfzehn Browser-Apps, für die früher ein Abo nötig war: Spektrogramm-Musik, echter MIDI-Export, Foto-Ebenen.'
      ],
      '.path-actions a': ['Ersten Leitfaden lesen', 'Ein Werkzeug testen', 'Terminal öffnen', 'Die Analyse von heute lesen'],

      '.hub-slide-tag': ['Neu · Japan-Desk', 'Pixel Palace', 'Terminalmodus'],
      '.hub-slide-copy h2': ['たび組 — eine Reise ins Ausland, in Yen gerechnet.', 'Zwölf kleine Spiele. Pausen von zwei Minuten.', 'Die Seite wie Linux durchsuchen.'],
      '.hub-slide-copy p': [
        'Budget, die realen Kosten eines schwachen Yen, Flugpreis-Benchmarks, Hotelpreise und eine dichte Checkliste für acht englischsprachige Länder.',
        'Block Defender, Neon Horizon, Perfect Pour, Snake, 2048 und mehr — zwölf Spiele, jedes auf einer eigenen Seite, mit Tastatur oder Daumen spielbar.',
        'Eine echte Shell im Browser — <code>ls</code>, <code>cd</code>, <code>cat</code>, <code>top</code>, <code>ask</code>. Tippen Sie <code>help</code> und erkunden Sie die Seite von der Tastatur aus.'
      ],
      '.hub-slide-cta': ['たび組 öffnen →', 'Zur Spielhalle →', 'Terminal öffnen →'],

      '#homeInterest .dih-eyebrow': 'Empfohlene Seiten',
      '#interestTitle': 'Am häufigsten geöffnet',
      '#homeInterest .dih-section-head p': 'Sortiert nach dem, was Sie auf diesem Gerät öffnen — mit den üblichen Einstiegen, wenn Sie neu sind.',
      '#homeInterest .dih-view-all': 'Ganze Liste →',

      '.promo-eyebrow': ['<i></i> Creative Studio · neu', '<i></i> Pixel Palace', '<i></i> VR & AR · neu'],
      '#studioBandTitle': 'Software, für die früher ein <span>Abo</span> nötig war',
      '#arcadeBandTitle': 'Zwölf Spiele. <span>Null Downloads.</span>',
      '#vrBandTitle': 'Praktische Verbindung statt Flucht: <span>3D direkt im Browser.</span>',
      '#creativeStudio .promo-head p': 'Fünfzehn neue Browser-Apps: Musik auf einem Spektrogramm zeichnen, MIDI sequenzieren und eine echte .mid exportieren, Fotos in Ebenen bearbeiten, Bild für Bild animieren, einen ganzen Ordner Bilder komprimieren und ein komplettes Favicon-Set erzeugen. Kostenlos, privat, nichts zu installieren.',
      '.arcade .promo-head p': 'Block Defender, Neon Horizon und Perfect Pour führen eine Spielhalle mit zwölf Automaten an, die mit Tastatur, Maus oder Daumen läuft. Pausen von zwei Minuten, keine Konten, keine Installation.',
      '.vr-band .promo-head p': 'Interaktive 3D-Räume, AR-Vorschauen und drei Spiele, die im Browser laufen — auf dem Desktop, dem Handy oder im Headset. Kein Download, kein Konto. Sie öffnen eine Werkstatt, einen Grundriss oder eine Ausstellung so, wie Sie heute eine Webseite öffnen.',
      '.promo-actions a': ['Alle 15 neuen Apps ansehen →', 'Alle Kategorien', 'Drum Machine', 'Zur Spielhalle →', 'Tippgeschwindigkeit testen', 'VR-Hub öffnen →', 'VR-Spiele', 'VR-Erlebnisse'],

      '#homeExplore .dih-eyebrow': 'Der ganze Hub',
      '#exploreTitle': 'Sieben Räume, <em>eine Seite</em>',
      '#homeExplore .chapter-copy > p': 'Der ganze Hub ohne endloses Scrollen. Raum wählen, vier oder fünf Dinge ansehen, weitergehen.',
      '#homeExplore .dih-view-all': 'Werkzeugkasten öffnen →',
      '#homeExplore figcaption': '<b>Sieben Tabs, je ein paar Empfehlungen.</b> Leitfäden, Werkzeuge, Spiele, VR, Märkte, News, Blog.',
      '.hub-tab': ['🎮 Spiele', '🥽 VR & AR', '🛠️ Software', '🧠 Leitfäden', '📈 Märkte', '📰 News', '📝 Blog'],

      '#marketPulse .dih-eyebrow': 'Marktpuls',
      '#pulseTitle': 'Live-Kurse, kein Lärm',
      '#marketPulse .dih-view-all': 'Öffnen →',
      '.pulse-note': 'Verzögerte Kurse · keine Anlageberatung',
      '#homeNews .dih-eyebrow': 'Live-Desk',
      '#homeNewsTitle': 'Frische Tech-News',
      '#homeNews .dih-view-all': 'Alle News →',

      '#homeBriefing .dih-eyebrow': 'Das Briefing von heute',
      '#briefingTitle': 'Die Geschichten, die Technik gerade bewegen',
      '#homeBriefing .dih-section-head p': 'Analyse für alle, die danach handeln müssen — nicht nur lesen.',
      '#homeBriefing .dih-view-all': 'Alle Artikel →',

      '#homeApp .dih-eyebrow': 'Bleiben Sie nah',
      '#newsletterTitle': 'Eine E-Mail pro Woche. Der Hub in Ihrer Tasche.',
      '#homeApp > div > p': 'Legen Sie die Seite auf den Startbildschirm für Leitfäden und Werkzeuge offline, oder holen Sie sich das Wochenbriefing per E-Mail. Beides kostenlos.',
      '#pwaInstall': 'App installieren',
      '#homeApp .dih-btn-primary': 'Kostenlos abonnieren →',

      '.dih-footer-brand > p': 'Der unabhängige Tech-Hub für alle: KI-Forschung, Marktbewegungen, praktische Leitfäden, kostenlose Werkzeuge und Digi, Ihr KI-Guide.',
      '.dih-footer-brand .dih-pill': '<span class="dih-dot"></span> Täglich aktualisiert',
      '.dih-footer-col h3': ['Entdecken', 'Unternehmen', 'Voraus bleiben'],
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': 'Blog & Analyse', '/techtopics': 'Tech-Themen', '/software': 'Software & Werkzeuge', '/terminal': 'Terminalmodus', '/techproducts': 'Tech-Produkte', '/games': 'Pixel Palace', '/vr': 'VR & AR', '/digi': 'Digi KI-Guide', '/news': 'Live-Tech-News', '/quiz': 'Tech-Quiz', '/about': 'Über uns', '/services': 'Leistungen', '/advertise': 'Werbung', '/coincompass': 'CoinCompass', '/privacy-policy': 'Datenschutz' },
      '.dih-footer-cta p': 'Eine E-Mail pro Woche: die KI-, Markt- und Software-Geschichten, die wirklich zählen.',
      '.dih-footer-cta .dih-btn': 'Kostenlos abonnieren',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · Unabhängige Technikpublikation',
      '.dih-footer-bottom nav a': { '/blog': 'Blog', '/techtopics': 'Leitfäden', '/software': 'Werkzeuge', '/contact': 'Kontakt', '/terminal': 'Terminal', '/vr': 'VR', '/sitemap.xml': 'Sitemap' }
    },
    ko: {
      '.dih-nav a': { '/': '홈', '/blog': '블로그', '/techtopics': '기술 가이드', '/software': '소프트웨어', '/games': '게임', '/vr': 'VR', '/coincompass': '마켓', '/app': '더보기' },
      '.dih-actions .dih-cta': '구독',
      '.dih-drawer-grid a': ['홈', 'Digi', '블로그', '기술 가이드', '소프트웨어', '테크 제품', '게임', 'VR', '마켓', '더보기'],
      '.dih-drawer-sub a': ['📰 테크 뉴스', '🎯 테크 퀴즈', '⚡ 도구', '🥽 VR 허브', '🎯 VR 게임', '🖼️ VR 체험', '🧰 서비스', '⌨️ 터미널 모드', '📊 자주 연 페이지', '✉️ 문의'],
      '.dih-drawer-cta': '✉️ 구독 — 매주 테크 인텔',
      '.dih-drawer-note': 'Digital Infohub · 모두를 위한 기술, 모든 질문에 가이드 하나.',
      '.dih-ticker-label': '<span class="dih-dot"></span> 실시간',
      '.dih-ticker-more': '마켓 →',

      '#heroLine1': '디지털 세상을,',
      '#dynamicBadge': '일상의 물건에 디지털 짝을',
      '#heroSubText': '독립 테크 매체와 무료 도구함이 같은 탭에 있습니다. <b>쉬운 가이드 35편</b>, 브라우저 도구 60개 이상, 작은 게임 12개, 실시간 시세, 그리고 <b>걸어 들어가는 VR</b>. 설치도 계정도 유료 결제도 없습니다.',
      '.hero-stat span': ['쉬운 가이드', '무료 도구', 'VR 게임·공간', '유료 장벽'],
      '#homeCommunity .dih-eyebrow': '커뮤니티',
      '#commTitle': '여기는 <b>방</b>이지, <em>확성기가 아닙니다</em>',
      '#homeCommunity .dih-section-head p': '다른 방문자의 팁·질문·프로젝트와 라이브 라운지. 글쓰기 페이지와 채팅에 그대로 동기화됩니다. 어디에도 계정이 필요 없습니다.',
      '#homeCommunity .home-comm-actions a': ['무언가 공유하기 →', '채팅 열기'],
      '#homeCommunity .home-comm-head b': ['최근 글', '라이브 라운지'],
      '#homeCommunity .home-comm-head a': ['모든 글 →', '채팅 참여 →'],
      '#homeAnswer': '<b>한 줄 요약:</b> Digital Infohub는 무료 독립 테크 매체이자 브라우저 도구함입니다. 가이드는 기술의 원리를 쉬운 말로 설명하고, 도구는 종이 서류·사진·음악·여행 같은 일상 일을 탭 안에서 끝낼 수 있게 바꿉니다. 실시간 시세와 뉴스가 맥락을 더하고, 3D와 AR은 결정하기 전에 공간을 미리 살펴보게 합니다. 다운로드도 계정도 필요 없습니다. <span class="hero-updated">마지막 업데이트 <time datetime="2026-12-04">2026년 12월 4일</time></span>',

      '#homeBridge .dih-eyebrow': '다리',
      '#bridgeTitle': '일상의 물건에, <em>실제로 쓰는 디지털 짝을.</em>',
      '.bridge-lead': 'Digital Infohub는 이미 살고 있는 두 세계를 잇는 다리입니다. 책상 위의 청구서, 사진이 담긴 상자, 머릿속 멜로디, 수업 노트, 계속 계획만 하는 여행 — 모두에게 디지털 짝이 있습니다. 이 사이트는 그 짝을 이미 열어 둔 브라우저 안에서 만듭니다. 바라보는 사본이 아니라 실제로 쓰는 쪽입니다.',
      '.bridge-labels span:first-child': '물리 세계에서',
      '.bridge-labels span:last-child': '디지털 세계에서',
      '.bridge-pillar b': ['설치 없음', '업로드 없음', '결제 없음'],
      '.bridge-pillar small': ['모든 도구가 열린 탭 안에서 실행됩니다', '파일은 기기에 그대로 남습니다', '계정도 이메일도 유료 결제도 없습니다'],
      '.bridge-phys b': ['종이 청구서', '사진 상자', '머릿속 멜로디', '노트 더미', '종이에 그린 여행', '미술관 티켓'],
      '.bridge-phys small': ['복사본과 서류함', '인화, 네거티브, 서랍', '한 번 흥얼대고 잊어버림', '여백, 형광펜, 추측', '출력물과 환율 계산', '한나절, 한 도시'],
      '.bridge-digi b': ['청구서 생성기', '레이어 사진 편집기', 'MIDI 시퀀서', '쉬운 가이드 35편', 'たび組 여행 플래너', '걸어 들어가는 VR 미술관'],
      '.bridge-digi small': ['항목과 하나의 세율, 인쇄 또는 PDF 저장', '레이어, 12가지 블렌드 모드, PNG 내보내기', '피아노 롤, BPM, DAW에서 열리는 .mid', '용어를 만나는 순서대로 설명', '엔 예산, 환율, 짐 목록', 'Artify Space, 헤드셋 없이도'],
      '.bridge-quote': '"물리 세계는 사라지지 않습니다. <span>한 벌 더 생길 뿐입니다.</span>"',
      '.bridge-note': '삶은 하나, 세계는 둘 — 디지털 쪽도 당신만큼 일해야 합니다. 한 번 들렀다 가는 메타버스가 아니라, 서류와 사진과 음악과 질문에 매주 쓰는 디지털 생활입니다.',
      '.bridge-actions a': ['도구함부터 시작하기 <span aria-hidden="true">→</span>', '미술관 들어가기'],

      '#homeFaq .dih-eyebrow': '솔직한 답',
      '#faqTitle': '여기가 무엇인지, <em>쉬운 말로</em>',
      '.faq-lead': '머물기 전에 사람들이 가장 많이 묻는 다섯 가지. 홍보 문구 없는 답입니다.',
      '.faq-item summary': ['Digital Infohub는 무엇인가요?', '정말 전부 무료인가요?', '파일을 업로드해야 하나요?', '누구를 위한 사이트인가요?', '5분이면 무엇을 할 수 있나요?'],
      '.faq-item p': [
        'Digital Infohub는 일상의 물건에 실제로 쓸 수 있는 디지털 짝을 만들어 주는 무료 독립 사이트입니다. 종이 청구서는 번호가 붙은 PDF가 되고, 사진 상자는 레이어 편집기가 되고, CD 선반은 음악 스튜디오가 되고, 누군가에게 물어볼 질문은 쉬운 가이드가 되고, 계획 중인 여행은 엔 예산이 됩니다. 모두 브라우저 안에서, 설치도 업로드도 없이.',
        '네. 모든 가이드, 도구, 게임, VR 공간은 무료이며 계정도 이메일도 카드도 필요 없습니다. 사이트는 구독이 아니라 광고로 운영되고, 유료 결제 뒤에 숨은 페이지는 없습니다.',
        '아니요. 도구는 브라우저에서 실행되므로 청구서, 사진, 오디오, 문서가 기기에서 나가지 않습니다. 업로드 단계도, 서버 사본도 없습니다.',
        '기술에 대해 솔직한 답을 원하는 모든 사람에게. 처음 노트북을 여는 사람, 오늘 청구서나 일본어 이력서가 필요한 사람, 전문용어 없이 AI와 반도체를 이해하고 싶은 독자에게.',
        '청구서나 일본어 이력서 만들기, 이미지 압축, 엔으로 여행 예산 짜기, 2분 게임 한 판, 늘 듣던 용어를 설명하는 가이드 하나 읽기.'
      ],

      '#homeAbout .dih-eyebrow': '무엇인가',
      '#aboutTitle': '테크 매체와 도구함이, <em>한 탭에.</em>',
      '#homeAbout .about-copy p': [
        'Digital Infohub는 기술에 대해 솔직한 답을 원하는 사람을 위한 독립 사이트입니다. 무엇인지, 얼마인지, 시간을 쓸 가치가 있는지. 가이드는 배경지식을 전제하지 않습니다. 도구는 지금 쓰는 브라우저에서 실행됩니다. 가입을 요구하는 곳은 없습니다.',
        '한 명의 디자이너가 만들고 유지하며, 구독이 아니라 광고로 운영됩니다. 그래서 처음 노트북을 여는 사람과 월요일에 소프트웨어를 배포하는 사람이 같은 페이지를 봅니다.'
      ],
      '.about-actions a': ['가이드 35편 보기 <span aria-hidden="true">→</span>', '도구함 열기', '이 사이트는 어떻게 만들어졌나 <span aria-hidden="true">→</span>'],
      '.about-do-label': '여기 오는 여섯 가지 이유',
      '.about-row b': ['이해하기', '일 끝내기', '2분 쉬기', 'VR·AR 들어가기', '질문하기', '시세 보기'],
      '.about-row small': [
        'AI, 반도체, 보안, 클라우드를 전문용어 없이.',
        '청구서, 이력서, 대출 상환, 단위 변환 — 무료 도구 60개 이상.',
        '작은 게임 12개. 키보드도 엄지도, 다운로드 없이.',
        'VR 게임 3개와 걸어 들어가는 미술관. 헤드셋 없이도.',
        'Digi가 당신의 말로 답하고 맞는 가이드로 안내합니다.',
        '주식과 암호화폐를 차트 벽이 아닌 평이한 요약으로.'
      ],

      '#homePaths .dih-eyebrow': '길 고르기',
      '#pathsTitle': '처음이신가요, 아니면 <em>이미 깊이 들어왔나요?</em>',
      '#homePaths .chapter-copy > p': '같은 라이브러리에서 고른 두 갈래길. 차이는 얼마나 많은 배경지식을 전제하느냐입니다.',
      '#homePaths .dih-view-all': '모든 페이지 보기 →',
      '#homePaths figcaption': '<b>라이브러리는 하나, 속도는 두 가지.</b> 위에는 평이한 답, 아래에는 세부.',
      '.path-tag': ['테크 입문', '테크에 익숙'],
      '.path-card h3': ['배선보다 단어부터.', '도입부는 건너뛰고 끝으로.'],
      '.path-card > p': [
        '여기서는 배경지식을 묻지 않습니다. 각 가이드는 사람들이 실제로 검색하는 질문에서 시작해 용어를 그 자리에서 설명하고, 무엇을 해야 하는지로 끝납니다. 10분 읽기가 오후 내내 게시판을 뒤지는 것보다 낫습니다.',
        '모델, 팹, CDN이 무엇인지는 이미 아실 겁니다. 여기서는 벤더의 포장을 걷어낸 깊이를 드립니다. 무엇이 바뀌었고, 얼마인지, 월요일 아침에 무엇을 할지.'
      ],
      '.path-list li b': ['기술 가이드, 처음부터', '온라인에서 안전하게', '유료 앱을 대신하는 도구', '터미널 모드', '소음 없는 마켓', '크리에이티브 스튜디오'],
      '.path-list li span': [
        '해설 35편: AI란 무엇인지, 왜 반도체가 가격을 정하는지, 사기가 어떻게 메일함에 도착하는지.',
        '패스키, 세션 관리, 계정 탈취를 막는 두 가지 습관.',
        '청구서, 이력서, 대출 상환, 변환 — 무료, 탭 안에서, 업로드 없이.',
        '사이트 전체를 다루는 셸 — ls, cd, cat, top, ask. 키보드로 허브를 조작하세요.',
        '실시간 시세와 맥락이 있는 데일리 브리핑. 캔들만 있는 게 아닙니다.',
        '예전엔 구독이 필요했던 브라우저 앱 15개: 스펙트로그램 음악, 진짜 MIDI 내보내기, 레이어 사진 편집.'
      ],
      '.path-actions a': ['첫 가이드 읽기', '도구 써보기', '터미널 열기', '오늘의 분석 읽기'],

      '.hub-slide-tag': ['신규 · 재팬 데스크', '픽셀 팰리스', '터미널 모드'],
      '.hub-slide-copy h2': ['たび組 — 해외여행을 엔으로 계획하기.', '작은 게임 12개. 2분의 휴식.', '리눅스처럼 사이트 둘러보기.'],
      '.hub-slide-copy p': [
        '예산, 약한 엔의 실제 비용, 항공권 기준선, 호텔 가격, 영어권 8개국 체크리스트.',
        'Block Defender, Neon Horizon, Perfect Pour, Snake, 2048 등 12개. 각자 독립된 페이지에서 키보드로도 엄지로도.',
        '브라우저 안의 셸 — <code>ls</code>, <code>cd</code>, <code>cat</code>, <code>top</code>, <code>ask</code>. <code>help</code>를 입력하면 키보드만으로 사이트 전체를 탐색합니다.'
      ],
      '.hub-slide-cta': ['たび組 열기 →', '아케이드로 →', '터미널 열기 →'],

      '#homeInterest .dih-eyebrow': '추천 페이지',
      '#interestTitle': '가장 많이 연 페이지',
      '#homeInterest .dih-section-head p': '이 기기에서 연 순서대로. 처음이라면 자주 쓰이는 시작점을 보여 줍니다.',
      '#homeInterest .dih-view-all': '전체 목록 →',

      '.promo-eyebrow': ['<i></i> 크리에이티브 스튜디오 · 공개', '<i></i> 픽셀 팰리스', '<i></i> VR·AR · 신규'],
      '#studioBandTitle': '예전엔 <span>구독</span>이 필요했던 소프트웨어',
      '#arcadeBandTitle': '게임 12개. <span>다운로드 0.</span>',
      '#vrBandTitle': '현실을 피하는 대신, <span>일상과 이어지는 3D.</span>',
      '#creativeStudio .promo-head p': '새 브라우저 앱 15개: 스펙트로그램에 음악을 그리고 MIDI를 짜서 진짜 .mid를 내보내고, 사진을 레이어로 편집하고, 프레임마다 애니메이션을 만들고, 이미지 폴더를 통째로 압축하고, favicon 세트를 생성합니다. 무료, 프라이버시, 설치 없음.',
      '.arcade .promo-head p': 'Block Defender, Neon Horizon, Perfect Pour가 이끄는 12대의 아케이드. 키보드, 마우스, 엄지로 모두 됩니다. 2분의 휴식, 계정 없음, 설치 없음.',
      '.vr-band .promo-head p': '브라우저에서 바로 도는 인터랙티브 3D 공간, AR 미리보기, 게임 세 개. 데스크톱, 휴대폰, 헤드셋 어디서든. 다운로드도 계정도 없습니다. 오늘 웹페이지를 여는 것처럼 작업실이나 평면도, 전시를 열어 보세요.',
      '.promo-actions a': ['새 앱 15개 보기 →', '모든 카테고리', '드럼 머신', '아케이드로 →', '타자 속도 재기', 'VR 허브 열기 →', 'VR 게임', 'VR 체험'],

      '#homeExplore .dih-eyebrow': '허브 전체',
      '#exploreTitle': '일곱 개의 방, <em>한 페이지</em>',
      '#homeExplore .chapter-copy > p': '끝없는 스크롤 없이 허브 전체를. 방을 고르고 네댓 개를 보고 다음으로.',
      '#homeExplore .dih-view-all': '도구함 열기 →',
      '#homeExplore figcaption': '<b>탭 일곱 개, 각각 몇 가지 추천.</b> 가이드, 도구, 게임, VR, 마켓, 뉴스, 블로그.',
      '.hub-tab': ['🎮 게임', '🥽 VR·AR', '🛠️ 소프트웨어', '🧠 가이드', '📈 마켓', '📰 뉴스', '📝 블로그'],

      '#marketPulse .dih-eyebrow': '마켓 펄스',
      '#pulseTitle': '실시간 시세, 소음 없이',
      '#marketPulse .dih-view-all': '열기 →',
      '.pulse-note': '지연 시세 · 투자 조언이 아닙니다',
      '#homeNews .dih-eyebrow': '라이브 데스크',
      '#homeNewsTitle': '새로운 테크 뉴스',
      '#homeNews .dih-view-all': '모든 뉴스 →',

      '#homeBriefing .dih-eyebrow': '오늘의 브리핑',
      '#briefingTitle': '지금 기술을 움직이는 이야기',
      '#homeBriefing .dih-section-head p': '읽고 끝내는 게 아니라 행동해야 하는 사람을 위한 분석.',
      '#homeBriefing .dih-view-all': '모든 기사 →',

      '#homeApp .dih-eyebrow': '가까이',
      '#newsletterTitle': '주 1회 메일. 허브를 주머니에.',
      '#homeApp > div > p': '홈 화면에 저장하면 가이드와 도구를 오프라인에서도, 또는 주간 브리핑을 메일로 받습니다. 둘 다 무료입니다.',
      '#pwaInstall': '앱 설치',
      '#homeApp .dih-btn-primary': '무료 구독 →',

      '.dih-footer-brand > p': '모두를 위한 독립 테크 허브: AI 리서치, 시장 움직임, 실용 가이드, 무료 도구, 그리고 AI 가이드 Digi.',
      '.dih-footer-brand .dih-pill': '<span class="dih-dot"></span> 매일 업데이트',
      '.dih-footer-col h3': ['탐색', '회사', '앞서가기'],
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': '블로그·분석', '/techtopics': '기술 가이드', '/software': '소프트웨어·도구', '/terminal': '터미널 모드', '/techproducts': '테크 제품', '/games': '픽셀 팰리스', '/vr': 'VR·AR', '/digi': 'Digi AI 가이드', '/news': '실시간 테크 뉴스', '/quiz': '테크 퀴즈', '/about': '소개', '/services': '서비스', '/advertise': '광고', '/coincompass': 'CoinCompass', '/privacy-policy': '개인정보' },
      '.dih-footer-cta p': '주 1회 메일: 정말 중요한 AI, 시장, 소프트웨어 이야기.',
      '.dih-footer-cta .dih-btn': '무료 구독',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · 독립 기술 매체',
      '.dih-footer-bottom nav a': { '/blog': '블로그', '/techtopics': '가이드', '/software': '도구', '/contact': '문의', '/terminal': '터미널', '/vr': 'VR', '/sitemap.xml': '사이트맵' }
    },
  };

  var LANGS = ['en', 'ja', 'de', 'ko'];
  var LANG_ATTR = { en: 'en', ja: 'ja', de: 'de', ko: 'ko' };
  var SELECTORS = Object.keys(COPY.ja);

  function normalise(value) {
    return LANGS.indexOf(value) > -1 ? value : 'en';
  }

  function stored() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved) return normalise(saved);
      /* One-time migration from the old homepage key. */
      var legacy = localStorage.getItem('dih_home_lang');
      if (legacy === 'zh') legacy = 'ja';
      if (legacy) return normalise(legacy);
    } catch (e) {}
    return 'en';
  }

  /* Remember the English markup once, so switching back is exact. */
  function remember() {
    SELECTORS.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (!el.hasAttribute('data-dih-en')) el.setAttribute('data-dih-en', el.innerHTML);
      });
    });
  }

  function paint(lang) {
    SELECTORS.forEach(function (sel) {
      var table = COPY[lang] && COPY[lang][sel];
      document.querySelectorAll(sel).forEach(function (el, i) {
        /* Only elements we recorded are ours to change: the site adds extra
           links into the nav, footer and menus at runtime. */
        if (!el.hasAttribute('data-dih-en')) return;
        var value = null;
        if (table != null) {
          if (Array.isArray(table)) value = table[i];
          else if (typeof table === 'object') value = table[el.getAttribute('href')];
          else value = i === 0 ? table : null;
        }
        el.innerHTML = value == null ? el.getAttribute('data-dih-en') : value;
      });
    });
  }

  function markButtons(lang) {
    document.querySelectorAll('[data-dih-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-dih-lang') === lang ? 'true' : 'false');
    });
  }

  function apply(lang) {
    html.setAttribute('lang', LANG_ATTR[lang]);
    html.setAttribute('data-home-lang', lang);
    paint(lang);
    markButtons(lang);
    if (window.DIH_TYPED && window.DIH_TYPED.setLang) window.DIH_TYPED.setLang(lang);
    window.DIH_HOME_LANG = lang;
  }

  function choose(lang) {
    lang = normalise(lang);
    /* Let the header switcher persist and broadcast; it repaints us through
       `dih:langchange`, so choosing a language in one place changes both. */
    if (window.DIH_LANG && window.DIH_LANG.set && window.DIH_LANG.lang() !== lang) {
      window.DIH_LANG.set(lang);
      return;
    }
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
  }

  var remembered = false;

  function init() {
    if (!document.querySelector('#homeHero, #homeBridge, #homeFaq')) return;
    remember();
    remembered = true;
    apply(stored());
  }

  document.addEventListener('dih:langchange', function (e) {
    var lang = normalise(e && e.detail && e.detail.lang);
    if (!remembered) remember();
    remembered = true;
    apply(lang);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.DIH_HOME_SET_LANG = choose;
  window.DIH_HOME_LANG = stored();
})();
