/* Digital Infohub — interface languages for the hub (onboarding, settings,
   feed, navigation). Content titles and article text stay in their own
   language; this translates the chrome around them.

   Five priority languages, matching where the audience actually is: English
   (UK, US, Canada, Australia, India, Nigeria, South Africa), Japanese, Simplified
   Chinese, German (Germany, Austria) and Korean. The site-wide switcher lives in the header
   (assets/site.js, window.DIH_LANG) and writes the single key `dih_lang`;
   this file follows it, so one choice applies to every page.

   Storage: localStorage['dih_lang'] (migrated from hub_lang/dih_home_lang).
   Usage:  DIH_HUB_LANG.t('save');  DIH_HUB_LANG.setLang('ja');
           DIH_HUB_LANG.apply(root); DIH_HUB_LANG.on(fn);
   Elements can be marked up with data-hub-i18n="key" (textContent),
   data-hub-i18n-html (innerHTML), -ph (placeholder), -aria (aria-label). */
(function () {
  'use strict';

  var KEY = 'dih_lang';
  var NAMES = { en: 'English', ja: '日本語', zh: '简体中文', de: 'Deutsch', ko: '한국어' };
  var ORDER = ['en', 'ja', 'zh', 'de', 'ko'];

  var EN = {
    lang: 'Language',
    privacy: 'Stored locally in your browser — no login, no tracking, change anytime.',
    kicker: 'Build your algorithm',
    title: 'Your feed, <em>your algorithm.</em>',
    lead: 'Ten seconds here and the homepage becomes a shelf built around you — the tools, guides, games and briefings you actually want, in a mix that never turns into a wall of news. Everything is saved on this device, and you can change it whenever you like.',
    step1: 'What should we call you?',
    step1hint: 'Leave it blank and we will call you Explorer.',
    nameph: 'What should we call you?',
    step2: 'What do you want on your hub?',
    step2hint: 'Pick as many as you like. Each one adds a whole shelf to your feed.',
    step3: 'Your interests',
    step3hint: 'Subtler signals than the shelves above — they reorder cards instead of adding categories.',
    step4: 'Favourite colour',
    step4hint: 'Used for buttons, pills and card highlights. Text contrast adjusts automatically.',
    step5: 'Feed mix',
    mixTools: 'More tools & apps',
    mixBalanced: 'Balanced mix',
    mixGuides: 'More guides & news',
    algoOpen: 'Algorithm settings',
    algoTitle: 'Tune your algorithm',
    algoLead: 'Choose what your feed leans toward. Two taps, saved on this device, no account.',
    algoMix: 'Feed mix',
    algoMixHint: 'Pick a balance. It changes the ranking, not the whole page.',
    algoToolsDesc: 'Tools and apps get a boost.',
    algoBalancedDesc: 'A bit of everything, evenly.',
    algoGuidesDesc: 'Guides and news get a boost.',
    algoTopics: 'Topics you care about',
    algoTopicsHint: 'Optional. Each topic nudges related cards up.',
    algoShelves: 'Shelves to include',
    algoShelvesHint: 'Each shelf adds a section of the hub.',
    algoSave: 'Save algorithm',
    algoDirty: 'Unsaved changes',
    algoDiscard: 'Discard your unsaved algorithm changes?',
    algoSavedTitle: 'Your feed is tuned',
    algoSavedBody: 'Your mix is saved on this device. The feed below is already re-ranked for you.',
    algoSeeFeed: 'See your personalized feed',
    algoKeepBrowsing: 'Keep browsing',
    algoFullSetup: 'Full setup: name, colour and setup code',
    algoFullSetupShort: 'Full setup',
    algoReset: 'Reset choices',
    algoAll: 'All settings',
    algoTune: 'Algorithm',
    algoAdjust: 'Tune',
    algoSetup: 'Set up',
    algoOneTopic: '1 topic',
    algoNTopic: '{n} topics',
    algoOneShelf: '1 shelf',
    algoNShelf: '{n} shelves',
    launch: 'Launch my personalized hub',
    skip: 'Skip for now (explore everything)',
    foot: 'No account, no email, no cookie banner.',
    close: 'Close',
    settings: 'Settings',
    saved: 'Saved',
    save: 'Save changes',
    reopen: 'Re-open welcome',
    reset: 'Reset algorithm',
    move: 'Move your setup',
    moveHint: 'Copy a setup code to bring your feed, pins and colour to another device — no account involved.',
    export: 'Copy setup code',
    restore: 'Restore setup',
    restoreRun: 'Restore this setup',
    restorePh: 'Paste a setup code here, then press Restore',
    defaultColour: 'Reset to default cyan',
    feedKicker: 'Your hub',
    feedTitle: 'Built around you, <em>on your own terms</em>',
    feedSub: 'Pick a few shelves and interests and this page becomes your own discovery feed. Everything is scored in your browser and saved on this device — no account, no tracking.',
    fForyou: 'For You',
    fAll: 'Hub Tools & Guides',
    fCommunity: 'Community Showcase',
    fChat: 'Live Chat',
    more: 'More like this',
    less: 'Show less',
    loadMore: 'Load more',
    dock: 'Your quick dock',
    dockHint: 'pinned for one click',
    recent: 'Pick up where you left off',
    clear: 'clear',
    empty: 'Nothing in this filter yet.',
    loading: 'Building your feed…',
    wildcard: 'Discover something new on the hub',
    whyShelf: 'Because you chose {x}',
    whyInterest: 'Because you like {x}',
    whyPinned: 'Pinned in your toolbox',
    whyToolsMix: 'From your tools-first mix',
    whyGuidesMix: 'From your guides-and-news mix',
    whyPopular: 'Popular {x}',
    pin: 'Save to your toolbox',
    unpin: 'Remove from your toolbox',
    toastPin: 'Pinned to your quick dock',
    toastUnpin: 'Removed from your quick dock',
    toastFull: 'Toolbox full — swapped out the oldest pin',
    toastDock: 'Quick dock cleared',
    toastRecent: 'Recently explored cleared',
    toastMore: 'More {x} — feed updated',
    toastLess: 'Less {x} — feed updated',
    greetHi: 'Hi {name} — ',
    greetShelf: 'your mix draws on {n} shelves',
    greetShelf1: 'your mix draws on 1 shelf',
    greetAnd: ' and {n} interests',
    greetAnd1: ' and 1 interest',
    mixToolsEnd: ', weighted toward tools and apps.',
    mixGuidesEnd: ', weighted toward guides and news.',
    mixBalancedEnd: '.',
    greetTail: ' Tune it any time — everything stays on this device.',
    /* community */
    commLabel: 'Community',
    commPost: 'Share a post',
    commChat: 'Open the live chat',
    commNote: 'Public — no account needed.',
    cCompose: 'Share something',
    cTitle: 'Community showcase',
    cSub: 'Post a build, a screenshot or a question. Anonymous by default, and you can delete your own posts any time.',
    cLocal: 'This device only: posts and chat are not being shared right now.',
    cLive: 'Public lounge: posts and chat are shared with every visitor, no account needed.',
    cPending: 'Saved on this device — it will post as soon as you are back online.',
    cOffline: 'Could not reach the shared lounge. Check your connection and try again.',
    cDup: 'You just posted that — give it a minute.',
    cPost: 'Post',
    cBody: 'What did you make or find?',
    cTags: 'Topics',
    cLink: 'Link (optional)',
    cLinkPh: 'https://github.com/…',
    cMedia: 'Image or short video',
    cMediaHint: 'Images become WebP (max 5 MB). Video MP4/WebM, up to 30s and 18 MB. GPS data is stripped.',
    cHandle: 'Your handle',
    cAnon: '#anon',
    cBad: 'Links must be a plain https address — no other scheme, no login in front of the @.',
    cRate: 'Slow down a moment — one message every 3 seconds.',
    cRatePost: 'You have posted 5 times this hour. Take a break and come back.',
    cEmpty: 'No community posts yet. Be the first.',
    cBadge: 'Community Post',
    cChat: 'Hub Lounge',
    cChatSub: 'Live chat, four rooms, anonymous by default.',
    cSend: 'Send',
    cChatPh: 'Say something kind and useful…',
    cReport: 'Report',
    cBlock: 'Block',
    cBlocked: 'Blocked. Their posts and messages are hidden on this device.',
    cReported: 'Reported. Thanks — it is hidden for you.',
    cViews: 'views',
    cReply: 'Reply',
    cReplyPh: 'Write a reply…',
    cReplySend: 'Send reply',
    cReplySent: 'Reply posted.',
    cNoReplies: 'No replies yet — be the first.',
    cDelete: 'Delete',
    cDeleteAsk: 'Delete this for everyone? It cannot be undone.',
    cDeleted: 'Deleted.',
    cNotYours: 'You can only delete what you posted.',
    cRateReply: 'Twelve replies an hour. Take a break and come back.',
    cNewMsg: '{n} new in the lounge',
    cOpen: 'Open',
    cTooBig: 'That file is too large for the free tier.',
    cWrongType: 'That file type is not allowed here.',
    cTooLong: 'Keep it under {n} characters.',
    cVideoLong: 'Clips must be 30 seconds or shorter.',
    cSignup: 'Claim a handle (optional)',
    cSignupNote: 'Reading, posting and chat never need an account.',
    cReq: 'Request a domain',
    searchPh: 'Search the hub — guides, tools, pages',
    searchPhShort: 'Search the hub',
    search: 'Search',
    searchAria: 'Search Digital Infohub',
    askDigiFoot: 'Ask Digi in a conversation',
    interestNote: 'Counted privately on this device, never sent anywhere. <a href="/terminal#interest">Open the interest board</a> for every page.'
  };


  var DICT = { en: EN };

  /* --------------------------------------------------------------- Japanese */
  DICT.ja = {
    lang: '言語', privacy: 'このブラウザにだけ保存されます — ログインなし、追跡なし、いつでも変更できます。',
    kicker: 'アルゴリズムを組み立てる', title: 'あなたのフィード、<em>あなたのアルゴリズム。</em>',
    lead: '10秒でホームページがあなた専用の棚になります。欲しいツール、ガイド、ゲーム、解説だけを、ニュースの壁にならない配分で。すべてこの端末に保存され、いつでも変えられます。',
    step1: '何と呼べばいいですか？', step1hint: '空欄なら「Explorer」と呼びます。', nameph: '何と呼べばいいですか？',
    step2: 'ハブに何を並べますか？', step2hint: 'いくつでも選べます。選んだぶんだけ棚が増えます。',
    step3: '興味のあること', step3hint: '上の棚より弱い信号です。カテゴリを増やさず、並び順を変えます。',
    step4: '好きな色', step4hint: 'ボタン、ピル、カードの強調に使います。文字のコントラストは自動で調整します。',
    step5: 'フィードの配合', mixTools: 'ツール多め', mixBalanced: 'バランス', mixGuides: 'ガイドとニュース多め',
    algoOpen: 'アルゴリズム設定', algoTitle: 'アルゴリズムを調整',
    algoLead: 'フィードをどちらに寄せるかを選べます。この端末に保存され、アカウントは不要です。',
    algoMix: 'フィードの配合', algoMixHint: 'バランスを選ぶだけ。並び順が変わり、ページ全体は変わりません。',
    algoToolsDesc: 'ツールとアプリを優先します。', algoBalancedDesc: 'すべてを均等に。', algoGuidesDesc: 'ガイドとニュースを優先します。',
    algoTopics: '興味のあるトピック', algoTopicsHint: '任意。選んだトピックのカードが上がります。',
    algoShelves: '含める棚', algoShelvesHint: '棚を選ぶと、その分野がフィードに加わります。',
    algoSave: 'アルゴリズムを保存', algoReset: '選択をリセット', algoAll: 'すべての設定',
    algoDirty: '未保存の変更', algoDiscard: '保存していないアルゴリズムの変更を破棄しますか？',
    algoSavedTitle: 'フィードを調整しました', algoSavedBody: 'この端末に保存しました。下のフィードはすでに並べ替えられています。',
    algoSeeFeed: '自分専用フィードを見る', algoKeepBrowsing: '閲覧を続ける',
    algoFullSetup: '詳細設定：名前・色・設定コード', algoFullSetupShort: '詳細設定',
    algoTune: 'アルゴリズム', algoAdjust: '調整', algoSetup: '設定する',
    algoOneTopic: 'トピック1件', algoNTopic: 'トピック{n}件', algoOneShelf: '棚1件', algoNShelf: '棚{n}件',
    launch: '自分用ハブを開く', skip: '今はスキップ（全部見る）', foot: 'アカウントもメールもクッキー通知もなし。',
    close: '閉じる', settings: '設定', saved: '保存しました', save: '変更を保存', reopen: 'ウェルカムを開く', reset: 'アルゴリズムを初期化',
    move: '設定の引っ越し', moveHint: 'セットアップコードをコピーすれば、フィード・ピン・色を別の端末へ。アカウント不要です。',
    export: 'コードをコピー', restore: '復元する', restoreRun: 'この設定を復元', restorePh: 'コードを貼り付けて「復元」を押してください',
    defaultColour: '既定のシアンに戻す',
    feedKicker: 'あなたのハブ', feedTitle: 'あなたを中心に、<em>あなたのペースで</em>',
    feedSub: '棚と興味をいくつか選ぶと、このページがあなたの探索フィードになります。採点はブラウザ内で行われ、この端末に保存されます。',
    fForyou: 'あなた向け', fAll: 'ツールとガイド', fCommunity: 'コミュニティ', fChat: 'ライブチャット',
    more: 'もっと見たい', less: '減らす', loadMore: 'もっと読む',
    dock: 'クイックドック', dockHint: 'ワンクリックで開くピン', recent: '続きから', clear: 'クリア',
    empty: 'このフィルターにはまだ何もありません。', loading: 'フィードを組み立てています…',
    wildcard: 'ハブの新しい発見',
    whyShelf: '「{x}」を選んだから', whyInterest: '「{x}」が好きだから', whyPinned: 'ツールボックスにピン留め', whyToolsMix: 'ツール多めの配合から', whyGuidesMix: 'ガイドとニュース多めの配合から', whyPopular: '人気の{x}',
    pin: 'ツールボックスに保存', unpin: 'ツールボックスから外す',
    toastPin: 'クイックドックにピン留めしました', toastUnpin: 'クイックドックから外しました', toastFull: 'ドックがいっぱい — 一番古いピンを入れ替えました',
    toastDock: 'クイックドックを空にしました', toastRecent: '最近見たページを消しました', toastMore: '{x} を増やしました', toastLess: '{x} を減らしました',
    greetHi: '{name} さん、こんにちは — ', greetShelf: '{n}個の棚', greetShelf1: '1個の棚', greetAnd: 'と{n}個の興味', greetAnd1: 'と1個の興味',
    mixToolsEnd: 'をツール寄りに。', mixGuidesEnd: 'をガイドとニュース寄りに。', mixBalancedEnd: 'で組んでいます。', greetTail: ' いつでも調整できます（保存先はこの端末だけ）。',
    commLabel: 'コミュニティ', commPost: '投稿する', commChat: 'ライブチャットを開く', commNote: '公開・アカウント不要。',
    cCompose: '投稿する', cTitle: 'コミュニティ・ショーケース', cSub: '作品、スクリーンショット、質問をどうぞ。既定は匿名で、自分の投稿はいつでも削除できます。',
    cLocal: 'この端末のみ：現在、投稿とチャットは共有されていません。',
    cLive: '公開ラウンジ：投稿とチャットはすべての訪問者と共有されます。アカウントは不要です。',
    cPending: 'この端末に保存しました。オンラインに戻り次第投稿します。',
    cOffline: '共有ラウンジに接続できませんでした。通信状態を確認して再度お試しください。',
    cDup: '同じ内容を投稿したばかりです。少し待ってからどうぞ。',
    cPost: '投稿', cBody: '何を作り、何を見つけましたか？', cTags: 'トピック', cLink: 'リンク（任意）', cLinkPh: 'https://github.com/…',
    cMedia: '画像または短い動画', cMediaHint: '画像はWebP（最大5MB）。動画はMP4/WebM、30秒・18MBまで。GPS情報は削除します。',
    cHandle: 'ハンドル名', cAnon: '#匿名',
    cBad: 'リンクは通常の https アドレスのみです。他のスキームや @ の前のログイン情報は使えません。',
    cRate: '少しゆっくり — メッセージは3秒に1回までです。', cRatePost: '1時間に5回投稿しました。少し休んでからどうぞ。',
    cEmpty: 'まだ投稿はありません。最初の一人になりませんか。', cBadge: 'コミュニティ投稿',
    cChat: 'ハブラウンジ', cChatSub: 'ライブチャット、4つの部屋、既定は匿名。', cSend: '送信', cChatPh: 'やさしく役に立つことを…',
    cReport: '通報', cBlock: 'ブロック', cBlocked: 'ブロックしました。この端末では相手の投稿とメッセージを隠します。', cReported: '通報しました。あなたには非表示になります。',
    cViews: '閲覧', cReply: '返信', cReplyPh: '返信を書く…', cReplySend: '返信を送信', cReplySent: '返信しました。',
    cNoReplies: 'まだ返信はありません。最初の一人になりませんか。', cDelete: '削除',
    cDeleteAsk: '全員から削除しますか？元に戻せません。', cDeleted: '削除しました。',
    cNotYours: '削除できるのは自分が投稿したものだけです。', cRateReply: '返信は1時間に12件までです。少し休んでからどうぞ。',
    cNewMsg: 'ラウンジに新着 {n} 件', cOpen: '開く',
    cTooBig: '無料枠には大きすぎるファイルです。', cWrongType: 'この形式は許可されていません。', cTooLong: '{n}文字以内にしてください。', cVideoLong: '動画は30秒までです。',
    cSignup: 'ハンドルを確保（任意）', cSignupNote: '読む・投稿・チャットにアカウントは不要です。', cReq: 'ドメインをリクエスト'
  };

  /* ----------------------------------------------------------------- Spanish */
  
  /* ------------------------------------------------------------------ French */
  
  /* ------------------------------------------------------------------ German */
  DICT.de = {
    lang: 'Sprache', privacy: 'Nur in diesem Browser gespeichert — kein Login, kein Tracking, jederzeit änderbar.',
    kicker: 'Baue deinen Algorithmus', title: 'Dein Feed, <em>dein Algorithmus.</em>',
    lead: 'Zehn Sekunden, und die Startseite wird dein Regal: die Tools, Guides, Spiele und Analysen, die du wirklich willst — in einer Mischung, die nie zur News-Wand wird. Alles bleibt auf diesem Gerät.',
    step1: 'Wie sollen wir dich nennen?', step1hint: 'Leer lassen — dann nennen wir dich Explorer.', nameph: 'Wie sollen wir dich nennen?',
    step2: 'Was soll in deinem Hub stehen?', step2hint: 'Wähle so viele du willst. Jede Auswahl fügt ein Regal hinzu.',
    step3: 'Deine Interessen', step3hint: 'Feinere Signale als die Regale: Sie sortieren Karten um, statt Kategorien hinzuzufügen.',
    step4: 'Lieblingsfarbe', step4hint: 'Für Buttons, Pills und Karten. Der Textkontrast passt sich automatisch an.',
    step5: 'Feed-Mischung', mixTools: 'Mehr Tools', mixBalanced: 'Ausgeglichen', mixGuides: 'Mehr Guides und News',
    algoOpen: 'Algorithmus-Einstellungen', algoTitle: 'Algorithmus anpassen',
    algoLead: 'Wähle, wohin dein Feed tendiert. Zwei Klicks, auf diesem Gerät gespeichert, kein Konto.',
    algoMix: 'Feed-Mischung', algoMixHint: 'Wähle eine Balance. Sie ändert die Reihenfolge, nicht die ganze Seite.',
    algoToolsDesc: 'Tools und Apps werden bevorzugt.', algoBalancedDesc: 'Von allem etwas, gleichmäßig.', algoGuidesDesc: 'Guides und News werden bevorzugt.',
    algoTopics: 'Themen, die dich interessieren', algoTopicsHint: 'Optional. Jedes Thema hebt passende Karten an.',
    algoShelves: 'Enthaltene Regale', algoShelvesHint: 'Jedes Regal fügt einen Bereich des Hubs hinzu.',
    algoSave: 'Algorithmus speichern', algoReset: 'Auswahl zurücksetzen', algoAll: 'Alle Einstellungen',
    algoDirty: 'Ungespeicherte Änderungen', algoDiscard: 'Nicht gespeicherte Algorithmus-Änderungen verwerfen?',
    algoSavedTitle: 'Dein Feed ist eingestellt', algoSavedBody: 'Deine Mischung ist auf diesem Gerät gespeichert. Der Feed unten ist bereits neu sortiert.',
    algoSeeFeed: 'Deinen persönlichen Feed ansehen', algoKeepBrowsing: 'Weiter stöbern',
    algoFullSetup: 'Vollständiges Setup: Name, Farbe und Setup-Code', algoFullSetupShort: 'Vollsetup',
    algoTune: 'Algorithmus', algoAdjust: 'Anpassen', algoSetup: 'Einrichten',
    algoOneTopic: '1 Thema', algoNTopic: '{n} Themen', algoOneShelf: '1 Regal', algoNShelf: '{n} Regale',
    launch: 'Meinen Hub öffnen', skip: 'Erstmal überspringen (alles ansehen)', foot: 'Kein Konto, keine E-Mail, kein Cookie-Banner.',
    close: 'Schließen', settings: 'Einstellungen', saved: 'Gespeichert', save: 'Änderungen speichern', reopen: 'Willkommen erneut öffnen', reset: 'Algorithmus zurücksetzen',
    move: 'Setup übertragen', moveHint: 'Kopiere einen Code und nimm Feed, Pins und Farbe auf ein anderes Gerät — ohne Konto.',
    export: 'Code kopieren', restore: 'Wiederherstellen', restoreRun: 'Dieses Setup wiederherstellen', restorePh: 'Code einfügen, dann Wiederherstellen drücken',
    defaultColour: 'Zurück zum Standard-Cyan',
    feedKicker: 'Dein Hub', feedTitle: 'Um dich herum gebaut, <em>ganz nach deinen Regeln</em>',
    feedSub: 'Wähle Regale und Interessen — diese Seite wird dein Feed. Bewertet wird im Browser, gespeichert auf diesem Gerät.',
    fForyou: 'Für dich', fAll: 'Tools und Guides', fCommunity: 'Community', fChat: 'Live-Chat',
    more: 'Mehr davon', less: 'Weniger davon', loadMore: 'Mehr laden',
    dock: 'Dein Schnell-Dock', dockHint: 'mit einem Klick erreichbar', recent: 'Weitermachen, wo du warst', clear: 'löschen',
    empty: 'In diesem Filter ist noch nichts.', loading: 'Dein Feed wird gebaut…',
    wildcard: 'Entdecke etwas Neues im Hub',
    whyShelf: 'Weil du {x} gewählt hast', whyInterest: 'Weil du {x} magst', whyPinned: 'In deiner Toolbox angepinnt', whyToolsMix: 'Aus deiner Tool-Mischung', whyGuidesMix: 'Aus deiner Guides-Mischung', whyPopular: 'Beliebt: {x}',
    pin: 'In die Toolbox speichern', unpin: 'Aus der Toolbox entfernen',
    toastPin: 'Im Schnell-Dock angepinnt', toastUnpin: 'Aus dem Dock entfernt', toastFull: 'Dock voll — der älteste Pin wurde ersetzt',
    toastDock: 'Dock geleert', toastRecent: 'Verlauf gelöscht', toastMore: 'Mehr {x} — Feed aktualisiert', toastLess: 'Weniger {x} — Feed aktualisiert',
    greetHi: 'Hallo {name} — ', greetShelf: 'deine Mischung nutzt {n} Regale', greetShelf1: 'deine Mischung nutzt 1 Regal', greetAnd: ' und {n} Interessen', greetAnd1: ' und 1 Interesse',
    mixToolsEnd: ', Richtung Tools.', mixGuidesEnd: ', Richtung Guides und News.', mixBalancedEnd: '.', greetTail: ' Jederzeit anpassbar — alles bleibt auf diesem Gerät.',
    commLabel: 'Community', commPost: 'Beitrag teilen', commChat: 'Live-Chat öffnen', commNote: 'Öffentlich – kein Konto nötig.',
    cCompose: 'Etwas teilen', cTitle: 'Community-Schaufenster', cSub: 'Zeig ein Projekt, einen Screenshot oder eine Frage. Standardmäßig anonym, und du kannst deine Beiträge jederzeit löschen.',
    cLocal: 'Nur dieses Gerät: Beiträge und Chat werden gerade nicht geteilt.',
    cLive: 'Öffentlicher Lounge: Beiträge und Chat werden mit allen Besuchern geteilt, ohne Konto.',
    cPending: 'Auf diesem Gerät gespeichert – wird veröffentlicht, sobald du wieder online bist.',
    cOffline: 'Der gemeinsame Lounge ist nicht erreichbar. Prüfe deine Verbindung und versuche es erneut.',
    cDup: 'Das hast du gerade gepostet. Warte eine Minute.',
    cPost: 'Posten', cBody: 'Was hast du gebaut oder gefunden?', cTags: 'Themen', cLink: 'Link (optional)', cLinkPh: 'https://github.com/…',
    cMedia: 'Bild oder kurzes Video', cMediaHint: 'Bilder werden WebP (max. 5 MB). Video MP4/WebM, 30 s und 18 MB. GPS-Daten werden entfernt.',
    cHandle: 'Dein Name', cAnon: '#anon',
    cBad: 'Links müssen eine einfache https-Adresse sein – kein anderes Schema, keine Zugangsdaten vor dem @.',
    cRate: 'Langsam: eine Nachricht alle 3 Sekunden.', cRatePost: 'Fünf Beiträge in dieser Stunde. Komm später wieder.',
    cEmpty: 'Noch keine Beiträge. Sei die erste Person.', cBadge: 'Community-Beitrag',
    cChat: 'Hub Lounge', cChatSub: 'Live-Chat, vier Räume, standardmäßig anonym.', cSend: 'Senden', cChatPh: 'Sag etwas Hilfreiches und Freundliches…',
    cReport: 'Melden', cBlock: 'Blockieren', cBlocked: 'Blockiert. Beiträge und Nachrichten sind hier verborgen.', cReported: 'Gemeldet. Danke, für dich verborgen.',
    cViews: 'Aufrufe', cReply: 'Antworten', cReplyPh: 'Antwort schreiben…', cReplySend: 'Antwort senden',
    cReplySent: 'Antwort veröffentlicht.', cNoReplies: 'Noch keine Antworten. Sei die erste Person.',
    cDelete: 'Löschen', cDeleteAsk: 'Für alle löschen? Das lässt sich nicht rückgängig machen.', cDeleted: 'Gelöscht.',
    cNotYours: 'Du kannst nur löschen, was du selbst gepostet hast.', cRateReply: 'Zwölf Antworten pro Stunde. Mach eine Pause.',
    cNewMsg: '{n} neu im Lounge', cOpen: 'Öffnen',
    cTooBig: 'Diese Datei ist zu groß für das kostenlose Kontingent.', cWrongType: 'Dieser Dateityp ist nicht erlaubt.', cTooLong: 'Maximal {n} Zeichen.', cVideoLong: 'Videos dürfen höchstens 30 Sekunden lang sein.',
    cSignup: 'Namen reservieren (optional)', cSignupNote: 'Lesen, Posten und Chatten brauchen nie ein Konto.', cReq: 'Domain vorschlagen'
  };

  /* ---------------------------------------------------------------- Portuguese */
  
  /* ------------------------------------------------------------------ Korean */
  DICT.ko = {
    lang: '언어', privacy: '이 브라우저에만 저장됩니다 — 로그인 없음, 추적 없음, 언제든 변경 가능.',
    kicker: '나만의 알고리즘 만들기', title: '내 피드, <em>내 알고리즘.</em>',
    lead: '10초면 홈페이지가 나를 위한 선반이 됩니다. 원하는 도구, 가이드, 게임, 브리핑만 뉴스 벽이 되지 않는 비율로. 모두 이 기기에 저장되고 언제든 바꿀 수 있습니다.',
    step1: '어떻게 부를까요?', step1hint: '비워 두면 Explorer라고 부릅니다.', nameph: '어떻게 부를까요?',
    step2: '허브에 무엇을 놓을까요?', step2hint: '원하는 만큼 고르세요. 고른 만큼 선반이 늘어납니다.',
    step3: '관심사', step3hint: '선반보다 약한 신호입니다. 카테고리를 늘리지 않고 순서만 바꿉니다.',
    step4: '좋아하는 색', step4hint: '버튼, 알약, 카드 강조에 씁니다. 글자 대비는 자동으로 조정됩니다.',
    step5: '피드 구성', mixTools: '도구 위주', mixBalanced: '균형', mixGuides: '가이드·뉴스 위주',
    algoOpen: '알고리즘 설정', algoTitle: '알고리즘 조정',
    algoLead: '피드가 어느 쪽으로 기울지 선택하세요. 이 기기에 저장되며 계정은 필요 없습니다.',
    algoMix: '피드 구성', algoMixHint: '균형을 고르세요. 페이지 전체가 아니라 순서가 바뀝니다.',
    algoToolsDesc: '도구와 앱을 우선합니다.', algoBalancedDesc: '모든 것을 고르게.', algoGuidesDesc: '가이드와 뉴스를 우선합니다.',
    algoTopics: '관심 주제', algoTopicsHint: '선택 사항. 고른 주제의 카드가 위로 올라갑니다.',
    algoShelves: '포함할 선반', algoShelvesHint: '선반마다 허브의 한 영역이 추가됩니다.',
    algoSave: '알고리즘 저장', algoReset: '선택 초기화', algoAll: '모든 설정',
    algoDirty: '저장하지 않은 변경', algoDiscard: '저장하지 않은 알고리즘 변경을 버릴까요?',
    algoSavedTitle: '피드가 조정되었습니다', algoSavedBody: '이 기기에 저장되었습니다. 아래 피드는 이미 새로 정렬되었습니다.',
    algoSeeFeed: '맞춤 피드 보기', algoKeepBrowsing: '계속 둘러보기',
    algoFullSetup: '전체 설정: 이름, 색상, 설정 코드', algoFullSetupShort: '전체 설정',
    algoTune: '알고리즘', algoAdjust: '조정', algoSetup: '설정',
    algoOneTopic: '주제 1개', algoNTopic: '주제 {n}개', algoOneShelf: '선반 1개', algoNShelf: '선반 {n}개',
    launch: '내 허브 열기', skip: '지금은 건너뛰기 (모두 보기)', foot: '계정도, 이메일도, 쿠키 배너도 없습니다.',
    close: '닫기', settings: '설정', saved: '저장됨', save: '변경 저장', reopen: '환영 화면 다시 열기', reset: '알고리즘 초기화',
    move: '설정 옮기기', moveHint: '설정 코드를 복사해 피드·핀·색을 다른 기기로 옮기세요. 계정은 필요 없습니다.',
    export: '코드 복사', restore: '복원', restoreRun: '이 설정 복원', restorePh: '코드를 붙여넣고 복원을 누르세요',
    defaultColour: '기본 시안으로 되돌리기',
    feedKicker: '내 허브', feedTitle: '나를 중심으로, <em>내 방식대로</em>',
    feedSub: '선반과 관심사를 고르면 이 페이지가 나만의 피드가 됩니다. 계산은 브라우저에서, 저장은 이 기기에서.',
    fForyou: '내 피드', fAll: '도구·가이드', fCommunity: '커뮤니티', fChat: '라이브 채팅',
    more: '이런 것 더', less: '이런 것 덜', loadMore: '더 보기',
    dock: '빠른 독', dockHint: '한 번의 클릭으로', recent: '하던 곳에서 계속', clear: '지우기',
    empty: '이 필터에는 아직 아무것도 없습니다.', loading: '피드를 만드는 중…',
    wildcard: '허브에서 새로운 발견',
    whyShelf: '{x}을(를) 골랐기 때문에', whyInterest: '{x}을(를) 좋아하기 때문에', whyPinned: '내 도구함에 고정됨', whyToolsMix: '도구 위주 구성에서', whyGuidesMix: '가이드 위주 구성에서', whyPopular: '인기 {x}',
    pin: '도구함에 저장', unpin: '도구함에서 제거',
    toastPin: '빠른 독에 고정했습니다', toastUnpin: '빠른 독에서 제거했습니다', toastFull: '독이 가득 — 가장 오래된 핀을 교체했습니다',
    toastDock: '독을 비웠습니다', toastRecent: '최근 기록을 지웠습니다', toastMore: '{x} 더 많이 — 피드 갱신', toastLess: '{x} 덜 보기 — 피드 갱신',
    greetHi: '{name}님 — ', greetShelf: '선반 {n}개', greetShelf1: '선반 1개', greetAnd: '와 관심사 {n}개', greetAnd1: '와 관심사 1개',
    mixToolsEnd: '로 도구 중심입니다.', mixGuidesEnd: '로 가이드·뉴스 중심입니다.', mixBalancedEnd: '로 구성했습니다.', greetTail: ' 언제든 조정하세요 — 모두 이 기기에만 저장됩니다.',
    commLabel: '커뮤니티', commPost: '글 남기기', commChat: '라이브 채팅 열기', commNote: '공개 · 계정 불필요.',
    cCompose: '공유하기', cTitle: '커뮤니티 쇼케이스', cSub: '작업물, 스크린샷, 질문을 올려 보세요. 기본은 익명이며 내 게시물은 언제든 삭제할 수 있습니다.',
    cLocal: '이 기기에서만: 지금은 게시물과 채팅이 공유되지 않습니다.',
    cLive: '공개 라운지: 게시물과 채팅은 모든 방문자와 공유되며 계정은 필요 없습니다.',
    cPending: '이 기기에 저장했습니다. 다시 온라인이 되면 게시됩니다.',
    cOffline: '공유 라운지에 연결하지 못했습니다. 연결 상태를 확인하고 다시 시도해 주세요.',
    cDup: '방금 같은 내용을 게시했습니다. 잠시 후 다시 시도해 주세요.',
    cPost: '게시', cBody: '무엇을 만들거나 찾았나요?', cTags: '주제', cLink: '링크(선택)', cLinkPh: 'https://github.com/…',
    cMedia: '이미지 또는 짧은 영상', cMediaHint: '이미지는 WebP(최대 5MB). 영상은 MP4/WebM, 30초·18MB까지. GPS 정보는 제거됩니다.',
    cHandle: '핸들', cAnon: '#익명',
    cBad: '링크는 일반 https 주소만 가능합니다. 다른 스킴이나 @ 앞의 로그인 정보는 사용할 수 없습니다.',
    cRate: '천천히 — 메시지는 3초에 하나입니다.', cRatePost: '이번 시간에 5번 게시했습니다. 잠시 후 다시 오세요.',
    cEmpty: '아직 게시물이 없습니다. 첫 번째가 되어 보세요.', cBadge: '커뮤니티 게시물',
    cChat: '허브 라운지', cChatSub: '라이브 채팅, 네 개의 방, 기본 익명.', cSend: '보내기', cChatPh: '친절하고 유용한 말을…',
    cReport: '신고', cBlock: '차단', cBlocked: '차단했습니다. 이 기기에서 상대 게시물과 메시지를 숨깁니다.', cReported: '신고했습니다. 회원님에게는 숨겨집니다.',
    cViews: '조회', cReply: '답글', cReplyPh: '답글을 작성하세요…', cReplySend: '답글 보내기',
    cReplySent: '답글을 남겼습니다.', cNoReplies: '아직 답글이 없습니다. 첫 번째가 되어 보세요.',
    cDelete: '삭제', cDeleteAsk: '모두에게서 삭제할까요? 되돌릴 수 없습니다.', cDeleted: '삭제했습니다.',
    cNotYours: '내가 올린 것만 삭제할 수 있습니다.', cRateReply: '답글은 한 시간에 12개까지입니다. 잠시 쉬어 가세요.',
    cNewMsg: '라운지 새 소식 {n}건', cOpen: '열기',
    cTooBig: '무료 한도에 비해 너무 큰 파일입니다.', cWrongType: '허용되지 않는 형식입니다.', cTooLong: '{n}자 이내로 써 주세요.', cVideoLong: '영상은 30초 이하여야 합니다.',
    cSignup: '핸들 예약(선택)', cSignupNote: '읽기·게시·채팅에는 계정이 필요 없습니다.', cReq: '도메인 요청'
  };

  /* --------------------------------------------------------------- Chinese */
  /* Simplified Chinese first; a missing key falls back to the English entry,
     never to a raw key. Traditional-script readers get the same page and can
     switch to English from the header at any time. */
  DICT.zh = {
    lang: '语言',
    privacy: '只保存在此浏览器中——无需登录、不追踪，随时可改。',
    kicker: '构建你的算法',
    title: '你的信息流，<em>你的算法。</em>',
    lead: '在这里花十秒，首页就会变成为你搭好的书架——你想要工具、指南、游戏和简报，以不会变成新闻墙的比例混合。一切保存在这台设备上，随时可以修改。',
    step1: '我们该怎么称呼你？',
    step1hint: '留空也可以，我们会叫你 Explorer。',
    nameph: '我们该怎么称呼你？',
    step2: '你想在枢纽里看到什么？',
    step2hint: '可以多选。每选一项，信息流里就多一整层内容。',
    step3: '你的兴趣',
    step3hint: '比上面的书架更细的信号——它们调整卡片顺序，而不是增加分类。',
    step4: '喜欢的颜色',
    step4hint: '用于按钮、标签和卡片高亮。文字对比度会自动调整。',
    step5: '信息流配比',
    mixTools: '更多工具与应用',
    mixBalanced: '均衡配比',
    mixGuides: '更多指南与新闻',
    algoOpen: '算法设置',
    algoTitle: '调整你的算法',
    algoLead: '选择信息流更偏向哪一边。保存在这台设备上，不需要账户。',
    algoMix: '信息流配比',
    algoMixHint: '选一个平衡点。它改变排序，不会改变整个页面。',
    algoToolsDesc: '优先显示工具与应用。',
    algoBalancedDesc: '各类内容均衡出现。',
    algoGuidesDesc: '优先显示指南与新闻。',
    algoTopics: '你关注的话题',
    algoTopicsHint: '可选。每个话题会提升相关卡片。',
    algoShelves: '包含的书架',
    algoShelvesHint: '每个书架会加入枢纽中的一个板块。',
    algoSave: '保存算法',
    algoDirty: '未保存的更改',
    algoDiscard: '放弃未保存的算法更改？',
    algoSavedTitle: '信息流已调整',
    algoSavedBody: '你的混合已保存在此设备上，下方信息流已重新排序。',
    algoSeeFeed: '查看你的个性化信息流',
    algoKeepBrowsing: '继续浏览',
    algoFullSetup: '完整设置：名称、颜色和设置代码',
    algoFullSetupShort: '完整设置',
    algoReset: '重置选择',
    algoAll: '全部设置',
    algoTune: '算法',
    algoAdjust: '调整',
    algoSetup: '设置',
    algoOneTopic: '1 个话题',
    algoNTopic: '{n} 个话题',
    algoOneShelf: '1 个书架',
    algoNShelf: '{n} 个书架',
    launch: '启动我的个性化枢纽',
    skip: '先跳过（浏览全部内容）',
    foot: '没有账户、没有邮箱、没有 Cookie 弹窗。',
    close: '关闭',
    settings: '设置',
    saved: '已保存',
    save: '保存修改',
    reopen: '重新打开欢迎页',
    reset: '重置算法',
    move: '迁移你的设置',
    moveHint: '复制一段设置代码，把信息流、置顶和颜色带到另一台设备——不需要账户。',
    export: '复制设置代码',
    restore: '恢复设置',
    restoreRun: '恢复这套设置',
    restorePh: '把设置代码粘贴到这里，然后点恢复',
    defaultColour: '恢复默认青色',
    feedKicker: '你的枢纽',
    feedTitle: '为你而建，<em>按你的方式来</em>',
    feedSub: '选几个书架和兴趣，这一页就会变成你自己的发现流。所有排序都在浏览器里完成并存在这台设备上——没有账户，没有追踪。',
    fForyou: '为你推荐',
    fAll: '枢纽工具与指南',
    fCommunity: '社区作品',
    fChat: '实时聊天',
    more: '多来点这类',
    less: '少显示这类',
    loadMore: '加载更多',
    dock: '你的快捷栏',
    dockHint: '置顶后一键打开',
    recent: '接着上次继续',
    clear: '清除',
    empty: '这个筛选里还没有内容。',
    loading: '正在构建你的信息流…',
    wildcard: '在枢纽里发现点新东西',
    whyShelf: '因为你选择了 {x}',
    whyInterest: '因为你喜欢 {x}',
    whyPinned: '已置顶在你的工具箱',
    whyToolsMix: '来自“工具优先”配比',
    whyGuidesMix: '来自“指南与新闻”配比',
    whyPopular: '热门 {x}',
    pin: '保存到工具箱',
    unpin: '从工具箱移除',
    toastPin: '已置顶到快捷栏',
    toastUnpin: '已从快捷栏移除',
    toastFull: '工具箱已满——替换了最早置顶的一个',
    toastDock: '快捷栏已清空',
    toastRecent: '最近浏览已清空',
    toastMore: '多显示 {x}——信息流已更新',
    toastLess: '少显示 {x}——信息流已更新',
    greetHi: '你好，{name} — ',
    greetShelf: '你的配比来自 {n} 个书架',
    greetShelf1: '你的配比来自 1 个书架',
    greetAnd: '和 {n} 个兴趣',
    greetAnd1: '和 1 个兴趣',
    mixToolsEnd: '，更偏重工具与应用。',
    mixGuidesEnd: '，更偏重指南与新闻。',
    mixBalancedEnd: '。',
    greetTail: ' 随时可以调整——一切都留在这台设备上。',
    commLabel: '社区', commPost: '发个帖子', commChat: '打开实时聊天', commNote: '公开 · 无需账户。',
    cCompose: '分享点什么',
    cTitle: '社区作品',
    cSub: '发布作品、截图或问题。默认匿名，你随时可以删除自己的帖子。',
    cLocal: '仅限本机：帖子和聊天目前不会对外共享。',
    cLive: '公开休息室：帖子和聊天对所有访客可见，不需要账户。',
    cPending: '已保存在本机——恢复联网后会立即发布。',
    cOffline: '无法连接共享休息室。请检查网络后重试。',
    cDup: '你刚发过同样的内容——稍等一分钟。',
    cPost: '发布',
    cBody: '你做了什么或发现了什么？',
    cTags: '话题',
    cLink: '链接（可选）',
    cLinkPh: 'https://github.com/…',
    cMedia: '图片或短视频',
    cMediaHint: '图片会转成 WebP（最大 5 MB）。视频支持 MP4/WebM，最长 30 秒、18 MB。会移除 GPS 信息。',
    cHandle: '你的昵称',
    cAnon: '#匿名',
    cBad: '链接必须是普通的 https 地址——不能是其他协议，@ 前面也不能带登录信息。',
    cRate: '慢一点——每 3 秒只能发一条。',
    cRatePost: '这一小时你已经发了 5 条。休息一会儿再来。',
    cEmpty: '还没有社区帖子。来发第一条。',
    cBadge: '社区帖子',
    cChat: '枢纽休息室',
    cChatSub: '实时聊天，四个房间，默认匿名。',
    cSend: '发送',
    cChatPh: '说点友善又有用的话…',
    cReport: '举报',
    cBlock: '屏蔽',
    cBlocked: '已屏蔽。这个人在本设备上的帖子和消息会被隐藏。',
    cReported: '已举报。谢谢——对你已隐藏。',
    cViews: '次浏览',
    cReply: '回复',
    cReplyPh: '写一条回复…',
    cReplySend: '发送回复',
    cReplySent: '回复已发布。',
    cNoReplies: '还没有回复——来写第一条。',
    cDelete: '删除',
    cDeleteAsk: '要对所有人删除这条吗？无法撤销。',
    cDeleted: '已删除。',
    cNotYours: '只能删除自己发布的内容。',
    cRateReply: '每小时最多 12 条回复。休息一会儿再来。',
    cNewMsg: '休息室有 {n} 条新消息',
    cOpen: '打开',
    cTooBig: '这个文件对免费额度来说太大了。',
    cWrongType: '这里不允许这种文件类型。',
    cTooLong: '请控制在 {n} 个字符以内。',
    cVideoLong: '视频必须不超过 30 秒。',
    cSignup: '预留昵称（可选）',
    cSignupNote: '阅读、发帖和聊天永远不需要账户。',
    cReq: '申请域名'
  };

  /* Micro-keys and the data labels used by the registry-driven UI. Merged
     into DICT below so t('save') and label('boxes','japan') both work. */
  var EXTRA = {
    en: {
      custom: 'Custom', explorer: 'Explorer', yourHub: '· your hub', copied: 'Copied ✓', copyHint: 'Copy your setup code:',
      badCode: 'That setup code could not be read. Check you copied all of it.',
      resetConfirm: 'Reset your saved name, choices, colour and pins? This only affects this browser.',
      boxes: {
        utility: { l: 'Everyday tools', b: 'Invoice, convert, compress, PDFs' },
        creative: { l: 'Creative Studio', b: 'Layers, MIDI, drums, animation' },
        dev: { l: 'Dev tools', b: 'Colour, JSON, regex' },
        guides: { l: 'Plain-language guides', b: 'How things actually work' },
        japan: { l: 'Japan Desk', b: 'Yen budget, rirekisho, trips' },
        games: { l: 'Games & VR', b: 'Arcade, pixel kit, WebXR' },
        news: { l: 'Tech news & markets', b: 'Briefings and live prices' },
        community: { l: 'Community & chat', b: 'Showcase, questions, lounge' }
      },
      interests: { music: 'Music & audio', design: 'Design & photos', code: 'Code & dev', ai: 'AI', privacy: 'Privacy', japan: 'Japan & travel', money: 'Money & budgets', games: 'Games', productivity: 'Productivity', writing: 'Writing' },
      cats: { utility: 'Tools', creative: 'Creative studio', dev: 'Dev tools', japan: 'Japan Desk', markets: 'Markets', guide: 'Guide', games: 'Games', xr: 'VR', news: 'Briefing', community: 'Community' },
      actions: { open: 'Open tool', launch: 'Launch', read: 'Read', play: 'Play', vr: 'Enter gallery', desk: 'Open Japan Desk', briefing: 'Read briefing', markets: 'Live prices', share: 'View post' }
    },
    ja: {
      custom: 'カスタム', explorer: 'Explorer', yourHub: '・あなたのハブ', copied: 'コピーしました ✓', copyHint: '設定コードをコピー:',
      badCode: 'この設定コードは読み取れません。全体をコピーしたか確認してください。',
      resetConfirm: '保存した名前・選択・色・ピンを初期化しますか？ このブラウザだけに影響します。',
      boxes: {
        utility: { l: '毎日のツール', b: '請求書・変換・圧縮・PDF' }, creative: { l: 'クリエイティブ', b: 'レイヤー・MIDI・ドラム・アニメ' },
        dev: { l: '開発ツール', b: 'カラー・JSON・正規表現' }, guides: { l: 'やさしい解説', b: '仕組みを平易に' },
        japan: { l: 'ジャパンデスク', b: '円予算・履歴書・旅行' }, games: { l: 'ゲームとVR', b: 'アーケード・ドット絵・WebXR' },
        news: { l: '技術ニュースと市況', b: '解説とリアルタイム価格' }, community: { l: 'コミュニティ', b: '作品・質問・ラウンジ' }
      },
      interests: { music: '音楽・音声', design: 'デザイン・写真', code: 'コード', ai: 'AI', privacy: 'プライバシー', japan: '日本・旅行', money: 'お金・家計', games: 'ゲーム', productivity: '生産性', writing: '文章' },
      cats: { utility: 'ツール', creative: 'クリエイティブ', dev: '開発', japan: 'ジャパン', markets: '市況', guide: '解説', games: 'ゲーム', xr: 'VR', news: 'ブリーフィング', community: 'コミュニティ' },
      actions: { open: 'ツールを開く', launch: '開く', read: '読む', play: '遊ぶ', vr: 'ギャラリーへ', desk: 'ジャパンデスク', briefing: '解説を読む', markets: '価格を見る', share: '投稿を見る' }
    },
    de: {
      custom: 'Eigene', explorer: 'Explorer', yourHub: '· dein Hub', copied: 'Kopiert ✓', copyHint: 'Setup-Code kopieren:',
      badCode: 'Der Code ist unlesbar. Prüfe, ob du alles kopiert hast.',
      resetConfirm: 'Name, Auswahl, Farbe und Pins zurücksetzen? Betrifft nur diesen Browser.',
      boxes: {
        utility: { l: 'Alltagstools', b: 'Rechnung, umwandeln, PDF' }, creative: { l: 'Kreativstudio', b: 'Ebenen, MIDI, Drums, Animation' },
        dev: { l: 'Dev-Tools', b: 'Farbe, JSON, Regex' }, guides: { l: 'Klare Guides', b: 'Wie Dinge wirklich laufen' },
        japan: { l: 'Japan Desk', b: 'Yen-Budget, Lebenslauf, Reisen' }, games: { l: 'Spiele & VR', b: 'Arcade, Pixel, WebXR' },
        news: { l: 'Tech & Märkte', b: 'Analysen und Live-Kurse' }, community: { l: 'Community & Chat', b: 'Projekte, Fragen, Lounge' }
      },
      interests: { music: 'Musik & Audio', design: 'Design & Fotos', code: 'Code', ai: 'KI', privacy: 'Privatsphäre', japan: 'Japan & Reisen', money: 'Geld & Budget', games: 'Spiele', productivity: 'Produktivität', writing: 'Schreiben' },
      cats: { utility: 'Tools', creative: 'Kreativ', dev: 'Dev', japan: 'Japan', markets: 'Märkte', guide: 'Guide', games: 'Spiele', xr: 'VR', news: 'Analyse', community: 'Community' },
      actions: { open: 'Tool öffnen', launch: 'Starten', read: 'Lesen', play: 'Spielen', vr: 'Galerie öffnen', desk: 'Japan Desk öffnen', briefing: 'Analyse lesen', markets: 'Live-Kurse', share: 'Beitrag ansehen' }
    },
    ko: {
      custom: '사용자 지정', explorer: 'Explorer', yourHub: '· 내 허브', copied: '복사됨 ✓', copyHint: '설정 코드 복사:',
      badCode: '코드를 읽을 수 없습니다. 전체를 복사했는지 확인해 주세요.',
      resetConfirm: '저장된 이름·선택·색·핀을 초기화할까요? 이 브라우저에만 적용됩니다.',
      boxes: {
        utility: { l: '생활 도구', b: '청구서·변환·압축·PDF' }, creative: { l: '크리에이티브', b: '레이어·MIDI·드럼·애니' },
        dev: { l: '개발 도구', b: '색상·JSON·정규식' }, guides: { l: '쉬운 가이드', b: '원리를 알기 쉽게' },
        japan: { l: '재팬 데스크', b: '엔 예산·이력서·여행' }, games: { l: '게임 & VR', b: '아케이드·픽셀·WebXR' },
        news: { l: '기술 뉴스·시장', b: '브리핑과 실시간 가격' }, community: { l: '커뮤니티 & 채팅', b: '작품·질문·라운지' }
      },
      interests: { music: '음악·오디오', design: '디자인·사진', code: '코드', ai: 'AI', privacy: '프라이버시', japan: '일본·여행', money: '돈·예산', games: '게임', productivity: '생산성', writing: '글쓰기' },
      cats: { utility: '도구', creative: '크리에이티브', dev: '개발', japan: '재팬', markets: '시장', guide: '가이드', games: '게임', xr: 'VR', news: '브리핑', community: '커뮤니티' },
      actions: { open: '도구 열기', launch: '열기', read: '읽기', play: '플레이', vr: '갤러리 입장', desk: '재팬 데스크 열기', briefing: '브리핑 읽기', markets: '실시간 가격', share: '게시물 보기' }
    },
  };

  EXTRA.zh = {
    custom: '自定义', explorer: 'Explorer', yourHub: '· 你的枢纽', copied: '已复制 ✓', copyHint: '复制你的设置代码:',
    badCode: '无法读取这段设置代码。请检查是否完整复制。',
    resetConfirm: '要重置已保存的名字、选择、颜色和置顶吗？只影响这个浏览器。',
    boxes: {
      utility: { l: '日常工具', b: '发票、换算、压缩、PDF' },
      creative: { l: '创意工作室', b: '图层、MIDI、鼓机、动画' },
      dev: { l: '开发工具', b: '颜色、JSON、正则' },
      guides: { l: '通俗指南', b: '事情到底怎么运作' },
      japan: { l: '日本编辑台', b: '日元预算、履历书、旅行' },
      games: { l: '游戏与 VR', b: '街机、像素、WebXR' },
      news: { l: '科技新闻与行情', b: '简报和实时价格' },
      community: { l: '社区与聊天', b: '作品、问题、休息室' }
    },
    interests: { music: '音乐与音频', design: '设计与照片', code: '代码与开发', ai: 'AI', privacy: '隐私', japan: '日本与旅行', money: '金钱与预算', games: '游戏', productivity: '效率', writing: '写作' },
    cats: { utility: '工具', creative: '创意工作室', dev: '开发工具', japan: '日本编辑台', markets: '行情', guide: '指南', games: '游戏', xr: 'VR', news: '简报', community: '社区' },
    actions: { open: '打开工具', launch: '打开', read: '阅读', play: '开始游戏', vr: '进入展厅', desk: '打开日本编辑台', briefing: '读简报', markets: '实时价格', share: '查看帖子' }
  };

  /* Search and interest-board chrome: assigned after every dictionary exists. */
  DICT.zh.searchPh = '搜索枢纽——指南、工具、页面';
  DICT.zh.searchPhShort = '搜索枢纽';
  DICT.zh.search = '搜索';
  DICT.zh.searchAria = '搜索 Digital Infohub';
  DICT.zh.askDigiFoot = '和 Digi 对话提问';
  DICT.zh.interestNote = '只在这台设备上统计，绝不外传。<a href="/terminal#interest">打开兴趣面板</a>查看所有页面。';

  DICT.ja.searchPh = 'ハブを検索 — ガイド・ツール・ページ';
  DICT.ja.searchPhShort = 'ハブを検索';
  DICT.ja.search = '検索';
  DICT.ja.searchAria = 'Digital Infohub を検索';
  DICT.ja.askDigiFoot = 'Digi と会話して聞く';
  DICT.ja.interestNote = 'この端末だけで数え、どこにも送信しません。すべてのページは<a href="/terminal#interest">関心ボード</a>で。';

  DICT.de.searchPh = 'Hub durchsuchen — Guides, Tools, Seiten';
  DICT.de.searchPhShort = 'Hub durchsuchen';
  DICT.de.search = 'Suchen';
  DICT.de.searchAria = 'Digital Infohub durchsuchen';
  DICT.de.askDigiFoot = 'Digi im Gespräch fragen';
  DICT.de.interestNote = 'Nur auf diesem Gerät gezählt, nie gesendet. Alle Seiten im <a href="/terminal#interest">Interesse-Board</a>.';

  DICT.ko.searchPh = '허브 검색 — 가이드, 도구, 페이지';
  DICT.ko.searchPhShort = '허브 검색';
  DICT.ko.search = '검색';
  DICT.ko.searchAria = 'Digital Infohub 검색';
  DICT.ko.askDigiFoot = 'Digi와 대화로 묻기';
  DICT.ko.interestNote = '이 기기에서만 세고 어디에도 보내지 않습니다. 모든 페이지는 <a href="/terminal#interest">관심 보드</a>에서.';

  Object.keys(EXTRA).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(EXTRA[code]).forEach(function (k) {
      if (DICT[code][k] == null) DICT[code][k] = EXTRA[code][k];
    });
  });

  /* Only the page that really translates sets window.DIH_LANG_SCOPE = 'full'.
     Everywhere else this file keeps the English chrome: a half-translated page
     (German nav over an English article) is worse than an honest English one. */
  var PAGE_FULL = window.DIH_LANG_SCOPE === 'full';
  var listeners = [];
  var current = detect();

  function detect() {
    if (!PAGE_FULL) return 'en';
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q && NAMES[q]) return q;
    } catch (e) {}
    try {
      var saved = localStorage.getItem(KEY);
      if (saved && NAMES[saved]) return saved;
      /* One-time migration from the two older keys. */
      var legacy = localStorage.getItem('hub_lang') || localStorage.getItem('dih_home_lang');
      if (legacy && NAMES[legacy]) {
        localStorage.setItem(KEY, legacy);
        return legacy;
      }
    } catch (e) {}
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('zh') === 0) return 'zh';
    if (nav.indexOf('de') === 0) return 'de';
    if (nav.indexOf('ko') === 0) return 'ko';
    return 'en';
  }

  /* A missing key used to be printed as the key itself ("feedCommunity" on the
     page), which is worse than leaving the authored English in place. */
  function lookup(key) {
    var table = DICT[current] || {};
    var value = table[key];
    if (value == null) value = EN[key];
    return value == null ? null : value;
  }

  function t(key, vars) {
    var value = lookup(key);
    if (value == null) return key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        value = value.split('{' + k + '}').join(vars[k]);
      });
    }
    return value;
  }

  /* --------------------------------------------------------------- markup */
  function apply(root) {
    root = root || document;
    root.querySelectorAll('[data-hub-i18n]').forEach(function (el) {
      var v = lookup(el.getAttribute('data-hub-i18n'));
      if (v == null) return;
      if (el.getAttribute('data-hub-i18n-html') != null) el.innerHTML = v;
      else el.textContent = v;
    });
    root.querySelectorAll('[data-hub-i18n-ph]').forEach(function (el) {
      var v = lookup(el.getAttribute('data-hub-i18n-ph'));
      if (v != null) el.setAttribute('placeholder', v);
    });
    root.querySelectorAll('[data-hub-i18n-aria]').forEach(function (el) {
      var v = lookup(el.getAttribute('data-hub-i18n-aria'));
      if (v != null) el.setAttribute('aria-label', v);
    });
    translateNav();
    if (PAGE_FULL) document.documentElement.setAttribute('lang', current);
  }

  var NAV = {
    en: { '/': 'Home', '/blog': 'Blog', '/techtopics': 'Tech Topics', '/software': 'Software', '/games': 'Games', '/vr': 'VR', '/coincompass': 'Markets', '/app': 'More' },
    ja: { '/': 'ホーム', '/blog': 'ブログ', '/techtopics': '技術ガイド', '/software': 'ソフトウェア', '/games': 'ゲーム', '/vr': 'VR', '/coincompass': 'マーケット', '/app': 'その他' },
    de: { '/': 'Start', '/blog': 'Blog', '/techtopics': 'Guides', '/software': 'Software', '/games': 'Spiele', '/vr': 'VR', '/coincompass': 'Märkte', '/app': 'Mehr' },
    ko: { '/': '홈', '/blog': '블로그', '/techtopics': '가이드', '/software': '소프트웨어', '/games': '게임', '/vr': 'VR', '/coincompass': '마켓', '/app': '더보기' },
    zh: { '/': '首页', '/blog': '博客', '/techtopics': '技术指南', '/software': '软件', '/games': '游戏', '/vr': 'VR', '/coincompass': '行情', '/app': '更多' }
  };

  function translateNav() {
    var map = NAV[current] || NAV.en;
    var scope = '.dih-nav a, .dih-drawer-grid a';
    document.querySelectorAll(scope).forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || !map[href]) return;
      /* Skip rich menu anchors: replacing textContent would delete the
         description and icon markup inside them. */
      if (a.querySelector('div, ul, li, p, small, img, svg')) return;
      var current = a.textContent.trim();
      if (!current || current.length > 24) return;
      if (!a.hasAttribute('data-hub-nav-en')) a.setAttribute('data-hub-nav-en', current);
      a.textContent = map[href];
    });
  }

  function switcherHTML() {
    return '<div class="hub-lang-switch" role="group" aria-label="' + t('lang') + '" data-dih-lang-switch>' +
      ORDER.map(function (code) {
        return '<button type="button" data-dih-lang="' + code + '" lang="' + code + '" aria-pressed="' + (code === current ? 'true' : 'false') + '">' + NAMES[code] + '</button>';
      }).join('') + '</div>';
  }

  /* Registry ids that differ from the dictionary's short keys. */
  var ALIAS = { 'ai-tools': 'ai', gaming: 'games', coding: 'code', guide: 'guides' };

  function label(kind, id, fallback) {
    if (ALIAS[id]) id = ALIAS[id];
    var table = DICT[current] && DICT[current][kind];
    if (table && table[id] != null) {
      var v = table[id];
      return typeof v === 'string' ? v : v.l || fallback;
    }
    var en = DICT.en[kind];
    if (en && en[id] != null) {
      var e = en[id];
      return typeof e === 'string' ? e : e.l || fallback;
    }
    return fallback;
  }
  function blurb(kind, id, fallback) {
    var table = DICT[current] && DICT[current][kind];
    if (table && table[id] && table[id].b) return table[id].b;
    var en = DICT.en[kind];
    if (en && en[id] && en[id].b) return en[id].b;
    return fallback;
  }

  function mark(root) {
    (root || document).querySelectorAll('[data-dih-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-dih-lang') === current ? 'true' : 'false');
    });
  }

  function bindSwitchers(root) {
    (root || document).querySelectorAll('[data-dih-lang-switch]').forEach(function (box) {
      if (box.getAttribute('data-bound') === '1') return;
      box.setAttribute('data-bound', '1');
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dih-lang]');
        if (b) setLang(b.getAttribute('data-dih-lang'));
      });
    });
  }

  function paintLang(code) {
    current = code;
    apply(document);
    bindSwitchers(document);
    mark(document);
    listeners.forEach(function (fn) { try { fn(code); } catch (e) {} });
    document.dispatchEvent(new CustomEvent('dih:lang', { detail: { lang: code } }));
  }

  function setLang(code) {
    if (!PAGE_FULL) return;
    if (!NAMES[code]) code = 'en';
    /* The header switcher owns the choice, the <html lang>, the head tags and
       the canonical. It fires `dih:langchange`, which paints everything else —
       so delegate before touching storage or `current`, or the comparison
       would always look equal and the shared switch would never run. */
    if (window.DIH_LANG && window.DIH_LANG.set) {
      if (window.DIH_LANG.lang() === code) {
        /* The shared value can already match while this page still shows an
           older language (storage cleared or changed elsewhere). Repaint once
           instead of returning without updating the page. */
        if (current !== code) paintLang(code);
        return;
      }
      window.DIH_LANG.set(code);
      return;
    }
    try { localStorage.setItem(KEY, code); } catch (e) {}
    paintLang(code);
  }

  /* Follow the shared switcher, whichever page it was used on. */
  document.addEventListener('dih:langchange', function (e) {
    if (!PAGE_FULL) return;
    var code = e && e.detail && e.detail.lang;
    if (!code) return;
    code = NAMES[code] ? code : 'en';
    if (code === current) return;
    paintLang(code);
  });

  window.DIH_HUB_LANG = {
    KEY: KEY,
    names: NAMES,
    order: ORDER,
    t: t,
    lang: function () { return current; },
    setLang: setLang,
    apply: apply,
    switcherHTML: switcherHTML,
    label: label,
    blurb: blurb,
    bindSwitchers: bindSwitchers,
    mark: mark,
    on: function (fn) { if (typeof fn === 'function') listeners.push(fn); }
  };

  function boot() {
    if (!PAGE_FULL) return;
    apply(document);
    bindSwitchers(document);
    mark(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
