/* Digital Infohub — homepage language switcher.
   English is the default. Japanese and Chinese replace the homepage's interface
   copy (navigation, hero, section headings, leads, buttons, newsletter, footer);
   article and tool names stay in their own language because they are content. */
(function () {
  'use strict';

  var KEY = 'dih_home_lang';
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

    zh: {
      '.dih-nav a': { '/': '首页', '/blog': '博客', '/techtopics': '技术指南', '/software': '软件', '/games': '游戏', '/vr': 'VR', '/coincompass': '市场', '/app': '更多' },
      '.dih-actions .dih-cta': '订阅',
      '.dih-drawer-grid a': ['首页', 'Digi', '博客', '技术指南', '软件', '科技产品', '游戏', 'VR', '市场', '更多'],
      '.dih-drawer-sub a': ['📰 科技新闻', '🎯 科技问答', '⚡ 工具', '🥽 VR 中心', '🎯 VR 游戏', '🖼️ VR 体验', '🧰 服务', '⌨️ 终端模式', '📊 最多打开的页面', '✉️ 联系我们'],
      '.dih-drawer-cta': '✉️ 订阅 — 每周科技情报',
      '.dih-drawer-note': 'Digital Infohub · 让每个人都能读懂科技，每个问题都有指南。',
      '.dih-ticker-label': '<span class="dih-dot"></span> 实时',
      '.dih-ticker-more': '市场 →',
      '.home-jump a': ['🚀 从这里开始', '🧭 浏览全站', '🥽 VR 与 AR', '📈 市场', '📰 新闻', '📝 分析', '⌨️ 终端'],

      '#heroLine1': '数字世界，',
      '#dynamicBadge': '给物理世界，一个数字人生',
      '#heroSubText': '一家独立科技媒体和一个免费工具箱，就在同一个标签页里：<b>35 篇通俗指南</b>、60 多个浏览器工具、十二款小游戏、实时行情，还有<b>可以走进去的 VR</b>。无需安装，无需账号，没有付费墙。',
      '.hero-stat span': ['清晰指南', '免费工具', 'VR 游戏与空间', '付费墙'],

      '#homeBridge .dih-eyebrow': '桥',
      '#bridgeTitle': '给真实的日常，<em>一个会干活儿的数字分身。</em>',
      '.bridge-lead': 'Digital Infohub 是你已经在过的两个世界之间的桥。桌上的发票、装满照片的鞋盒、脑海里的一段旋律、上课的笔记、一直计划的那次旅行——每一样都有一个数字版本。这个网站就在你已经打开的浏览器里把它做出来：不是摆着看的副本，而是真正在用的那一个。',
      '.bridge-labels span:first-child': '在物理世界',
      '.bridge-labels span:last-child': '在数字世界',
      '.bridge-pillar b': ['无需安装', '无需上传', '无需付费'],
      '.bridge-pillar small': ['每个工具都在当前标签页里运行', '文件始终留在你的设备上', '没有账号、邮箱和付费墙'],
      '.bridge-phys b': ['一张纸质发票', '一鞋盒照片', '脑子里的一段旋律', '一叠课堂笔记', '纸上画出的旅行', '一张博物馆门票'],
      '.bridge-phys small': ['复写联和文件柜', '冲印、底片、抽屉', '哼过一次就忘了', '页边、荧光笔、猜测', '打印件和汇率换算', '一个下午，一座城市'],
      '.bridge-digi b': ['发票生成器', '分层照片编辑器', 'MIDI 音序器', '35 篇通俗指南', 'たび組 旅行规划器', '可步入的 VR 美术馆'],
      '.bridge-digi small': ['明细项目、单一税率，打印或存为 PDF', '图层、12 种混合模式，导出 PNG', '钢琴卷帘、BPM，导出 .mid', '术语按你遇到的顺序讲清楚', '日元预算、汇率、打包清单', 'Artify Space，无需头显'],
      '.bridge-quote': '“物理世界不会消失。<span>它正在被复制一份。</span>”',
      '.bridge-note': '一生，两个世界——数字的那一半，应该和你一样努力。它不是只去一次的元宇宙，而是每周都会用到的数字生活：文件、照片、音乐和那些问题。',
      '.bridge-actions a': ['从工具箱开始 <span aria-hidden="true">→</span>', '走进美术馆'],

      '#homeFaq .dih-eyebrow': '直接回答',
      '#faqTitle': '这里是什么，<em>用大白话讲</em>',
      '.faq-lead': '留下来之前，大家最常问的五个问题。没有营销话术的答案。',
      '.faq-item summary': ['Digital Infohub 是什么？', '这里真的全部免费吗？', '需要上传我的文件吗？', '它是给谁用的？', '五分钟能做点什么？'],
      '.faq-item p': [
        'Digital Infohub 是一个免费的独立网站，把日常生活里的实物变成能用的数字版本。纸质发票变成带编号的 PDF，一鞋盒照片变成分层编辑器，一架子 CD 变成音乐工作室，你会去问人的问题变成通俗指南，计划中的旅行变成日元预算——全都在浏览器里，无需安装，也不上传任何文件。',
        '是的。所有指南、工具、游戏和 VR 房间都免费，不需要账号、邮箱或银行卡。网站靠广告而不是订阅维持，没有任何页面在付费墙后面。',
        '不需要。工具被设计成在浏览器里运行，所以发票、照片、音频和文件都留在你的设备上。没有上传步骤，服务器上也没有你作品的副本。',
        '给所有想要一个直白答案的人：第一次打开笔记本的人、今天就要发票或日文简历的职场人，或者想不用术语就搞懂 AI 和芯片的读者。',
        '做一张发票或一份日文简历、压缩一张图片、用日元规划旅行预算、玩两分钟小游戏，或者读一篇讲清你总听到的那个词的指南。'
      ],

      '#homeAbout .dih-eyebrow': '这是什么',
      '#aboutTitle': '一家科技媒体，一个工具箱，<em>在同一个标签页。</em>',
      '#homeAbout .about-copy p': [
        'Digital Infohub 是一个独立网站，写给想要直白答案的人：它是什么、要花多少钱、值不值得花时间。指南不预设任何背景，工具在你现有的浏览器里运行，这里没有任何地方要求你注册。',
        '它由一位设计师搭建和维护，靠广告而不是订阅维持，所以第一次打开笔记本的人，和周一就要上线软件的人，看到的是同样的页面。'
      ],
      '.about-actions a': ['浏览 35 篇指南 →', '打开工具箱', '这个网站是怎么做的 →'],
      '.about-do-label': '人们来这里主要做六件事',
      '.about-row b': ['弄懂一件事', '把活干完', '休息两分钟', '走进 VR 或 AR', '提一个问题', '看看价格'],
      '.about-row small': [
        'AI、芯片、安全与云，用不绕弯的话讲清楚。',
        '发票、简历、贷款还款、单位换算——60 多个免费工具。',
        '十二款小游戏，键盘或拇指都行，无需下载。',
        '三款 VR 游戏和一座可步入的美术馆，不戴头显也能玩。',
        'Digi 用你自己的话回答，再把你带到对应的指南。',
        '股票和加密货币，配一段平实的总结，而不是满屏图表。'
      ],

      '#homePaths .dih-eyebrow': '选一条路',
      '#pathsTitle': '刚接触这一切，还是<em>已经很深入？</em>',
      '#homePaths .chapter-copy > p': '两种精选入口，来自同一个库，区别只在于预设你懂多少。',
      '#homePaths .dih-view-all': '查看所有页面 →',
      '#homePaths figcaption': '<b>一个库，两种速度。</b> 上面是直白的答案，下面是细节。',
      '.path-tag': ['科技新手', '熟悉科技'],
      '.path-card h3': ['从词开始，而不是电路。', '跳过开头，直奔前沿。'],
      '.path-card > p': [
        '这里不预设任何背景。每篇指南都从人们真正会搜索的问题开始，边讲边解释术语，最后落到“该怎么办”——读十分钟，胜过刷一下午论坛。',
        '你已经知道模型、晶圆厂和 CDN 是什么。这里给你的是去掉厂商包装的深度：什么变了、要花多少、周一早上该怎么做。'
      ],
      '.path-list li b': ['从零开始的技术指南', '安全上网', '替代付费应用的工具', '终端模式', '没有噪音的市场', '创意工作室'],
      '.path-list li span': [
        '35 篇解读：AI 到底是什么，芯片为什么决定价格，诈骗如何进入你的收件箱。',
        '通行密钥、会话管理，以及阻止大多数账号被盗的两个习惯。',
        '发票、简历、贷款还款、换算——免费、在标签页里、不上传任何文件。',
        '覆盖整站的可用 shell——ls、cd、cat、top、ask。用键盘驾驭整个中心。',
        '实时价格和每日简报，给你背景，而不只是蜡烛图。',
        '十五个过去要订阅才能用的浏览器应用：频谱音乐、真正的 MIDI 导出、分层照片编辑。'
      ],
      '.path-actions a': ['读第一篇指南', '试试工具', '打开终端模式', '读今天的分析'],

      '.hub-slide-tag': ['新上线 · 日本专栏', '像素宫殿', '终端模式'],
      '.hub-slide-copy h2': ['たび組 — 用日元规划一次出国旅行。', '十二款小游戏。两分钟休息。', '像 Linux 一样浏览这个中心。'],
      '.hub-slide-copy p': [
        '预算、日元贬值的真实成本、机票基准、酒店价格，以及八个英语国家的打包清单。',
        'Block Defender、Neon Horizon、Perfect Pour、Snake、2048 等等——十二款游戏，各有独立页面，键盘或拇指都能玩。',
        '浏览器里的可用 shell——<code>ls</code>、<code>cd</code>、<code>cat</code>、<code>top</code>、<code>ask</code>。输入 <code>help</code>，用键盘探索整站。'
      ],
      '.hub-slide-cta': ['打开 たび組 →', '进入街机厅 →', '打开终端 →'],

      '#homeInterest .dih-eyebrow': '精选页面',
      '#interestTitle': '最常打开的页面',
      '#homeInterest .dih-section-head p': '按你在这台设备上打开的顺序排序；初次来访时显示最常用的入口。',
      '#homeInterest .dih-view-all': '完整榜单 →',

      '.promo-eyebrow': ['<i></i> 创意工作室 · 刚刚上线', '<i></i> 像素宫殿', '<i></i> VR 与 AR · 新'],
      '#studioBandTitle': '过去需要<span>订阅</span>的软件',
      '#arcadeBandTitle': '十二款游戏。<span>零下载。</span>',
      '#vrBandTitle': '别只是滑动。<span>走进去。</span>',
      '#creativeStudio .promo-head p': '十五个新的浏览器应用：在频谱上画音乐、编排 MIDI 并导出真正的 .mid、分层编辑照片、逐帧做动画、压缩整个图片文件夹、生成整套 favicon。免费、私密、无需安装。',
      '.arcade .promo-head p': 'Block Defender、Neon Horizon 和 Perfect Pour 领衔的十二台街机，键盘、鼠标或拇指都能操作。两分钟休息，无需账号，无需安装。',
      '.vr-band .promo-head p': '三款浏览器游戏和一座可步入的美术馆，VR、AR 或普通 3D 都能运行。有头显就用头显，没有就用口袋里的手机，或者你现在用的笔记本。无需安装，也无需注册。',
      '.promo-actions a': ['探索全部 15 个新应用 →', '浏览所有分类', '鼓机', '进入街机厅 →', '测测打字速度', '打开 VR 中心 →', 'VR 游戏', 'VR 体验'],

      '#homeExplore .dih-eyebrow': '整个中心',
      '#exploreTitle': '七个房间，<em>一个页面</em>',
      '#homeExplore .chapter-copy > p': '不用无尽滚动就能看完整站。选一个房间，看四五样东西，然后继续。',
      '#homeExplore .dih-view-all': '打开工具箱 →',
      '#homeExplore figcaption': '<b>七个标签，每个几项精选。</b> 指南、工具、游戏、VR、市场、新闻、博客。',
      '.hub-tab': ['🎮 游戏', '🥽 VR 与 AR', '🛠️ 软件', '🧠 指南', '📈 市场', '📰 新闻', '📝 博客'],

      '#marketPulse .dih-eyebrow': '市场脉搏',
      '#pulseTitle': '实时价格，没有噪音',
      '#marketPulse .dih-view-all': '打开 →',
      '.pulse-note': '延迟报价 · 非投资建议',
      '#homeNews .dih-eyebrow': '实时编辑台',
      '#homeNewsTitle': '最新科技新闻',
      '#homeNews .dih-view-all': '全部新闻 →',

      '#homeBriefing .dih-eyebrow': '今日简报',
      '#briefingTitle': '正在塑造科技的报道',
      '#homeBriefing .dih-section-head p': '写给需要据此行动的人，而不只是读一读。',
      '#homeBriefing .dih-view-all': '全部文章 →',

      '#homeApp .dih-eyebrow': '保持联系',
      '#newsletterTitle': '每周一封邮件。把这个中心放进你的口袋。',
      '#homeApp > div > p': '添加到主屏幕，离线也能看指南和工具；或者用邮件收每周简报。两种都免费。',
      '#pwaInstall': '安装应用',
      '#homeApp .dih-btn-primary': '免费订阅 →',
      '.dih-explore > .dih-eyebrow': '继续探索',
      '.home-more-links a': ['⌨️ 终端模式', '🛠️ 软件', '🎮 像素宫殿', '🥽 VR 与 AR', '💻 科技产品', '📰 新闻', '✉️ 电子报'],

      '.dih-footer-brand > p': '为所有人准备的独立科技中心：AI 研究、市场动态、实用指南、免费工具，以及你的 AI 向导 Digi。',
      '.dih-footer-brand .dih-pill': '<span class="dih-dot"></span> 每日更新',
      '.dih-footer-col h3': ['探索', '公司', '领先一步'],
      '.dih-footer-col:not(.dih-footer-cta) a': { '/blog': '博客与分析', '/techtopics': '技术指南', '/software': '软件与工具', '/terminal': '终端模式', '/techproducts': '科技产品', '/games': '像素宫殿', '/vr': 'VR 与 AR', '/digi': 'Digi AI 向导', '/news': '实时新闻', '/quiz': '科技问答', '/about': '关于我们', '/services': '服务', '/advertise': '广告投放', '/coincompass': 'CoinCompass', '/privacy-policy': '隐私' },
      '.dih-footer-cta p': '每周一封邮件：真正重要的 AI、市场和软件故事。',
      '.dih-footer-cta .dih-btn': '免费订阅',
      '.dih-footer-bottom > span': '© 2026 Digital Infohub · 独立科技媒体',
      '.dih-footer-bottom nav a': { '/blog': '博客', '/techtopics': '指南', '/software': '工具', '/contact': '联系我们', '/terminal': '终端', '/vr': 'VR', '/sitemap.xml': '站点地图' }
    }
  };

  var LANGS = ['en', 'ja', 'zh'];
  var LANG_ATTR = { en: 'en', ja: 'ja', zh: 'zh-Hans' };
  var SELECTORS = Object.keys(COPY.ja);

  function normalise(value) {
    return value === 'ja' || value === 'zh' ? value : 'en';
  }

  function stored() {
    try { return normalise(localStorage.getItem(KEY)); } catch (e) { return 'en'; }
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
    document.querySelectorAll('[data-lang-switch] [data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === lang ? 'true' : 'false');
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
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
  }

  function init() {
    if (!document.querySelector('[data-lang-switch]')) return;
    remember();
    apply(stored());
    document.querySelectorAll('[data-lang-switch] [data-lang]').forEach(function (btn) {
      btn.addEventListener('click', function () { choose(btn.getAttribute('data-lang')); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.DIH_HOME_SET_LANG = choose;
})();
