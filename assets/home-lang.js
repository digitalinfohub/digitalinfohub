/* Digital Infohub — homepage copy in the five priority languages.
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
      /* world desk */
      '#homeWorld .dih-eyebrow': 'ワールドデスク',
      '#homeWorldTitle': '世界を、<em>テックの枠の外で</em>',
      '#homeWorld .dih-section-head p': 'BBCワールドとガーディアンの世界・科学・ビジネス・カルチャー報道を、上のテクノロジーフィードとは分けて掲載しています。',
      '#homeWorld .home-live-links a:first-child': '世界',
      '#homeWorld .home-live-links a:last-child': '科学',

      /* home stream */
      '#homeSocial .dih-eyebrow': 'ライブストリーム',
      '#socialTitle': 'ハブで<em>話題になっていること</em>',
      '#homeSocial .dih-section-head p': 'コミュニティの投稿、ライブのラウンジ、最新のストーリーをひとつの流れに。リアクション、返信、共有、そして会話に参加できます。',
      '#homeSocial .home-comm-actions a': ['✍️ 投稿する', '💬 チャットを開く'],
      '.home-stream-foot a': ['コミュニティの全投稿 <span aria-hidden="true">→</span>', 'ライブチャットに参加 <span aria-hidden="true">→</span>', 'すべてのストーリー <span aria-hidden="true">→</span>'],
      /* header + drawer */
      '.dih-nav a': { '/': 'ホーム', '/blog': 'ブログ', '/techtopics': '技術ガイド', '/software': 'ソフトウェア', '/games': 'ゲーム', '/vr': 'VR', '/coincompass': 'マーケット', '/news': 'ニュース', '/app': 'その他' },
      '.dih-actions .dih-cta': '購読する',
      '.dih-drawer-grid a': ['ホーム', 'Digi', 'ブログ', '技術ガイド', 'ソフトウェア', 'テック製品', 'ゲーム', 'VR', 'マーケット', 'その他'],
      '.dih-drawer-sub a': ['💬 コミュニティチャット', '✍️ 投稿する', '📰 世界とテックのニュース', '🎯 テッククイズ', '⚡ ツール', '🥽 VRハブ', '🎯 VRゲーム', '🖼️ VR体験', '🧰 サービス', '⌨️ ターミナルモード', '📊 よく開くページ', '✉️ お問い合わせ'],
      '.dih-drawer-cta': '✉️ 購読する — 週1回のテック情報',
      '.dih-drawer-note': 'Digital Infohub · すべての人にテクノロジーを、すべての疑問にガイドを。',
      '.dih-ticker-label': '<span class="dih-dot"></span> ライブ',
      '.dih-ticker-more': 'マーケット →',
      '.home-jump a': ['🚀 ここから', '🧭 ハブを見る', '🥽 VR・3D', '📈 マーケット', '📰 ニュース', '📝 解説', '⌨️ ターミナル'],

      /* hero */
      '#heroLine1': 'デジタルの世界を、ひとつのタブに。',
      '#homeHero h1 .dih-sr-only': 'Digital Infohub — デジタル世界のすべてが集まる場所。',
      '#dynamicBadge': '無料 · アカウント不要 · ペイウォールなし',
      '#heroSubText': 'テックと世界のニュース、科学、無料ブラウザツール75種、やさしいガイド39本、ゲーム、WebXR、ライブ相場をひとつのハブに。ペイウォールなし。',
      '.hero-stat span': ['わかりやすいガイド', '無料ツール', 'VR・空間', 'ペイウォール'],
      '#homeCommunity .dih-eyebrow': 'コミュニティ',
      '#commTitle': '共有して、聞いて、<em>話せる場所</em>',
      '#heroCommunity .hero-comm-lead': 'はじめてですか？ こんにちは。',
      '#heroCommunity a': ['✍️ 投稿する', '💬 チャットを開く'],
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
      '.faq-lead': '長くとどまる前に、みんなが聞く質問。売り文句のない答えです。',
      '.faq-item summary': ['Digital Infohub とは何ですか？', '本当に全部無料ですか？', 'ファイルをアップロードする必要はありますか？', '誰のためのサイトですか？', '5分で何ができますか？', 'ニュースはテクノロジーだけですか？'],
      '.faq-item p': [
        'Digital Infohub は、デジタル世界のすべてが集まる無料の独立系サイトです。テクノロジー・世界・科学・ビジネス・カルチャーのニュース、ブラウザツール75種、やさしいガイド39本、ブラウザとWebXRのゲーム、ライブ相場、公開コミュニティ、AIガイドのDigiがあります。紙の請求書は採番されたPDFに、写真の箱はレイヤー編集に、CDの棚は音楽スタジオに、人に聞くような疑問は平易なガイドに、計画中の旅は円の予算になります。すべてブラウザの中で、インストールもアカウントもペイウォールもありません。',
        'はい。ガイド、ツール、ゲーム、VRの部屋はすべて無料で、アカウントもメールもカードも不要です。サイトは購読ではなく広告で支えられており、ペイウォールのページはありません。',
        'いいえ。ツールはブラウザの中で動くよう作られているので、請求書も写真も音声も書類も端末から出ません。アップロードの手順も、サーバー上のコピーもありません。',
        'テクノロジーに率直な答えを求める人すべてに。初めてノートPCを開く人、今日請求書や履歴書が必要な人、専門用語なしでAIや半導体を理解したい人に。',
        '請求書や履歴書を作る、画像を圧縮する、円で旅の予算を組む、2分のゲームで遊ぶ、ずっと聞いている用語を1本のガイドで読む。',
        'いいえ。ニュースデスクでは、世界・科学・ビジネス・カルチャーの報道をテクノロジー／AIのフィードから分けています。ガジェットの見出しが混ざらないので、広い視野で読めます。各カードには配信元と元記事へのリンクがあります。'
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
      '.hub-tab': ['🎮 ゲーム', '🥽 VR・3D', '🛠️ ソフトウェア', '🧠 ガイド', '📈 マーケット', '📰 ニュース', '📝 ブログ'],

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
      '.home-more-links a': ['⌨️ ターミナルモード', '🛠️ ソフトウェア', '🎮 ピクセルパレス', '🥽 VR・3D', '💻 テック製品', '📰 ニュース', '✉️ ニュースレター'],

      /* footer */
      '.dih-footer-brand > p': 'すべての人のための独立系テックハブ。AIリサーチ、相場の動き、実用的なガイド、無料ツール、そしてAIガイドのDigi。',
      '.dih-footer-brand .dih-pill': '<span class="dih-dot"></span> 毎日更新',
      '.dih-footer-col h3': ['探す', '会社', '一歩先へ'],
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': 'ブログと分析', '/techtopics': '技術ガイド', '/software': 'ソフトとツール', '/terminal': 'ターミナルモード', '/techproducts': 'テック製品', '/games': 'ピクセルパレス', '/vr': 'VR・3D', '/digi': 'Digi AIガイド', '/news': '世界とテックのニュース', '/quiz': 'テッククイズ', '/about': '私たちについて', '/services': 'サービス', '/advertise': '広告掲載', '/coincompass': 'CoinCompass', '/privacy-policy': 'プライバシー' },
      '.dih-footer-cta p': '週1通のメール。本当に大事なAI・相場・ソフトの話。',
      '.dih-footer-cta .dih-btn': '無料で購読',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · 独立系テクノロジーメディア',
      '.dih-footer-bottom nav a': { '/blog': 'ブログ', '/techtopics': 'ガイド', '/software': 'ツール', '/contact': 'お問い合わせ', '/terminal': 'ターミナル', '/vr': 'VR', '/sitemap.xml': 'サイトマップ' }
    },

    de: {
      /* world desk */
      '#homeWorld .dih-eyebrow': 'World-Desk',
      '#homeWorldTitle': 'Die Welt, <em>jenseits der Tech-Blase</em>',
      '#homeWorld .dih-section-head p': 'Welt-, Wissenschafts-, Wirtschafts- und Kulturberichte von BBC World und The Guardian — getrennt vom Technik-Feed oben.',
      '#homeWorld .home-live-links a:first-child': 'Welt',
      '#homeWorld .home-live-links a:last-child': 'Wissenschaft',

      /* home stream */
      '#homeSocial .dih-eyebrow': 'Live-Stream',
      '#socialTitle': 'Worüber der Hub <em>spricht</em>',
      '#homeSocial .dih-section-head p': 'Community-Beiträge, die Live-Lounge und die neuesten Geschichten in einem Stream. Reagieren, antworten, teilen oder direkt mitreden.',
      '#homeSocial .home-comm-actions a': ['✍️ Beitrag teilen', '💬 Chat öffnen'],
      '.home-stream-foot a': ['Alle Community-Beiträge <span aria-hidden="true">→</span>', 'Live-Chat beitreten <span aria-hidden="true">→</span>', 'Alle Geschichten <span aria-hidden="true">→</span>'],
      '.dih-nav a': { '/': 'Start', '/blog': 'Blog', '/techtopics': 'Tech-Themen', '/software': 'Software', '/games': 'Spiele', '/vr': 'VR', '/coincompass': 'Märkte', '/news': 'News', '/app': 'Mehr' },
      '.dih-actions .dih-cta': 'Abonnieren',
      '.dih-drawer-grid a': ['Start', 'Digi', 'Blog', 'Tech-Themen', 'Software', 'Tech-Produkte', 'Spiele', 'VR', 'Märkte', 'Mehr'],
      '.dih-drawer-sub a': ['💬 Community-Chat', '✍️ Beitrag teilen', '📰 Welt & Tech', '🎯 Tech-Quiz', '⚡ Werkzeuge', '🥽 VR-Hub', '🎯 VR-Spiele', '🖼️ VR-Erlebnisse', '🧰 Leistungen', '⌨️ Terminalmodus', '📊 Meistgeöffnete Seiten', '✉️ Kontakt'],
      '.dih-drawer-cta': '✉️ Abonnieren — Tech-Intel jede Woche',
      '.dih-drawer-note': 'Digital Infohub · Technik für alle, mit einer Antwort auf jede Frage.',
      '.dih-ticker-label': '<span class="dih-dot"></span> Live',
      '.dih-ticker-more': 'Märkte →',

      '#heroLine1': 'Dein digitales Universum – in einem Tab.',
      '#homeHero h1 .dih-sr-only': 'Digital Infohub — Ihre All-in-one-Anlaufstelle für die digitale Welt.',
      '#dynamicBadge': 'Kostenlos · kein Konto · keine Paywall',
      '#heroSubText': 'Tech- und Welt-News, Wissenschaft, 75 kostenlose Browser-Tools, 39 verständliche Guides, Spiele, WebXR und Live-Märkte — ein Hub, keine Paywalls.',
      '.hero-stat span': ['Klare Leitfäden', 'Kostenlose Tools', 'VR-Spiele & Räume', 'Paywalls'],
      '#homeCommunity .dih-eyebrow': 'Community',
      '#commTitle': 'Ein Ort zum <b>Teilen</b>, <em>Fragen und Reden</em>',
      '#heroCommunity .hero-comm-lead': 'Neu hier? Sag Hallo.',
      '#heroCommunity a': ['✍️ Beitrag teilen', '💬 Chat öffnen'],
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
      '.faq-lead': 'Die Fragen, die vor dem Bleiben kommen. Antworten ohne Marketing.',
      '.faq-item summary': ['Was ist Digital Infohub?', 'Ist wirklich alles kostenlos?', 'Muss ich meine Dateien hochladen?', 'Für wen ist das gedacht?', 'Was kann ich in fünf Minuten tun?', 'Geht es in den Nachrichten nur um Technik?'],
      '.faq-item p': [
        'Digital Infohub ist eine kostenlose, unabhängige All-in-one-Anlaufstelle für die digitale Welt: Live-News aus Technik, Welt, Wissenschaft, Wirtschaft und Kultur, 75 Browser-Werkzeuge, 39 verständliche Guides, Browser- und WebXR-Spiele, Live-Märkte, eine öffentliche Community und Digi als KI-Guide. Aus einer Papierrechnung wird eine nummerierte PDF, aus einer Schachtel Fotos ein Editor mit Ebenen, aus einem Regal voller CDs ein Musikstudio, aus einer Frage, die Sie einem Menschen stellen würden, ein Leitfaden in Alltagssprache, und aus einer geplanten Reise ein Yen-Budget — alles im Browser, ohne Installation, Konto oder Paywall.',
        'Ja. Jeder Leitfaden, jedes Werkzeug, jedes Spiel und jeder VR-Raum ist kostenlos und braucht weder Konto noch E-Mail oder Karte. Die Seite finanziert sich über Werbung statt über Abos, und keine Seite liegt hinter einer Paywall.',
        'Nein. Die Werkzeuge laufen im Browser, deshalb bleiben Rechnungen, Fotos, Audio und Dokumente auf Ihrem Gerät. Es gibt keinen Upload-Schritt und keine Kopie auf einem Server.',
        'Für alle, die eine klare Antwort auf eine Technikfrage wollen: jemand, der den ersten Laptop öffnet, ein Profi, der heute eine Rechnung oder einen japanischen Lebenslauf braucht, oder ein Leser, der KI und Chips ohne Fachchinesisch verstehen möchte.',
        'Eine Rechnung oder einen japanischen Lebenslauf erstellen, ein Bild komprimieren, ein Reisebudget in Yen planen, zwei Minuten spielen oder einen Leitfaden lesen, der einen Begriff erklärt, den Sie ständig hören.',
        'Nein. Der Nachrichten-Desk trennt Welt, Wissenschaft, Wirtschaft und Kultur vom Technik- und KI-Feed. So lesen Sie das größere Bild, ohne dass Gadget-Schlagzeilen dazwischenrutschen. Jede Karte nennt den Herausgeber und verlinkt die Originalgeschichte.'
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
      '.hub-tab': ['🎮 Spiele', '🥽 VR & 3D', '🛠️ Software', '🧠 Leitfäden', '📈 Märkte', '📰 News', '📝 Blog'],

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
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': 'Blog & Analyse', '/techtopics': 'Tech-Themen', '/software': 'Software & Werkzeuge', '/terminal': 'Terminalmodus', '/techproducts': 'Tech-Produkte', '/games': 'Pixel Palace', '/vr': 'VR & 3D', '/digi': 'Digi KI-Guide', '/news': 'Welt- & Tech-News', '/quiz': 'Tech-Quiz', '/about': 'Über uns', '/services': 'Leistungen', '/advertise': 'Werbung', '/coincompass': 'CoinCompass', '/privacy-policy': 'Datenschutz' },
      '.dih-footer-cta p': 'Eine E-Mail pro Woche: die KI-, Markt- und Software-Geschichten, die wirklich zählen.',
      '.dih-footer-cta .dih-btn': 'Kostenlos abonnieren',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · Unabhängige Technikpublikation',
      '.dih-footer-bottom nav a': { '/blog': 'Blog', '/techtopics': 'Leitfäden', '/software': 'Werkzeuge', '/contact': 'Kontakt', '/terminal': 'Terminal', '/vr': 'VR', '/sitemap.xml': 'Sitemap' }
    },
    ko: {
      /* world desk */
      '#homeWorld .dih-eyebrow': '월드 데스크',
      '#homeWorldTitle': '세계를, <em>기술의 울타리 밖에서</em>',
      '#homeWorld .dih-section-head p': 'BBC 월드와 가디언의 세계·과학·비즈니스·문화 보도를 위의 기술 피드와 분리해 보여 줍니다.',
      '#homeWorld .home-live-links a:first-child': '세계',
      '#homeWorld .home-live-links a:last-child': '과학',

      /* home stream */
      '#homeSocial .dih-eyebrow': '라이브 스트림',
      '#socialTitle': '허브에서 <em>이야기하는 것들</em>',
      '#homeSocial .dih-section-head p': '커뮤니티 글, 라이브 라운지, 최신 스토리를 하나의 흐름으로. 반응하고 답장하고 공유하거나 대화에 바로 참여하세요.',
      '#homeSocial .home-comm-actions a': ['✍️ 글 공유', '💬 채팅 열기'],
      '.home-stream-foot a': ['모든 커뮤니티 글 <span aria-hidden="true">→</span>', '라이브 채팅 참여 <span aria-hidden="true">→</span>', '모든 스토리 <span aria-hidden="true">→</span>'],
      '.dih-nav a': { '/': '홈', '/blog': '블로그', '/techtopics': '기술 가이드', '/software': '소프트웨어', '/games': '게임', '/vr': 'VR', '/coincompass': '마켓', '/news': '뉴스', '/app': '더보기' },
      '.dih-actions .dih-cta': '구독',
      '.dih-drawer-grid a': ['홈', 'Digi', '블로그', '기술 가이드', '소프트웨어', '테크 제품', '게임', 'VR', '마켓', '더보기'],
      '.dih-drawer-sub a': ['💬 커뮤니티 채팅', '✍️ 글 남기기', '📰 테크 뉴스', '🎯 테크 퀴즈', '⚡ 도구', '🥽 VR 허브', '🎯 VR 게임', '🖼️ VR 체험', '🧰 서비스', '⌨️ 터미널 모드', '📊 자주 연 페이지', '✉️ 문의'],
      '.dih-drawer-cta': '✉️ 구독 — 매주 테크 인텔',
      '.dih-drawer-note': 'Digital Infohub · 모두를 위한 기술, 모든 질문에 가이드 하나.',
      '.dih-ticker-label': '<span class="dih-dot"></span> 실시간',
      '.dih-ticker-more': '마켓 →',

      '#heroLine1': '당신의 디지털 유니버스, 한 탭에.',
      '#homeHero h1 .dih-sr-only': 'Digital Infohub — 디지털 세계를 위한 올인원 목적지.',
      '#dynamicBadge': '무료 · 계정 없음 · 유료 결제 없음',
      '#heroSubText': '기술·세계 뉴스, 과학, 무료 브라우저 도구 75종, 쉬운 가이드 39편, 게임, WebXR, 실시간 시세를 한곳에. 유료 결제 없음.',
      '.hero-stat span': ['쉬운 가이드', '무료 도구', 'VR 게임·공간', '유료 장벽'],
      '#homeCommunity .dih-eyebrow': '커뮤니티',
      '#commTitle': '나누고 묻고 <em>이야기하는 곳</em>',
      '#heroCommunity .hero-comm-lead': '처음이신가요? 인사해 주세요.',
      '#heroCommunity a': ['✍️ 글 남기기', '💬 채팅 열기'],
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
      '.faq-item summary': ['Digital Infohub는 무엇인가요?', '정말 전부 무료인가요?', '파일을 업로드해야 하나요?', '누구를 위한 사이트인가요?', '5분이면 무엇을 할 수 있나요?', '뉴스는 기술 이야기만 다루나요?'],
      '.faq-item p': [
        'Digital Infohub는 디지털 세계를 위한 무료 독립 올인원 목적지입니다. 기술·세계·과학·비즈니스·문화 뉴스, 브라우저 도구 75종, 쉬운 가이드 39편, 브라우저 및 WebXR 게임, 실시간 시세, 공개 커뮤니티, AI 가이드 Digi가 있습니다. 종이 청구서는 번호가 붙은 PDF가 되고, 사진 상자는 레이어 편집기가 되고, CD 선반은 음악 스튜디오가 되고, 누군가에게 물어볼 질문은 쉬운 가이드가 되고, 계획 중인 여행은 엔 예산이 됩니다. 모두 브라우저 안에서, 설치·계정·유료 결제 없이.',
        '네. 모든 가이드, 도구, 게임, VR 공간은 무료이며 계정도 이메일도 카드도 필요 없습니다. 사이트는 구독이 아니라 광고로 운영되고, 유료 결제 뒤에 숨은 페이지는 없습니다.',
        '아니요. 도구는 브라우저에서 실행되므로 청구서, 사진, 오디오, 문서가 기기에서 나가지 않습니다. 업로드 단계도, 서버 사본도 없습니다.',
        '기술에 대해 솔직한 답을 원하는 모든 사람에게. 처음 노트북을 여는 사람, 오늘 청구서나 일본어 이력서가 필요한 사람, 전문용어 없이 AI와 반도체를 이해하고 싶은 독자에게.',
        '청구서나 일본어 이력서 만들기, 이미지 압축, 엔으로 여행 예산 짜기, 2분 게임 한 판, 늘 듣던 용어를 설명하는 가이드 하나 읽기.',
        '아니요. 뉴스 데스크는 세계, 과학, 비즈니스, 문화 보도를 기술·AI 피드와 분리합니다. 가젯 헤드라인이 섞이지 않아 더 넓은 맥락을 읽을 수 있고, 모든 카드에는 발행처와 원문 링크가 표시됩니다.'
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
      '.hub-tab': ['🎮 게임', '🥽 VR·3D', '🛠️ 소프트웨어', '🧠 가이드', '📈 마켓', '📰 뉴스', '📝 블로그'],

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
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': '블로그·분석', '/techtopics': '기술 가이드', '/software': '소프트웨어·도구', '/terminal': '터미널 모드', '/techproducts': '테크 제품', '/games': '픽셀 팰리스', '/vr': 'VR·3D', '/digi': 'Digi AI 가이드', '/news': '세계·기술 뉴스', '/quiz': '테크 퀴즈', '/about': '소개', '/services': '서비스', '/advertise': '광고', '/coincompass': 'CoinCompass', '/privacy-policy': '개인정보' },
      '.dih-footer-cta p': '주 1회 메일: 정말 중요한 AI, 시장, 소프트웨어 이야기.',
      '.dih-footer-cta .dih-btn': '무료 구독',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · 독립 기술 매체',
      '.dih-footer-bottom nav a': { '/blog': '博客', '/techtopics': '指南', '/software': '工具', '/contact': '联系', '/terminal': '终端', '/vr': 'VR', '/sitemap.xml': '站点地图' }
    },

    /* Simplified Chinese. Same selectors as Japanese; a key left out falls
       back to the authored English rather than showing a selector name. */
    zh: {
      /* world desk */
      '#homeWorld .dih-eyebrow': '世界新闻台',
      '#homeWorldTitle': '世界，<em>不止科技</em>',
      '#homeWorld .dih-section-head p': '来自 BBC World 和《卫报》的世界、科学、商业与文化报道，与上方的科技信息流分开呈现。',
      '#homeWorld .home-live-links a:first-child': '世界',
      '#homeWorld .home-live-links a:last-child': '科学',

      /* home stream */
      '#homeSocial .dih-eyebrow': '实时动态',
      '#socialTitle': 'Hub 上<em>正在聊什么</em>',
      '#homeSocial .dih-section-head p': '社区帖子、实时聊天室和最新故事汇成一条动态流。可以反应、回复、分享，或直接加入对话。',
      '#homeSocial .home-comm-actions a': ['✍️ 发布帖子', '💬 打开聊天'],
      '.home-stream-foot a': ['全部社区帖子 <span aria-hidden="true">→</span>', '加入实时聊天 <span aria-hidden="true">→</span>', '查看所有故事 <span aria-hidden="true">→</span>'],
      '.dih-nav a': { '/': '首页', '/blog': '博客', '/techtopics': '技术指南', '/software': '软件', '/games': '游戏', '/vr': 'VR', '/coincompass': '行情', '/news': '新闻', '/app': '更多' },
      '.dih-actions .dih-cta': '订阅',
      '.dih-drawer-grid a': ['首页', 'Digi', '博客', '技术指南', '软件', '科技产品', '游戏', 'VR', '行情', '更多'],
      '.dih-drawer-sub a': ['💬 社区聊天', '✍️ 发个帖子', '📰 世界与科技新闻', '🎯 科技问答', '⚡ 工具', '🥽 VR 枢纽', '🎯 VR 游戏', '🖼️ VR 体验', '🧰 服务', '⌨️ 终端模式', '📊 常开页面', '✉️ 联系我们'],
      '.dih-drawer-cta': '✉️ 订阅 — 每周一封科技简报',
      '.dih-drawer-note': 'Digital Infohub · 让每个人用上科技，让每个问题都有答案。',
      '.dih-ticker-label': '<span class="dih-dot"></span> 实时',
      '.dih-ticker-more': '行情 →',
      '.home-jump a': ['🚀 从这里开始', '🧭 浏览枢纽', '🥽 VR 与 3D', '📈 行情', '📰 新闻', '📝 解读', '⌨️ 终端'],

      '#heroLine1': '你的数字宇宙，尽在一个标签页。',
      '#homeHero h1 .dih-sr-only': 'Digital Infohub — 数字世界的一站式目的地。',
      '#dynamicBadge': '免费 · 无需账户 · 无付费墙',
      '#heroSubText': '科技与世界新闻、科学、75 款免费浏览器工具、39 篇通俗指南、游戏、WebXR 与实时行情，尽在一个枢纽。没有付费墙。',
      '.hero-stat span': ['易懂指南', '免费工具', '小游戏', 'WebXR 空间'],
      '#homeCommunity .dih-eyebrow': '社区',
      '#commTitle': '分享、提问、<em>一起聊聊</em>',
      '#heroCommunity .hero-comm-lead': '第一次来？打个招呼吧。',
      '#heroCommunity a': ['✍️ 发个帖子', '💬 打开聊天室'],
      '#homeCommunity .dih-section-head p': '其他访客的心得、问题和作品，还有实时休息室。与发帖页和聊天室同步，全程不需要账户。',
      '#homeCommunity .home-comm-actions a': ['分享点什么 →', '打开聊天室'],
      '#homeCommunity .home-comm-head b': ['最近的帖子', '实时休息室'],
      '#homeCommunity .home-comm-head a': ['全部帖子 →', '加入聊天 →'],
      '#homeAnswer': '<b>一句话：</b>Digital Infohub 是一个免费、独立的科技媒体与浏览器工具箱。工具在标签页内完成发票、PDF、照片整理、音频、单位换算等日常事务；35 篇指南用大白话解释技术如何运作；小游戏和 WebXR 房间用来休息；实时行情、新闻和社区补充背景。无需下载、无需账户、没有付费墙。 <span class="hero-updated">最后更新 <time datetime="2026-12-04">2026年12月4日</time></span>',

      '#homeBridge .dih-eyebrow': '在这里能做什么',
      '#bridgeTitle': '日常事务，<em>在标签页里完成。</em>',
      '.bridge-lead': 'Digital Infohub 提供实用的浏览器工具，帮你完成日常事务：开一张发票、整理照片、写一段旋律、整理课堂笔记，或规划一次旅行——全部在当前标签页里完成，无需下载、无需账户、也没有付费墙。左边是纸面版本，右边是真正能用的版本。',
      '.bridge-labels span:first-child': '纸面上',
      '.bridge-labels span:last-child': '在浏览器里',
      '.bridge-pillar b': ['无需安装', '无需上传', '无需付费'],
      '.bridge-pillar small': ['每个工具都在你打开的标签页里运行', '文件不会离开你的设备', '没有账户、没有邮箱、没有付费墙'],
      '.bridge-phys b': ['一张纸质发票', '一堆照片', '脑海里的一段旋律', '一叠课堂笔记', '纸上的旅行计划', '一张美术馆门票'],
      '.bridge-phys small': ['复写联和文件柜', '冲印照片、底片、抽屉', '哼过一次就忘了', '页边空白、荧光笔、猜测', '打印的地图和汇率计算', '一个下午，一座城市'],
      '.bridge-digi b': ['发票生成器', '分层照片编辑器', 'MIDI 音序器', '35 篇易懂技术指南', '旅行规划器', '可以走进去的 VR 美术馆'],
      '.bridge-digi small': ['明细行、一个税率、打印或存为 PDF', '图层、12 种混合模式、导出 PNG', '钢琴卷帘、BPM、可被任何 DAW 打开的 .mid', '按你遇到术语的顺序解释', '日元预算、汇率、行李清单', 'Artify Space，无需头显'],
      '.bridge-actions a': ['从工具箱开始 <span aria-hidden="true">→</span>', '走进美术馆'],

      '#homeFaq .dih-eyebrow': '直接回答',
      '#faqTitle': '这里是做什么的，<em>用大白话说</em>',
      '.faq-lead': '在久留之前，大家最常问的五个问题。没有推销话术的答案。',
      '.faq-item summary': ['Digital Infohub 是什么？', '真的全部免费吗？', '需要上传文件吗？', '这个网站是给谁用的？', '五分钟能做点什么？', '新闻只有科技内容吗？'],
      '.faq-item p': [
        'Digital Infohub 是一个免费、独立的数字世界一站式目的地：提供科技、世界、科学、商业与文化新闻，75 款浏览器工具，39 篇通俗指南，浏览器与 WebXR 游戏，实时行情，公开社区，以及 AI 指南 Digi。发票变成带编号的 PDF，照片文件夹变成分层编辑器，CD 架变成音乐工作室，关于 AI 或芯片的疑问变成一篇短文，旅行计划变成日元预算——全部在浏览器里完成，无需安装、无需账户、没有付费墙。',
        '是的。指南、工具、游戏和 VR 房间全部免费，不需要账户、邮箱或银行卡。网站靠广告而不是订阅维持，没有任何付费墙页面。',
        '不需要。工具被设计成在你的浏览器里运行，所以发票、照片、音频和文档都不会离开你的设备。没有上传步骤，也没有服务器上的副本。',
        '给所有想要关于科技的直白答案的人：第一次打开笔记本电脑的人、今天就需要一张发票或一份简历的人、想不靠术语弄懂 AI 和半导体的人。',
        '做一张发票或简历、压缩图片、用日元规划旅行预算、玩两分钟游戏、读一篇一直想弄懂的术语指南。',
        '不是。新闻台把世界、科学、商业和文化报道与科技／AI 信息流分开，这样阅读更广阔的图景时不会混入数码产品的标题。每张卡片都标注来源并链接到原文。'
      ],

      '#homeAbout .dih-eyebrow': '这是什么',
      '#aboutTitle': '科技媒体和工具箱，<em>在同一个标签页里。</em>',
      '#homeAbout .about-copy p': [
        'Digital Infohub 是一个独立网站，写给想要关于科技的直白答案的人：它是什么、要花多少钱、值不值得花时间。指南不需要任何背景知识，工具就在你正在用的浏览器里运行，没有任何东西要求你注册。',
        '由一位设计师创建和维护。靠广告而不是订阅维持，所以第一次打开笔记本电脑的人和周一要交付软件的人，看到的是同样的页面。'
      ],
      '.about-actions a': ['浏览 35 篇指南 →', '打开工具箱', '这个网站是怎么做的 →'],
      '.about-do-label': '人们来这里，主要有六个原因',
      '.about-row b': ['弄懂', '把活干完', '休息两分钟', '进入 VR 与 AR', '问问题', '看价格'],
      '.about-row small': [
        'AI、半导体、安全、云计算，不用术语。',
        '发票、简历、贷款还款、单位换算——64 个免费工具。',
        '12 个小游戏，键盘或手指都能玩，无需下载。',
        '3 个 VR 游戏和一间可以走进去的美术馆，没有头显也行。',
        'Digi 用自己的话回答，并把你带到合适的指南。',
        '股票和加密货币，用平实的摘要而不是满屏图表。'
      ],

      '#homePaths .dih-eyebrow': '选择你的路径',
      '#pathsTitle': '第一次来，还是<em>想深入？</em>',
      '#homePaths .chapter-copy > p': '两个入口，同一个资料库；区别只在于假定你已经懂多少。',
      '#homePaths .dih-view-all': '查看所有页面 →',
      '#homePaths figcaption': '<b>一个资料库，两种节奏。</b> 上面是直白答案，下面是深入细节。',
      '.path-tag': ['科技新手', '熟悉科技'],
      '.path-card h3': ['从词语开始，而不是从线路开始。', '跳过铺垫，直接看前沿。'],
      '.path-card > p': [
        '这里不要求任何背景知识。每篇指南都从人们真正会搜索的问题开始，当场解释术语，最后落到“那该怎么做”。读十分钟，比刷一下午论坛更有用。',
        '你应该已经知道模型、晶圆厂和 CDN 是什么。这里给你的是去掉厂商包装之后的深度：什么变了、要花多少钱、周一早上会怎样。'
      ],
      '.path-list li b': ['从零开始的技术指南', '在网上保护自己', '付费软件的免费替代', '终端模式', '没有噪音的行情', '创意工作室'],
      '.path-list li span': [
        '35 篇讲解：AI 是什么、为什么半导体决定价格、诈骗是怎么找上门的。',
        '通行密钥、会话管理，以及两个防止账号被盗的习惯。',
        '发票、简历、贷款还款、单位换算——免费、在标签页里、无需上传。',
        '一个操作整个网站的 shell——ls、cd、cat、top、ask，用键盘走遍枢纽。',
        '实时价格，以及不只是 K 线的每日简报。',
        '15 个曾经需要订阅的浏览器应用：频谱图音乐、真正的 MIDI 导出、分层修图。'
      ],
      '.path-actions a': ['读第一篇指南', '试试工具', '打开终端', '读今天的分析'],

      '.hub-slide-tag': ['新 · 日本编辑台', '像素宫殿', '终端模式'],
      '.hub-slide-copy h2': ['旅行规划器——用日元规划一趟出国旅行。', '12 个小游戏，两分钟休息。', '像用 Linux 一样浏览枢纽。'],
      '.hub-slide-copy p': [
        '预算、日元贬值的实际花费、机票行情、酒店价格，以及 8 个英语国家的打包清单。',
        'Block Defender、Neon Horizon、Perfect Pour、Snake、2048 等 12 个，各自独立成页，键盘和手指都能玩。',
        '浏览器里的 shell——<code>ls</code>、<code>cd</code>、<code>cat</code>、<code>top</code>、<code>ask</code>。输入 <code>help</code>，只用键盘就能找到整个网站。'
      ],
      '.hub-slide-cta': ['打开旅行规划器 →', '去街机厅 →', '打开终端 →'],

      '#homeInterest .dih-eyebrow': '推荐页面',
      '#interestTitle': '最常打开的页面',
      '#homeInterest .dih-section-head p': '按这台设备上的打开次数排序。第一次来，就显示大家常用的入口。',
      '#homeInterest .dih-view-all': '查看全部 →',

      '.promo-eyebrow': ['<i></i> 创意工作室 · 已上线', '<i></i> 像素宫殿', '<i></i> VR 与 AR · 新'],
      '#studioBandTitle': '曾经需要<span>订阅</span>的软件',
      '#arcadeBandTitle': '12 个游戏。<span>零下载。</span>',
      '#vrBandTitle': '不只滚动页面。<span>走进去。</span>',
      '#creativeStudio .promo-head p': '15 个新的浏览器应用：在频谱图上画音乐、编排 MIDI 并导出真正的 .mid、分层编辑照片、逐帧做动画，还能批量压缩图片文件夹、生成整套 favicon。免费、私密、无需安装。',
      '.arcade .promo-head p': '领衔的是 Block Defender、Neon Horizon、Perfect Pour，共 12 台街机。键盘、鼠标、手指都能操作。两分钟休息，没有账户，没有安装。',
      '.vr-band .promo-head p': '3 个浏览器游戏和 1 间可以走进去的美术馆。VR、AR 和普通 3D 都能跑。有头显就用头显，没有就用兜里的手机，或者眼前的笔记本。无需安装，无需注册。',
      '.promo-actions a': ['看看新的 15 个 →', '所有分类', '鼓机', '去街机厅 →', '测打字速度', '打开 VR 枢纽 →', 'VR 游戏', 'VR 体验'],

      '#homeExplore .dih-eyebrow': '整个枢纽',
      '#exploreTitle': '七个房间，<em>一页看完</em>',
      '#homeExplore .chapter-copy > p': '不用无限滚动就能看完整个枢纽。选一个房间，看四五个，再去下一个。',
      '#homeExplore .dih-view-all': '打开工具箱 →',
      '#homeExplore figcaption': '<b>七个标签，各有几样精选。</b> 指南、工具、游戏、VR、行情、新闻、博客。',
      '.hub-tab': ['🎮 游戏', '🥽 VR 与 3D', '🛠️ 软件', '🧠 指南', '📈 行情', '📰 新闻', '📝 博客'],

      '#marketPulse .dih-eyebrow': '行情脉搏',
      '#pulseTitle': '实时价格，没有噪音',
      '#marketPulse .dih-view-all': '打开 →',
      '.pulse-note': '延迟报价 · 不构成投资建议',
      '#homeNews .dih-eyebrow': '实时编辑台',
      '#homeNewsTitle': '最新科技新闻',
      '#homeNews .dih-view-all': '全部新闻 →',

      '#homeBriefing .dih-eyebrow': '今日简报',
      '#briefingTitle': '正在推动科技业的事情',
      '#homeBriefing .dih-section-head p': '给需要据此行动、而不只是阅读的人看的分析。',
      '#homeBriefing .dih-view-all': '全部文章 →',

      '#homeApp .dih-eyebrow': '随手可用',
      '#newsletterTitle': '每周一封邮件，把枢纽放进口袋。',
      '#homeApp > div > p': '存到主屏幕，指南和工具离线也能用；也可以每周收到一封简报邮件。两者都免费。',
      '#pwaInstall': '安装应用',
      '#homeApp .dih-btn-primary': '免费订阅 →',
      '.dih-explore > .dih-eyebrow': '再看一些',
      '.home-more-links a': ['⌨️ 终端模式', '🛠️ 软件', '🎮 像素宫殿', '🥽 VR 与 3D', '💻 科技产品', '📰 新闻', '✉️ 订阅邮件'],

      '.dih-footer-brand > p': '为每个人准备的独立科技枢纽：AI 研究、市场动态、实用指南、免费工具，以及 AI 向导 Digi。',
      '.dih-footer-brand .dih-pill': '<span class="dih-dot"></span> 每日更新',
      '.dih-footer-col h3': ['探索', '关于', '走得更远'],
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': '博客与分析', '/techtopics': '技术指南', '/software': '软件与工具', '/terminal': '终端模式', '/techproducts': '科技产品', '/games': '像素宫殿', '/vr': 'VR 与 3D', '/digi': 'Digi AI 向导', '/news': '世界与科技新闻', '/quiz': '科技问答', '/about': '关于我们', '/services': '服务', '/advertise': '广告', '/coincompass': 'CoinCompass', '/privacy-policy': '隐私' },
      '.dih-footer-cta p': '每周一封邮件，只讲真正重要的 AI、市场和软件。',
      '.dih-footer-cta .dih-btn': '免费订阅',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · 独立科技媒体',
      '.dih-footer-bottom nav a': { '/blog': '博客', '/techtopics': '指南', '/software': '工具', '/contact': '联系', '/terminal': '终端', '/vr': 'VR', '/sitemap.xml': '站点地图' }
    },
  };

  /* The English copy in this round dropped the "digital twin" metaphor for
     plain, practical wording. Keep the other tables saying the same thing
     instead of leaving the old abstract lines in three languages. */
  COPY.ja['#homeAnswer'] = '<b>ひと言で:</b> Digital Infohub は無料の独立系テックメディア兼ブラウザの道具箱です。ツールは請求書・PDF・写真整理・音声・単位変換といった日常の用事をタブの中で片づけ、35本のガイドが技術の仕組みを平易な言葉で説明します。小ゲームとWebXRの部屋は休憩用、ライブ相場・ニュース・コミュニティが文脈を添えます。ダウンロードもアカウントもペイウォールもありません。 <span class="hero-updated">最終更新 <time datetime="2026-12-04">2026年12月4日</time></span>';
  COPY.ja['#homeBridge .dih-eyebrow'] = 'ここでできること';
  COPY.ja['#bridgeTitle'] = '毎日の用事を、<em>タブの中で片づける。</em>';
  COPY.ja['.bridge-lead'] = 'Digital Infohub は、毎日の用事のための実用的なブラウザツールです。請求書の作成、写真の整理、メロディのスケッチ、ノートの整理、旅行の計画 — すべて今開いているタブで完了します。ダウンロードもアカウントもペイウォールもありません。左が紙の版、右が実際に使える版です。';

  COPY.de['#homeAnswer'] = '<b>Kurz gesagt:</b> Digital Infohub ist eine kostenlose, unabhängige Tech-Publikation mit Browser-Toolbox. Die Werkzeuge erledigen Alltägliches — Rechnungen, PDFs, Fotos, Audio, Einheiten — direkt im Tab; die 35 Guides erklären Technik in klaren Worten; Spiele und WebXR-Räume sind für die Pause da; Live-Märkte, News und Community liefern den Kontext. Kein Download, kein Konto, keine Paywall. <span class="hero-updated">Zuletzt aktualisiert <time datetime="2026-12-04">4. Dezember 2026</time></span>';
  COPY.de['#homeBridge .dih-eyebrow'] = 'Was du hier tun kannst';
  COPY.de['#bridgeTitle'] = 'Alltagsaufgaben, <em>fertig im Tab.</em>';
  COPY.de['.bridge-lead'] = 'Digital Infohub gibt dir praktische Browser-Werkzeuge für die Aufgaben, die du ohnehin erledigst. Rechnung schreiben, Fotos aufräumen, eine Melodie skizzieren, Notizen ordnen oder eine Reise planen — alles im offenen Tab, ohne Download, ohne Konto, ohne Paywall. Links die Papierfassung, rechts die nutzbare.';

  COPY.ko['#homeAnswer'] = '<b>한 줄로:</b> Digital Infohub는 무료 독립 기술 매체이자 브라우저 도구함입니다. 도구는 청구서·PDF·사진 정리·오디오·단위 변환 같은 일을 탭 안에서 끝내고, 35편의 가이드가 기술 원리를 쉬운 말로 설명합니다. 작은 게임과 WebXR 공간은 휴식용이며, 실시간 시세·뉴스·커뮤니티가 맥락을 더합니다. 다운로드도 계정도 유료 결제도 없습니다. <span class="hero-updated">마지막 업데이트 <time datetime="2026-12-04">2026년 12월 4일</time></span>';
  COPY.ko['#homeBridge .dih-eyebrow'] = '여기서 할 수 있는 일';
  COPY.ko['#bridgeTitle'] = '매일의 일을, <em>탭 안에서 끝내기.</em>';
  COPY.ko['.bridge-lead'] = 'Digital Infohub는 매일 하는 일을 위한 실용적인 브라우저 도구입니다. 청구서 작성, 사진 정리, 멜로디 스케치, 노트 정리, 여행 계획 — 모두 지금 열린 탭에서 끝납니다. 다운로드도 계정도 유료 결제도 없습니다. 왼쪽은 종이 버전, 오른쪽은 실제로 쓰는 버전입니다.';

  COPY.ja['.hero-stat span'] = ['わかりやすいガイド', '無料ツール', '小さなゲーム', 'WebXR空間'];
  COPY.de['.hero-stat span'] = ['Klare Guides', 'Kostenlose Tools', 'Kleine Spiele', 'WebXR-Räume'];
  COPY.ko['.hero-stat span'] = ['쉬운 가이드', '무료 도구', '작은 게임', 'WebXR 공간'];

  /* The four pillar cards added this round are homepage chrome, so they follow
     the same choice. Counts stay in their own elements and are never painted
     over; only the words around them change. */
  COPY.zh['.home-pillar-badge'] = ['🧰 工具', '📚 指南', '🎮 游戏与 3D/WebXR', '📈 行情与社区'];
  COPY.zh['.home-pillar-label'] = ['个浏览器工具', '篇易懂指南', '个游戏', '个 WebXR 空间', '实时行情 · 公开休息室'];
  COPY.zh['.home-pillar p'] = [
    '发票、PDF、照片整理、音频、笔记和单位换算——都在标签页里完成。',
    'AI、芯片、安全与网络到底怎么运作，不用堆术语。',
    '两分钟街机休息，或者走进一个不需要头显的房间。',
    '平实的行情摘要，还有访客的帖子和聊天——不需要账户。'
  ];
  COPY.zh['.home-pillar-cta'] = [
    '打开工具箱 <span aria-hidden="true">→</span>',
    '阅读指南 <span aria-hidden="true">→</span>',
    '玩点什么 <span aria-hidden="true">→</span>',
    '看行情与帖子 <span aria-hidden="true">→</span>'
  ];

  COPY.ja['.home-pillar-badge'] = ['🧰 ツール', '📚 ガイド', '🎮 ゲームと3D/WebXR', '📈 マーケットとコミュニティ'];
  COPY.ja['.home-pillar-label'] = ['ブラウザツール', 'やさしいガイド', 'ゲーム', 'WebXR空間', 'ライブ相場・公開ラウンジ'];
  COPY.ja['.home-pillar p'] = [
    '請求書、PDF、写真整理、音声、ノート、単位変換 — すべてタブの中で。',
    'AI・半導体・セキュリティ・ネットが実際どう動くかを、専門用語の壁なしで。',
    '2分のアーケード休憩、またはヘッドセットなしで入れる部屋。',
    '平易な相場の要約と、訪問者の投稿・チャット — アカウント不要。'
  ];
  COPY.ja['.home-pillar-cta'] = ['道具箱を開く <span aria-hidden="true">→</span>', 'ガイドを読む <span aria-hidden="true">→</span>', '何か遊ぶ <span aria-hidden="true">→</span>', 'マーケットと投稿を見る <span aria-hidden="true">→</span>'];

  COPY.de['.home-pillar-badge'] = ['🧰 Tools', '📚 Guides', '🎮 Spiele & 3D/WebXR', '📈 Märkte & Community'];
  COPY.de['.home-pillar-label'] = ['Browser-Werkzeuge', 'verständliche Guides', 'Spiele', 'WebXR-Räume', 'Live-Kurse · offene Lounge'];
  COPY.de['.home-pillar p'] = [
    'Rechnungen, PDFs, Fotos, Audio, Notizen und Einheiten — direkt im Tab.',
    'Wie KI, Chips, Sicherheit und das Netz wirklich funktionieren, ohne Fachchinesisch.',
    'Eine Arcade-Pause oder ein Raum, den du ohne Headset betreten kannst.',
    'Klare Markt-Zusammenfassungen plus Beiträge und Chat anderer Besucher — ohne Konto.'
  ];
  COPY.de['.home-pillar-cta'] = ['Toolbox öffnen <span aria-hidden="true">→</span>', 'Guides lesen <span aria-hidden="true">→</span>', 'Etwas spielen <span aria-hidden="true">→</span>', 'Märkte & Beiträge <span aria-hidden="true">→</span>'];

  COPY.ko['.home-pillar-badge'] = ['🧰 도구', '📚 가이드', '🎮 게임 & 3D/WebXR', '📈 마켓 & 커뮤니티'];
  COPY.ko['.home-pillar-label'] = ['브라우저 도구', '쉬운 가이드', '게임', 'WebXR 공간', '실시간 시세 · 공개 라운지'];
  COPY.ko['.home-pillar p'] = [
    '청구서, PDF, 사진 정리, 오디오, 노트, 단위 변환까지 — 모두 탭 안에서.',
    'AI, 반도체, 보안, 웹이 실제로 어떻게 돌아가는지 용어의 벽 없이.',
    '2분 아케이드 휴식, 또는 헤드셋 없이 들어가는 공간.',
    '평이한 시세 요약과 방문자의 게시물·채팅 — 계정 필요 없음.'
  ];
  COPY.ko['.home-pillar-cta'] = ['도구함 열기 <span aria-hidden="true">→</span>', '가이드 읽기 <span aria-hidden="true">→</span>', '뭔가 해 보기 <span aria-hidden="true">→</span>', '마켓과 게시물 <span aria-hidden="true">→</span>'];

  /* Community note and the Digi ask box are built at runtime by site.js, so
     they need the same treatment as the rest of the homepage chrome. */
  COPY.zh['.home-comm-note'] = '这里发布的内容都是公开的。你随时可以删除自己的帖子；被三位访客举报的内容会对所有人隐藏。';

  COPY.ja['.home-comm-note'] = 'ここに投稿されたものはすべて公開です。自分の投稿はいつでも削除できます。3人の訪問者が報告した内容は全員に非表示になります。';

  COPY.de['.home-comm-note'] = 'Alles hier Gepostete ist öffentlich. Du kannst deine eigenen Beiträge jederzeit löschen; was drei Besucher melden, wird für alle ausgeblendet.';

  COPY.ko['.home-comm-note'] = '여기 올린 글은 모두 공개됩니다. 내 글은 언제든 삭제할 수 있고, 방문자 세 명이 신고한 내용은 모두에게 숨겨집니다.';

  /* The live strip and the split Markets / Community pillar were the last
     English-only blocks on the homepage; they follow the same choice. */
  COPY.zh['#homeLive .dih-eyebrow'] = '实时';
  COPY.zh['#homeLiveTitle'] = '行情与头条，<em>两块分开的面板</em>';
  COPY.zh['#homeLive .dih-section-head p'] = '实时价格和今天的科技头条各占一块面板：行情与新闻不再混在一起。';
  COPY.zh['#homeLive .home-live-links a'] = ['行情 →', '全部新闻 →'];
  COPY.zh['.home-live-sub'] = ['行情脉搏', '最新科技新闻'];
  COPY.zh['#homeLive .home-brief-more'] = '实时行情 <span aria-hidden="true">→</span>';

  COPY.ja['#homeLive .dih-eyebrow'] = 'ライブ';
  COPY.ja['#homeLiveTitle'] = '相場と見出しを、<em>ふたつのパネルに</em>';
  COPY.ja['#homeLive .dih-section-head p'] = '価格と今日のテックニュースを別々のパネルに。相場とニュースが混ざりません。';
  COPY.ja['#homeLive .home-live-links a'] = ['マーケット →', 'すべてのニュース →'];
  COPY.ja['.home-live-sub'] = ['マーケットパルス', '最新テックニュース'];
  COPY.ja['#homeLive .home-brief-more'] = 'リアルタイム相場 <span aria-hidden="true">→</span>';

  COPY.de['#homeLive .dih-eyebrow'] = 'Live';
  COPY.de['#homeLiveTitle'] = 'Märkte und Schlagzeilen, <em>zwei klare Panels</em>';
  COPY.de['#homeLive .dih-section-head p'] = 'Live-Kurse und die Tech-Schlagzeilen des Tages in zwei getrennten Panels — Märkte und News bleiben auseinander.';
  COPY.de['#homeLive .home-live-links a'] = ['Märkte →', 'Alle News →'];
  COPY.de['.home-live-sub'] = ['Marktpuls', 'Frische Tech-News'];
  COPY.de['#homeLive .home-brief-more'] = 'Live-Kurse <span aria-hidden="true">→</span>';

  COPY.ko['#homeLive .dih-eyebrow'] = '라이브';
  COPY.ko['#homeLiveTitle'] = '시세와 헤드라인, <em>두 개의 패널</em>';
  COPY.ko['#homeLive .dih-section-head p'] = '실시간 시세와 오늘의 기술 헤드라인을 각각의 패널에 담았습니다. 시장과 뉴스가 섞이지 않습니다.';
  COPY.ko['#homeLive .home-live-links a'] = ['시세 →', '모든 뉴스 →'];
  COPY.ko['.home-live-sub'] = ['시장 펄스', '새 기술 뉴스'];
  COPY.ko['#homeLive .home-brief-more'] = '실시간 시세 <span aria-hidden="true">→</span>';

  COPY.zh['.home-pillar-cta'] = ['打开工具箱 <span aria-hidden="true">→</span>', '阅读指南 <span aria-hidden="true">→</span>', '玩点什么 <span aria-hidden="true">→</span>', '行情 <span aria-hidden="true">→</span>', '社区 <span aria-hidden="true">→</span>'];
  COPY.ja['.home-pillar-cta'] = ['道具箱を開く <span aria-hidden="true">→</span>', 'ガイドを読む <span aria-hidden="true">→</span>', '何か遊ぶ <span aria-hidden="true">→</span>', 'マーケット <span aria-hidden="true">→</span>', 'コミュニティ <span aria-hidden="true">→</span>'];
  COPY.de['.home-pillar-cta'] = ['Toolbox öffnen <span aria-hidden="true">→</span>', 'Guides lesen <span aria-hidden="true">→</span>', 'Etwas spielen <span aria-hidden="true">→</span>', 'Märkte <span aria-hidden="true">→</span>', 'Community <span aria-hidden="true">→</span>'];
  COPY.ko['.home-pillar-cta'] = ['도구함 열기 <span aria-hidden="true">→</span>', '가이드 읽기 <span aria-hidden="true">→</span>', '뭔가 해 보기 <span aria-hidden="true">→</span>', '시세 <span aria-hidden="true">→</span>', '커뮤니티 <span aria-hidden="true">→</span>'];

  var LANGS = ['en', 'ja', 'zh', 'de', 'ko'];
  var LANG_ATTR = { en: 'en', ja: 'ja', zh: 'zh', de: 'de', ko: 'ko' };
  var SELECTORS = Object.keys(COPY.ja);

  function normalise(value) {
    return LANGS.indexOf(value) > -1 ? value : 'en';
  }

  function stored() {
    try {
      /* A shared ?lang= link is a deliberate request for that language; it
         outranks whatever this browser picked last time. */
      var q = new URLSearchParams(location.search).get('lang');
      if (q && LANGS.indexOf(q) > -1) return q;
      var saved = localStorage.getItem(KEY);
      if (saved) return normalise(saved);
      /* One-time migration from the old homepage key. */
      var legacy = localStorage.getItem('dih_home_lang');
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
