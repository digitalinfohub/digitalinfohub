/* Digital Infohub — interface languages for the hub (onboarding, settings,
   feed, navigation). Content titles and article text stay in their own
   language; this translates the chrome around them.

   Storage: localStorage['hub_lang']; first visit follows navigator.language.
   Usage:  DIH_HUB_LANG.t('save');  DIH_HUB_LANG.setLang('ja');
           DIH_HUB_LANG.apply(root); DIH_HUB_LANG.on(fn);
   Elements can be marked up with data-hub-i18n="key" (textContent),
   data-hub-i18n-html (innerHTML), -ph (placeholder), -aria (aria-label). */
(function () {
  'use strict';

  var KEY = 'hub_lang';
  var NAMES = { en: 'English', ja: '日本語', es: 'Español', fr: 'Français', de: 'Deutsch', pt: 'Português', ko: '한국어', zh: '中文' };
  var ORDER = ['en', 'ja', 'es', 'fr', 'de', 'pt', 'ko', 'zh'];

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
    feedTitle: 'Built around you, <em>not a feed that farms you</em>',
    feedSub: 'Pick a few shelves and interests and this page becomes your own discovery feed. Everything is scored in your browser and saved on this device — no account, no tracking.',
    build: 'Build my algorithm',
    tune: 'Tune feed',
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
    cReq: 'Request a domain'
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
    launch: '自分用ハブを開く', skip: '今はスキップ（全部見る）', foot: 'アカウントもメールもクッキー通知もなし。',
    close: '閉じる', settings: '設定', saved: '保存しました', save: '変更を保存', reopen: 'ウェルカムを開く', reset: 'アルゴリズムを初期化',
    move: '設定の引っ越し', moveHint: 'セットアップコードをコピーすれば、フィード・ピン・色を別の端末へ。アカウント不要です。',
    export: 'コードをコピー', restore: '復元する', restoreRun: 'この設定を復元', restorePh: 'コードを貼り付けて「復元」を押してください',
    defaultColour: '既定のシアンに戻す',
    feedKicker: 'あなたのハブ', feedTitle: 'あなたを中心に、<em>あなたを食い物にしないフィード</em>',
    feedSub: '棚と興味をいくつか選ぶと、このページがあなたの探索フィードになります。採点はブラウザ内で行われ、この端末に保存されます。',
    build: 'アルゴリズムを作る', tune: 'フィードを調整',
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
  DICT.es = {
    lang: 'Idioma', privacy: 'Guardado solo en este navegador: sin cuenta, sin rastreo, cámbialo cuando quieras.',
    kicker: 'Crea tu algoritmo', title: 'Tu feed, <em>tu algoritmo.</em>',
    lead: 'Diez segundos y la portada se convierte en un estante hecho para ti: las herramientas, guías, juegos e informes que sí quieres, en una mezcla que nunca acaba en un muro de noticias. Todo se guarda en este dispositivo.',
    step1: '¿Cómo te llamamos?', step1hint: 'Si lo dejas vacío, te llamaremos Explorer.', nameph: '¿Cómo te llamamos?',
    step2: '¿Qué quieres en tu hub?', step2hint: 'Elige los que quieras. Cada uno añade un estante a tu feed.',
    step3: 'Tus intereses', step3hint: 'Señales más suaves que los estantes: reordenan tarjetas, no añaden categorías.',
    step4: 'Color favorito', step4hint: 'Se usa en botones, píldoras y tarjetas. El contraste del texto se ajusta solo.',
    step5: 'Mezcla del feed', mixTools: 'Más herramientas', mixBalanced: 'Mezcla equilibrada', mixGuides: 'Más guías y noticias',
    launch: 'Abrir mi hub personalizado', skip: 'Saltar por ahora (ver todo)', foot: 'Sin cuenta, sin correo, sin banner de cookies.',
    close: 'Cerrar', settings: 'Ajustes', saved: 'Guardado', save: 'Guardar cambios', reopen: 'Reabrir bienvenida', reset: 'Reiniciar algoritmo',
    move: 'Mueve tu configuración', moveHint: 'Copia un código para llevar tu feed, chinchetas y color a otro dispositivo, sin cuenta.',
    export: 'Copiar código', restore: 'Restaurar', restoreRun: 'Restaurar esta configuración', restorePh: 'Pega un código y pulsa Restaurar',
    defaultColour: 'Volver al cian por defecto',
    feedKicker: 'Tu hub', feedTitle: 'Hecho para ti, <em>no un feed que te explota</em>',
    feedSub: 'Elige estantes e intereses y esta página se vuelve tu feed. Todo se puntúa en tu navegador y se guarda en este dispositivo.',
    build: 'Crear mi algoritmo', tune: 'Ajustar feed',
    fForyou: 'Para ti', fAll: 'Herramientas y guías', fCommunity: 'Comunidad', fChat: 'Chat en vivo',
    more: 'Más como esto', less: 'Menos como esto', loadMore: 'Cargar más',
    dock: 'Tu muelle rápido', dockHint: 'fijado para un clic', recent: 'Sigue donde lo dejaste', clear: 'borrar',
    empty: 'Todavía no hay nada con este filtro.', loading: 'Creando tu feed…',
    wildcard: 'Descubre algo nuevo en el hub',
    whyShelf: 'Porque elegiste {x}', whyInterest: 'Porque te gusta {x}', whyPinned: 'Fijado en tu caja de herramientas', whyToolsMix: 'De tu mezcla con más herramientas', whyGuidesMix: 'De tu mezcla con más guías', whyPopular: 'Popular en {x}',
    pin: 'Guardar en tu caja', unpin: 'Quitar de tu caja',
    toastPin: 'Fijado en tu muelle', toastUnpin: 'Quitado del muelle', toastFull: 'Muelle lleno: cambié la chincheta más antigua',
    toastDock: 'Muelle vaciado', toastRecent: 'Historial borrado', toastMore: 'Más {x} — feed actualizado', toastLess: 'Menos {x} — feed actualizado',
    greetHi: 'Hola {name} — ', greetShelf: 'tu mezcla usa {n} estantes', greetShelf1: 'tu mezcla usa 1 estante', greetAnd: ' y {n} intereses', greetAnd1: ' y 1 interés',
    mixToolsEnd: ', con más herramientas.', mixGuidesEnd: ', con más guías y noticias.', mixBalancedEnd: '.', greetTail: ' Ajústalo cuando quieras: todo queda en este dispositivo.',
    cCompose: 'Compartir algo', cTitle: 'Vitrina de la comunidad', cSub: 'Publica un proyecto, una captura o una pregunta. Anónimo por defecto, y puedes borrar tus publicaciones cuando quieras.',
    cLocal: 'Solo este dispositivo: ahora mismo las publicaciones y el chat no se comparten.',
    cLive: 'Sala pública: las publicaciones y el chat se comparten con todos los visitantes, sin cuenta.',
    cPending: 'Guardado en este dispositivo: se publicará en cuanto vuelvas a estar en línea.',
    cOffline: 'No se pudo conectar con la sala compartida. Revisa tu conexión e inténtalo de nuevo.',
    cDup: 'Acabas de publicar eso. Espera un minuto.',
    cPost: 'Publicar', cBody: '¿Qué hiciste o encontraste?', cTags: 'Temas', cLink: 'Enlace (opcional)', cLinkPh: 'https://github.com/…',
    cMedia: 'Imagen o vídeo corto', cMediaHint: 'Las imágenes pasan a WebP (máx. 5 MB). Vídeo MP4/WebM, 30 s y 18 MB. Se quitan los datos GPS.',
    cHandle: 'Tu alias', cAnon: '#anon',
    cBad: 'Los enlaces deben ser una dirección https normal: sin otros esquemas ni inicio de sesión antes de la @.',
    cRate: 'Con calma: un mensaje cada 3 segundos.', cRatePost: 'Has publicado 5 veces esta hora. Vuelve más tarde.',
    cEmpty: 'Aún no hay publicaciones. Sé el primero.', cBadge: 'Publicación de la comunidad',
    cChat: 'Hub Lounge', cChatSub: 'Chat en vivo, cuatro salas, anónimo por defecto.', cSend: 'Enviar', cChatPh: 'Di algo útil y amable…',
    cReport: 'Reportar', cBlock: 'Bloquear', cBlocked: 'Bloqueado. Sus publicaciones y mensajes quedan ocultos aquí.', cReported: 'Reportado. Gracias, queda oculto para ti.',
    cViews: 'vistas', cReply: 'Responder', cReplyPh: 'Escribe una respuesta…', cReplySend: 'Enviar respuesta',
    cReplySent: 'Respuesta publicada.', cNoReplies: 'Aún no hay respuestas. Sé el primero.',
    cDelete: 'Borrar', cDeleteAsk: '¿Borrar esto para todos? No se puede deshacer.', cDeleted: 'Borrado.',
    cNotYours: 'Solo puedes borrar lo que publicaste tú.', cRateReply: 'Doce respuestas por hora. Tómate un descanso.',
    cNewMsg: '{n} nuevos en la sala', cOpen: 'Abrir',
    cTooBig: 'Ese archivo es demasiado grande para el plan gratuito.', cWrongType: 'Ese formato no está permitido.', cTooLong: 'Máximo {n} caracteres.', cVideoLong: 'Los vídeos deben durar 30 segundos o menos.',
    cSignup: 'Reservar un alias (opcional)', cSignupNote: 'Leer, publicar y chatear nunca requieren cuenta.', cReq: 'Pedir un dominio'
  };

  /* ------------------------------------------------------------------ French */
  DICT.fr = {
    lang: 'Langue', privacy: 'Enregistré dans ce navigateur uniquement — sans compte, sans suivi, modifiable à tout moment.',
    kicker: 'Composez votre algorithme', title: 'Votre fil, <em>votre algorithme.</em>',
    lead: 'Dix secondes et l’accueil devient une étagère faite pour vous : les outils, guides, jeux et analyses que vous voulez, dans un mélange qui ne finit jamais en mur d’actualités. Tout reste sur cet appareil.',
    step1: 'Comment vous appeler ?', step1hint: 'Laissez vide et nous dirons Explorer.', nameph: 'Comment vous appeler ?',
    step2: 'Que voulez-vous dans votre hub ?', step2hint: 'Choisissez-en autant que vous voulez. Chaque choix ajoute une étagère.',
    step3: 'Vos centres d’intérêt', step3hint: 'Des signaux plus fins que les étagères : ils réordonnent les cartes.',
    step4: 'Couleur préférée', step4hint: 'Utilisée pour les boutons, pastilles et cartes. Le contraste du texte s’ajuste seul.',
    step5: 'Dosage du fil', mixTools: 'Plus d’outils', mixBalanced: 'Équilibré', mixGuides: 'Plus de guides et d’actus',
    launch: 'Ouvrir mon hub personnalisé', skip: 'Passer pour l’instant (tout voir)', foot: 'Sans compte, sans e-mail, sans bandeau cookies.',
    close: 'Fermer', settings: 'Réglages', saved: 'Enregistré', save: 'Enregistrer', reopen: 'Rouvrir l’accueil', reset: 'Réinitialiser l’algorithme',
    move: 'Déplacer vos réglages', moveHint: 'Copiez un code pour emporter fil, épingles et couleur sur un autre appareil, sans compte.',
    export: 'Copier le code', restore: 'Restaurer', restoreRun: 'Restaurer ces réglages', restorePh: 'Collez un code puis appuyez sur Restaurer',
    defaultColour: 'Revenir au cyan par défaut',
    feedKicker: 'Votre hub', feedTitle: 'Fait pour vous, <em>pas un fil qui vous exploite</em>',
    feedSub: 'Choisissez quelques étagères et intérêts : cette page devient votre fil. Tout est calculé dans le navigateur et stocké ici.',
    build: 'Créer mon algorithme', tune: 'Ajuster le fil',
    fForyou: 'Pour vous', fAll: 'Outils et guides', fCommunity: 'Communauté', fChat: 'Chat en direct',
    more: 'Plus comme ça', less: 'Moins comme ça', loadMore: 'Charger plus',
    dock: 'Votre dock rapide', dockHint: 'épinglé pour un clic', recent: 'Reprendre où vous étiez', clear: 'effacer',
    empty: 'Rien dans ce filtre pour l’instant.', loading: 'Composition de votre fil…',
    wildcard: 'Découvrez autre chose sur le hub',
    whyShelf: 'Parce que vous avez choisi {x}', whyInterest: 'Parce que vous aimez {x}', whyPinned: 'Épinglé dans votre boîte à outils', whyToolsMix: 'De votre dosage outils', whyGuidesMix: 'De votre dosage guides', whyPopular: '{x} populaire',
    pin: 'Épingler dans votre boîte', unpin: 'Retirer de votre boîte',
    toastPin: 'Épinglé dans votre dock', toastUnpin: 'Retiré du dock', toastFull: 'Dock plein — la plus ancienne épingle a été remplacée',
    toastDock: 'Dock vidé', toastRecent: 'Historique effacé', toastMore: 'Plus de {x} — fil mis à jour', toastLess: 'Moins de {x} — fil mis à jour',
    greetHi: 'Salut {name} — ', greetShelf: 'votre mélange s’appuie sur {n} étagères', greetShelf1: 'votre mélange s’appuie sur 1 étagère', greetAnd: ' et {n} intérêts', greetAnd1: ' et 1 intérêt',
    mixToolsEnd: ', orienté outils.', mixGuidesEnd: ', orienté guides et actus.', mixBalancedEnd: '.', greetTail: ' Ajustez-le quand vous voulez : tout reste ici.',
    cCompose: 'Partager quelque chose', cTitle: 'Vitrine de la communauté', cSub: 'Publiez un projet, une capture ou une question. Anonyme par défaut, et vous pouvez supprimer vos publications à tout moment.',
    cLocal: 'Appareil uniquement : les publications et le chat ne sont pas partagés pour l’instant.',
    cLive: 'Salon public : publications et chat sont partagés avec tous les visiteurs, sans compte.',
    cPending: 'Enregistré sur cet appareil — publié dès votre retour en ligne.',
    cOffline: 'Impossible de joindre le salon partagé. Vérifiez votre connexion et réessayez.',
    cDup: 'Vous venez de publier cela. Patientez une minute.',
    cPost: 'Publier', cBody: 'Qu’avez-vous fait ou trouvé ?', cTags: 'Sujets', cLink: 'Lien (facultatif)', cLinkPh: 'https://github.com/…',
    cMedia: 'Image ou courte vidéo', cMediaHint: 'Images converties en WebP (5 Mo max). Vidéo MP4/WebM, 30 s et 18 Mo max. Les données GPS sont supprimées.',
    cHandle: 'Votre pseudonyme', cAnon: '#anon',
    cBad: 'Le lien doit être une adresse https simple : pas d’autre schéma, pas d’identifiants avant le @.',
    cRate: 'Doucement : un message toutes les 3 secondes.', cRatePost: 'Cinq publications cette heure-ci. Revenez plus tard.',
    cEmpty: 'Aucune publication pour l’instant. Soyez le premier.', cBadge: 'Publication communauté',
    cChat: 'Hub Lounge', cChatSub: 'Chat en direct, quatre salons, anonyme par défaut.', cSend: 'Envoyer', cChatPh: 'Dites quelque chose d’utile et de gentil…',
    cReport: 'Signaler', cBlock: 'Bloquer', cBlocked: 'Bloqué. Ses publications et messages sont masqués ici.', cReported: 'Signalé. Merci, c’est masqué pour vous.',
    cViews: 'vues', cReply: 'Répondre', cReplyPh: 'Écrire une réponse…', cReplySend: 'Envoyer la réponse',
    cReplySent: 'Réponse publiée.', cNoReplies: 'Aucune réponse pour l’instant. Soyez le premier.',
    cDelete: 'Supprimer', cDeleteAsk: 'Supprimer ceci pour tout le monde ? Impossible à annuler.', cDeleted: 'Supprimé.',
    cNotYours: 'Vous ne pouvez supprimer que ce que vous avez publié.', cRateReply: 'Douze réponses par heure. Faites une pause.',
    cNewMsg: '{n} nouveaux dans le salon', cOpen: 'Ouvrir',
    cTooBig: 'Fichier trop lourd pour l’offre gratuite.', cWrongType: 'Ce format n’est pas autorisé.', cTooLong: '{n} caractères maximum.', cVideoLong: 'Les vidéos doivent durer 30 secondes ou moins.',
    cSignup: 'Réserver un pseudonyme (facultatif)', cSignupNote: 'Lire, publier et discuter ne demandent jamais de compte.', cReq: 'Demander un domaine'
  };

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
    launch: 'Meinen Hub öffnen', skip: 'Erstmal überspringen (alles ansehen)', foot: 'Kein Konto, keine E-Mail, kein Cookie-Banner.',
    close: 'Schließen', settings: 'Einstellungen', saved: 'Gespeichert', save: 'Änderungen speichern', reopen: 'Willkommen erneut öffnen', reset: 'Algorithmus zurücksetzen',
    move: 'Setup übertragen', moveHint: 'Kopiere einen Code und nimm Feed, Pins und Farbe auf ein anderes Gerät — ohne Konto.',
    export: 'Code kopieren', restore: 'Wiederherstellen', restoreRun: 'Dieses Setup wiederherstellen', restorePh: 'Code einfügen, dann Wiederherstellen drücken',
    defaultColour: 'Zurück zum Standard-Cyan',
    feedKicker: 'Dein Hub', feedTitle: 'Um dich herum gebaut, <em>kein Feed, der dich ausbeutet</em>',
    feedSub: 'Wähle Regale und Interessen — diese Seite wird dein Feed. Bewertet wird im Browser, gespeichert auf diesem Gerät.',
    build: 'Algorithmus bauen', tune: 'Feed anpassen',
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
  DICT.pt = {
    lang: 'Idioma', privacy: 'Guardado apenas neste navegador — sem conta, sem rastreio, muda quando quiseres.',
    kicker: 'Cria o teu algoritmo', title: 'O teu feed, <em>o teu algoritmo.</em>',
    lead: 'Dez segundos e a página inicial passa a ser uma estante feita para ti: as ferramentas, guias, jogos e análises que queres, numa mistura que nunca vira um muro de notícias. Tudo fica neste dispositivo.',
    step1: 'Como te chamamos?', step1hint: 'Se deixares vazio, chamamos-te Explorer.', nameph: 'Como te chamamos?',
    step2: 'O que queres no teu hub?', step2hint: 'Escolhe quantos quiseres. Cada um acrescenta uma estante.',
    step3: 'Os teus interesses', step3hint: 'Sinais mais suaves: reordenam cartões em vez de acrescentar categorias.',
    step4: 'Cor favorita', step4hint: 'Usada em botões, pílulas e cartões. O contraste do texto ajusta-se sozinho.',
    step5: 'Mistura do feed', mixTools: 'Mais ferramentas', mixBalanced: 'Equilibrada', mixGuides: 'Mais guias e notícias',
    launch: 'Abrir o meu hub', skip: 'Saltar por agora (ver tudo)', foot: 'Sem conta, sem email, sem banner de cookies.',
    close: 'Fechar', settings: 'Definições', saved: 'Guardado', save: 'Guardar alterações', reopen: 'Reabrir boas-vindas', reset: 'Reiniciar algoritmo',
    move: 'Mover a configuração', moveHint: 'Copia um código para levar feed, pins e cor para outro dispositivo, sem conta.',
    export: 'Copiar código', restore: 'Restaurar', restoreRun: 'Restaurar esta configuração', restorePh: 'Cola um código e prime Restaurar',
    defaultColour: 'Voltar ao ciano padrão',
    feedKicker: 'O teu hub', feedTitle: 'Feito para ti, <em>não um feed que te explora</em>',
    feedSub: 'Escolhe estantes e interesses e esta página torna-se o teu feed. A pontuação corre no navegador e fica neste dispositivo.',
    build: 'Criar o meu algoritmo', tune: 'Ajustar feed',
    fForyou: 'Para ti', fAll: 'Ferramentas e guias', fCommunity: 'Comunidade', fChat: 'Chat ao vivo',
    more: 'Mais como isto', less: 'Menos como isto', loadMore: 'Carregar mais',
    dock: 'A tua doca rápida', dockHint: 'afixado para um clique', recent: 'Continua de onde ficaste', clear: 'limpar',
    empty: 'Ainda nada neste filtro.', loading: 'A construir o teu feed…',
    wildcard: 'Descobre algo novo no hub',
    whyShelf: 'Porque escolheste {x}', whyInterest: 'Porque gostas de {x}', whyPinned: 'Afixado na tua caixa de ferramentas', whyToolsMix: 'Da tua mistura de ferramentas', whyGuidesMix: 'Da tua mistura de guias', whyPopular: '{x} popular',
    pin: 'Guardar na tua caixa', unpin: 'Remover da tua caixa',
    toastPin: 'Afixado na doca', toastUnpin: 'Removido da doca', toastFull: 'Doca cheia — troquei o pin mais antigo',
    toastDock: 'Doca limpa', toastRecent: 'Histórico apagado', toastMore: 'Mais {x} — feed atualizado', toastLess: 'Menos {x} — feed atualizado',
    greetHi: 'Olá {name} — ', greetShelf: 'a tua mistura usa {n} estantes', greetShelf1: 'a tua mistura usa 1 estante', greetAnd: ' e {n} interesses', greetAnd1: ' e 1 interesse',
    mixToolsEnd: ', com mais ferramentas.', mixGuidesEnd: ', com mais guias e notícias.', mixBalancedEnd: '.', greetTail: ' Ajusta quando quiseres — tudo fica neste dispositivo.',
    cCompose: 'Partilhar algo', cTitle: 'Montra da comunidade', cSub: 'Publica um projeto, uma captura ou uma pergunta. Anónimo por omissão, e podes apagar as tuas publicações quando quiseres.',
    cLocal: 'Apenas neste dispositivo: as publicações e o chat não estão a ser partilhados.',
    cLive: 'Sala pública: publicações e chat são partilhados com todos os visitantes, sem conta.',
    cPending: 'Guardado neste dispositivo — será publicado assim que voltares a estar online.',
    cOffline: 'Não foi possível ligar à sala partilhada. Verifica a ligação e tenta de novo.',
    cDup: 'Acabaste de publicar isso. Espera um minuto.',
    cPost: 'Publicar', cBody: 'O que fizeste ou encontraste?', cTags: 'Temas', cLink: 'Link (opcional)', cLinkPh: 'https://github.com/…',
    cMedia: 'Imagem ou vídeo curto', cMediaHint: 'Imagens em WebP (máx. 5 MB). Vídeo MP4/WebM, 30 s e 18 MB. Os dados de GPS são removidos.',
    cHandle: 'O teu nome', cAnon: '#anon',
    cBad: 'Os links têm de ser um endereço https simples: sem outros esquemas nem início de sessão antes do @.',
    cRate: 'Com calma: uma mensagem a cada 3 segundos.', cRatePost: 'Cinco publicações nesta hora. Volta mais tarde.',
    cEmpty: 'Ainda sem publicações. Sê o primeiro.', cBadge: 'Publicação da comunidade',
    cChat: 'Hub Lounge', cChatSub: 'Chat ao vivo, quatro salas, anónimo por omissão.', cSend: 'Enviar', cChatPh: 'Diz algo útil e simpático…',
    cReport: 'Denunciar', cBlock: 'Bloquear', cBlocked: 'Bloqueado. As publicações e mensagens ficam ocultas aqui.', cReported: 'Denunciado. Obrigado, fica oculto para ti.',
    cViews: 'visualizações', cReply: 'Responder', cReplyPh: 'Escreve uma resposta…', cReplySend: 'Enviar resposta',
    cReplySent: 'Resposta publicada.', cNoReplies: 'Ainda sem respostas. Sê o primeiro.',
    cDelete: 'Apagar', cDeleteAsk: 'Apagar isto para todos? Não é possível desfazer.', cDeleted: 'Apagado.',
    cNotYours: 'Só podes apagar o que publicaste.', cRateReply: 'Doze respostas por hora. Faz uma pausa.',
    cNewMsg: '{n} novos na sala', cOpen: 'Abrir',
    cTooBig: 'Ficheiro demasiado grande para o plano gratuito.', cWrongType: 'Esse formato não é permitido.', cTooLong: 'Máximo {n} caracteres.', cVideoLong: 'Os vídeos devem ter 30 segundos ou menos.',
    cSignup: 'Reservar um nome (opcional)', cSignupNote: 'Ler, publicar e conversar nunca exigem conta.', cReq: 'Pedir um domínio'
  };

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
    launch: '내 허브 열기', skip: '지금은 건너뛰기 (모두 보기)', foot: '계정도, 이메일도, 쿠키 배너도 없습니다.',
    close: '닫기', settings: '설정', saved: '저장됨', save: '변경 저장', reopen: '환영 화면 다시 열기', reset: '알고리즘 초기화',
    move: '설정 옮기기', moveHint: '설정 코드를 복사해 피드·핀·색을 다른 기기로 옮기세요. 계정은 필요 없습니다.',
    export: '코드 복사', restore: '복원', restoreRun: '이 설정 복원', restorePh: '코드를 붙여넣고 복원을 누르세요',
    defaultColour: '기본 시안으로 되돌리기',
    feedKicker: '내 허브', feedTitle: '나를 중심으로, <em>나를 착취하지 않는 피드</em>',
    feedSub: '선반과 관심사를 고르면 이 페이지가 나만의 피드가 됩니다. 계산은 브라우저에서, 저장은 이 기기에서.',
    build: '알고리즘 만들기', tune: '피드 조정',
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

  /* ---------------------------------------------------------------- Chinese */
  DICT.zh = {
    lang: '语言', privacy: '只保存在这个浏览器里——无需登录、不做追踪，随时可改。',
    kicker: '搭建你的算法', title: '你的信息流，<em>你的算法。</em>',
    lead: '十秒钟，首页就会变成你的货架：只放你想要的工具、指南、游戏和简报，比例绝不会变成一整墙新闻。一切都存在这台设备上，随时可以改。',
    step1: '我们该怎么称呼你？', step1hint: '留空的话，我们就叫你 Explorer。', nameph: '我们该怎么称呼你？',
    step2: '你的主页上要放什么？', step2hint: '想选几个就选几个，每选一个就多一层货架。',
    step3: '你的兴趣', step3hint: '比上面的货架更细的信号：只调整顺序，不新增分类。',
    step4: '喜欢的颜色', step4hint: '用在按钮、标签和卡片高亮上，文字对比度会自动调整。',
    step5: '信息流配比', mixTools: '更多工具', mixBalanced: '均衡', mixGuides: '更多指南与新闻',
    launch: '打开我的个性化主页', skip: '暂时跳过（先随便逛）', foot: '没有账号、没有邮件、没有 cookie 弹窗。',
    close: '关闭', settings: '设置', saved: '已保存', save: '保存更改', reopen: '重新打开欢迎页', reset: '重置算法',
    move: '迁移设置', moveHint: '复制设置代码，就能把信息流、固定项和颜色带到另一台设备，无需账号。',
    export: '复制设置代码', restore: '恢复设置', restoreRun: '恢复这份设置', restorePh: '粘贴代码后点击恢复',
    defaultColour: '恢复默认青色',
    feedKicker: '你的主页', feedTitle: '为你而建，<em>不是榨取你的信息流</em>',
    feedSub: '选几个货架和兴趣，这个页面就成了你的发现流。评分在浏览器里完成，只保存在本机。',
    build: '搭建我的算法', tune: '调整信息流',
    fForyou: '为你推荐', fAll: '工具与指南', fCommunity: '社区', fChat: '实时聊天',
    more: '多来点这类', less: '少来点这类', loadMore: '加载更多',
    dock: '快捷坞', dockHint: '一键直达', recent: '接着上次继续', clear: '清除',
    empty: '这个筛选下还没有内容。', loading: '正在生成你的信息流…',
    wildcard: '在主页发现点新东西',
    whyShelf: '因为你选了「{x}」', whyInterest: '因为你喜欢「{x}」', whyPinned: '已固定在你的工具箱', whyToolsMix: '来自偏工具类的配比', whyGuidesMix: '来自偏指南类的配比', whyPopular: '热门{x}',
    pin: '保存到工具箱', unpin: '从工具箱移除',
    toastPin: '已固定到快捷坞', toastUnpin: '已从快捷坞移除', toastFull: '快捷坞已满——替换了最早的一项',
    toastDock: '已清空快捷坞', toastRecent: '已清除浏览记录', toastMore: '多推荐「{x}」', toastLess: '少推荐「{x}」',
    greetHi: '{name}，你好 — ', greetShelf: '你的配比来自 {n} 个货架', greetShelf1: '你的配比来自 1 个货架', greetAnd: '和 {n} 个兴趣', greetAnd1: '和 1 个兴趣',
    mixToolsEnd: '，偏重工具。', mixGuidesEnd: '，偏重指南与新闻。', mixBalancedEnd: '。', greetTail: ' 随时可以调整——都只存在这台设备上。',
    cCompose: '分享点什么', cTitle: '社区展示', cSub: '发布作品、截图或问题。默认匿名，你的帖子随时可以删除。',
    cLocal: '仅本设备：目前帖子和聊天未共享。',
    cLive: '公开大厅：帖子和聊天对所有访客共享，无需账号。',
    cPending: '已保存在这台设备上，恢复联网后会立即发布。',
    cOffline: '无法连接共享大厅，请检查网络后重试。',
    cDup: '刚刚已经发布过同样的内容，请稍等片刻。',
    cPost: '发布', cBody: '你做了什么或发现了什么？', cTags: '话题', cLink: '链接（可选）', cLinkPh: 'https://github.com/…',
    cMedia: '图片或短视频', cMediaHint: '图片转为 WebP（最大 5MB）。视频 MP4/WebM，最长 30 秒、18MB。会移除 GPS 信息。',
    cHandle: '你的昵称', cAnon: '#匿名',
    cBad: '链接必须是普通 https 地址：不支持其他协议，也不能在 @ 前带登录信息。',
    cRate: '慢一点——每 3 秒只能发一条。', cRatePost: '这一小时已经发了 5 条，稍后再来。',
    cEmpty: '还没有社区帖子，来当第一个。', cBadge: '社区帖子',
    cChat: '大厅', cChatSub: '实时聊天，四个房间，默认匿名。', cSend: '发送', cChatPh: '说点有用又友善的话…',
    cReport: '举报', cBlock: '屏蔽', cBlocked: '已屏蔽。这台设备上不会再显示对方的帖子和消息。', cReported: '已举报，已为你隐藏。',
    cViews: '浏览', cReply: '回复', cReplyPh: '写下回复…', cReplySend: '发送回复',
    cReplySent: '回复已发布。', cNoReplies: '还没有回复。来第一个吧。',
    cDelete: '删除', cDeleteAsk: '为所有人删除？此操作无法撤销。', cDeleted: '已删除。',
    cNotYours: '只能删除自己发布的内容。', cRateReply: '每小时最多回复 12 条，先休息一下。',
    cNewMsg: '大厅有 {n} 条新消息', cOpen: '打开',
    cTooBig: '文件超出了免费额度。', cWrongType: '不允许这种文件类型。', cTooLong: '请控制在 {n} 个字符以内。', cVideoLong: '视频不能超过 30 秒。',
    cSignup: '占住昵称（可选）', cSignupNote: '阅读、发帖和聊天都不需要账号。', cReq: '申请加入域名'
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
    es: {
      custom: 'Personalizado', explorer: 'Explorer', yourHub: '· tu hub', copied: 'Copiado ✓', copyHint: 'Copia tu código:',
      badCode: 'No se pudo leer el código. Comprueba que lo copiaste entero.',
      resetConfirm: '¿Borrar tu nombre, elecciones, color y chinchetas? Solo afecta a este navegador.',
      boxes: {
        utility: { l: 'Herramientas diarias', b: 'Facturas, convertir, comprimir, PDF' }, creative: { l: 'Estudio creativo', b: 'Capas, MIDI, batería, animación' },
        dev: { l: 'Herramientas dev', b: 'Color, JSON, regex' }, guides: { l: 'Guías claras', b: 'Cómo funcionan las cosas' },
        japan: { l: 'Japan Desk', b: 'Presupuesto en yenes, CV, viajes' }, games: { l: 'Juegos y VR', b: 'Arcade, píxel, WebXR' },
        news: { l: 'Tecnología y mercados', b: 'Informes y precios en vivo' }, community: { l: 'Comunidad y chat', b: 'Proyectos, dudas, sala' }
      },
      interests: { music: 'Música y audio', design: 'Diseño y fotos', code: 'Código', ai: 'IA', privacy: 'Privacidad', japan: 'Japón y viajes', money: 'Dinero y presupuesto', games: 'Juegos', productivity: 'Productividad', writing: 'Escritura' },
      cats: { utility: 'Herramientas', creative: 'Creativo', dev: 'Dev', japan: 'Japón', markets: 'Mercados', guide: 'Guía', games: 'Juegos', xr: 'VR', news: 'Informe', community: 'Comunidad' },
      actions: { open: 'Abrir herramienta', launch: 'Abrir', read: 'Leer', play: 'Jugar', vr: 'Entrar a la galería', desk: 'Abrir Japan Desk', briefing: 'Leer informe', markets: 'Precios en vivo', share: 'Ver publicación' }
    },
    fr: {
      custom: 'Personnalisé', explorer: 'Explorer', yourHub: '· votre hub', copied: 'Copié ✓', copyHint: 'Copiez votre code :',
      badCode: 'Ce code est illisible. Vérifiez que vous avez tout copié.',
      resetConfirm: 'Effacer nom, choix, couleur et épingles ? Cela ne touche que ce navigateur.',
      boxes: {
        utility: { l: 'Outils du quotidien', b: 'Factures, convertir, compresser, PDF' }, creative: { l: 'Studio créatif', b: 'Calques, MIDI, batterie, animation' },
        dev: { l: 'Outils dev', b: 'Couleur, JSON, regex' }, guides: { l: 'Guides clairs', b: 'Comprendre le fonctionnement' },
        japan: { l: 'Japan Desk', b: 'Budget en yens, CV, voyages' }, games: { l: 'Jeux et VR', b: 'Arcade, pixel, WebXR' },
        news: { l: 'Tech et marchés', b: 'Analyses et cours en direct' }, community: { l: 'Communauté et chat', b: 'Projets, questions, salon' }
      },
      interests: { music: 'Musique et audio', design: 'Design et photos', code: 'Code', ai: 'IA', privacy: 'Confidentialité', japan: 'Japon et voyages', money: 'Argent et budget', games: 'Jeux', productivity: 'Productivité', writing: 'Écriture' },
      cats: { utility: 'Outils', creative: 'Créatif', dev: 'Dev', japan: 'Japon', markets: 'Marchés', guide: 'Guide', games: 'Jeux', xr: 'VR', news: 'Analyse', community: 'Communauté' },
      actions: { open: 'Ouvrir l’outil', launch: 'Lancer', read: 'Lire', play: 'Jouer', vr: 'Entrer dans la galerie', desk: 'Ouvrir Japan Desk', briefing: 'Lire l’analyse', markets: 'Cours en direct', share: 'Voir la publication' }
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
    pt: {
      custom: 'Personalizado', explorer: 'Explorer', yourHub: '· o teu hub', copied: 'Copiado ✓', copyHint: 'Copia o teu código:',
      badCode: 'Não foi possível ler o código. Confirma que copiaste tudo.',
      resetConfirm: 'Apagar nome, escolhas, cor e pins? Só afeta este navegador.',
      boxes: {
        utility: { l: 'Ferramentas do dia', b: 'Faturas, converter, comprimir, PDF' }, creative: { l: 'Estúdio criativo', b: 'Camadas, MIDI, bateria, animação' },
        dev: { l: 'Ferramentas dev', b: 'Cor, JSON, regex' }, guides: { l: 'Guias simples', b: 'Como as coisas funcionam' },
        japan: { l: 'Japan Desk', b: 'Orçamento em ienes, CV, viagens' }, games: { l: 'Jogos e VR', b: 'Arcade, pixel, WebXR' },
        news: { l: 'Tecnologia e mercados', b: 'Análises e preços ao vivo' }, community: { l: 'Comunidade e chat', b: 'Projetos, dúvidas, sala' }
      },
      interests: { music: 'Música e áudio', design: 'Design e fotos', code: 'Código', ai: 'IA', privacy: 'Privacidade', japan: 'Japão e viagens', money: 'Dinheiro e orçamento', games: 'Jogos', productivity: 'Produtividade', writing: 'Escrita' },
      cats: { utility: 'Ferramentas', creative: 'Criativo', dev: 'Dev', japan: 'Japão', markets: 'Mercados', guide: 'Guia', games: 'Jogos', xr: 'VR', news: 'Análise', community: 'Comunidade' },
      actions: { open: 'Abrir ferramenta', launch: 'Abrir', read: 'Ler', play: 'Jogar', vr: 'Entrar na galeria', desk: 'Abrir Japan Desk', briefing: 'Ler análise', markets: 'Preços ao vivo', share: 'Ver publicação' }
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
    zh: {
      custom: '自定义', explorer: 'Explorer', yourHub: '· 你的主页', copied: '已复制 ✓', copyHint: '复制设置代码：',
      badCode: '无法读取这份代码，请确认是否完整复制。',
      resetConfirm: '重置保存的名字、选择、颜色和固定项？只影响这个浏览器。',
      boxes: {
        utility: { l: '日常工具', b: '发票、转换、压缩、PDF' }, creative: { l: '创作工作室', b: '图层、MIDI、鼓机、动画' },
        dev: { l: '开发工具', b: '颜色、JSON、正则' }, guides: { l: '通俗指南', b: '讲清原理' },
        japan: { l: '日本桌面', b: '日元预算、履历书、行程' }, games: { l: '游戏与 VR', b: '街机、像素、WebXR' },
        news: { l: '科技与市场', b: '简报与实时价格' }, community: { l: '社区与聊天', b: '作品、提问、大厅' }
      },
      interests: { music: '音乐与音频', design: '设计与摄影', code: '代码', ai: 'AI', privacy: '隐私', japan: '日本与旅行', money: '理财与预算', games: '游戏', productivity: '效率', writing: '写作' },
      cats: { utility: '工具', creative: '创作', dev: '开发', japan: '日本', markets: '市场', guide: '指南', games: '游戏', xr: 'VR', news: '简报', community: '社区' },
      actions: { open: '打开工具', launch: '打开', read: '阅读', play: '开始玩', vr: '进入展厅', desk: '打开日本桌面', briefing: '阅读简报', markets: '实时价格', share: '查看帖子' }
    }
  };

  Object.keys(EXTRA).forEach(function (code) {
    if (!DICT[code]) DICT[code] = {};
    Object.keys(EXTRA[code]).forEach(function (k) {
      if (DICT[code][k] == null) DICT[code][k] = EXTRA[code][k];
    });
  });

  var listeners = [];
  var current = detect();

  function detect() {
    try {
      var saved = localStorage.getItem(KEY);
      if (saved && NAMES[saved]) return saved;
    } catch (e) {}
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('zh') === 0) return 'zh';
    if (nav.indexOf('ko') === 0) return 'ko';
    if (nav.indexOf('es') === 0) return 'es';
    if (nav.indexOf('fr') === 0) return 'fr';
    if (nav.indexOf('de') === 0) return 'de';
    if (nav.indexOf('pt') === 0) return 'pt';
    return 'en';
  }

  function t(key, vars) {
    var table = DICT[current] || {};
    var value = table[key];
    if (value == null) value = EN[key];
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
      var v = t(el.getAttribute('data-hub-i18n'));
      if (el.getAttribute('data-hub-i18n-html') != null) el.innerHTML = v;
      else el.textContent = v;
    });
    root.querySelectorAll('[data-hub-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-hub-i18n-ph')));
    });
    root.querySelectorAll('[data-hub-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-hub-i18n-aria')));
    });
    translateNav();
    document.documentElement.setAttribute('lang', current === 'zh' ? 'zh-Hans' : current);
  }

  var NAV = {
    en: { '/': 'Home', '/blog': 'Blog', '/techtopics': 'Tech Topics', '/software': 'Software', '/games': 'Games', '/vr': 'VR', '/coincompass': 'Markets', '/app': 'More' },
    ja: { '/': 'ホーム', '/blog': 'ブログ', '/techtopics': '技術ガイド', '/software': 'ソフトウェア', '/games': 'ゲーム', '/vr': 'VR', '/coincompass': 'マーケット', '/app': 'その他' },
    zh: { '/': '首页', '/blog': '博客', '/techtopics': '技术指南', '/software': '软件', '/games': '游戏', '/vr': 'VR', '/coincompass': '市场', '/app': '更多' },
    es: { '/': 'Inicio', '/blog': 'Blog', '/techtopics': 'Guías', '/software': 'Software', '/games': 'Juegos', '/vr': 'VR', '/coincompass': 'Mercados', '/app': 'Más' },
    fr: { '/': 'Accueil', '/blog': 'Blog', '/techtopics': 'Guides', '/software': 'Logiciels', '/games': 'Jeux', '/vr': 'VR', '/coincompass': 'Marchés', '/app': 'Plus' },
    de: { '/': 'Start', '/blog': 'Blog', '/techtopics': 'Guides', '/software': 'Software', '/games': 'Spiele', '/vr': 'VR', '/coincompass': 'Märkte', '/app': 'Mehr' },
    pt: { '/': 'Início', '/blog': 'Blog', '/techtopics': 'Guias', '/software': 'Software', '/games': 'Jogos', '/vr': 'VR', '/coincompass': 'Mercados', '/app': 'Mais' },
    ko: { '/': '홈', '/blog': '블로그', '/techtopics': '가이드', '/software': '소프트웨어', '/games': '게임', '/vr': 'VR', '/coincompass': '마켓', '/app': '더보기' }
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

  function switcherHTML(context) {
    return '<div class="hub-lang-switch" role="group" aria-label="' + t('lang') + '" data-hub-lang-switch>' +
      ORDER.map(function (code) {
        return '<button type="button" data-hub-lang="' + code + '" lang="' + (code === 'zh' ? 'zh-Hans' : code) + '" aria-pressed="' + (code === current ? 'true' : 'false') + '">' + NAMES[code] + '</button>';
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
    (root || document).querySelectorAll('[data-hub-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-hub-lang') === current ? 'true' : 'false');
    });
  }

  function bindSwitchers(root) {
    (root || document).querySelectorAll('[data-hub-lang-switch]').forEach(function (box) {
      if (box.getAttribute('data-bound') === '1') return;
      box.setAttribute('data-bound', '1');
      box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-hub-lang]');
        if (b) setLang(b.getAttribute('data-hub-lang'));
      });
    });
  }

  function setLang(code) {
    if (!NAMES[code]) code = 'en';
    current = code;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    /* Keep the homepage marketing translator in step where it can help. */
    if (typeof window.DIH_HOME_SET_LANG === 'function' && (code === 'en' || code === 'ja' || code === 'zh')) {
      window.DIH_HOME_SET_LANG(code);
    }
    apply(document);
    bindSwitchers(document);
    mark(document);
    listeners.forEach(function (fn) { try { fn(code); } catch (e) {} });
    document.dispatchEvent(new CustomEvent('dih:lang', { detail: { lang: code } }));
  }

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
    apply(document);
    bindSwitchers(document);
    mark(document);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
