/* Demonstração do Simplexity: a janela do programa em ponto pequeno, em #appDemo.
   Tudo é de exemplo: não há IA nem pedidos à rede. */
(function () {
  'use strict';

  var root = document.getElementById('appDemo');
  if (!root) return;

  /* ---------- textos ---------- */
  // Os primeiros blocos vêm de src/i18n/translations.ts; os outros são só da demonstração.
  var APP_KEYS = 'work chat title ready build buildD explore exploreD fix fixD org orgD promptExplore promptOrg noProject newChat placeholder thinking approve web fitGood fitSlow fitNo'.split(' ');
  var APP = {
    'pt': ['Trabalho', 'Conversa', 'O que vamos criar hoje?', 'Diz o que queres ver feito ou começa por uma destas ideias.', 'Criar um site ou um jogo', 'Da ideia aos ficheiros prontos a abrir', 'Perceber um projeto', 'Lê a pasta e explica como tudo funciona', 'Corrigir um erro', 'Procura a causa, corrige e testa', 'Organizar ficheiros', 'Propõe primeiro e só muda quando disseres', 'Lê este projeto e explica-me o que faz, como está organizado e como o ponho a funcionar.', 'Vê os ficheiros desta pasta e propõe uma forma de os organizar, sem mudar nada ainda.', 'Sem projeto', 'Novo chat', 'Envia uma mensagem para o modelo...', 'A pensar', 'Aprovar', 'Acesso à Web', 'Corre bem', 'Corre devagar', 'Não cabe'],
    'pt-BR': ['Trabalho', 'Conversa', 'O que vamos criar hoje?', 'Diga o que quer ver pronto ou comece por uma destas ideias.', 'Criar um site ou um jogo', 'Da ideia aos arquivos prontos para abrir', 'Entender um projeto', 'Lê a pasta e explica como tudo funciona', 'Corrigir um erro', 'Procura a causa, corrige e testa', 'Organizar arquivos', 'Propõe primeiro e só muda quando você disser', 'Leia este projeto e me explique o que ele faz, como está organizado e como colocá-lo para funcionar.', 'Veja os arquivos desta pasta e proponha uma forma de organizá-los, sem mudar nada ainda.', 'Sem projeto', 'Nova conversa', 'Envie uma mensagem para o modelo...', 'Pensando', 'Aprovar', 'Acesso à Web', 'Roda bem', 'Roda devagar', 'Não cabe'],
    'en': ['Work', 'Chat', 'What shall we make today?', 'Say what you want done, or start with one of these ideas.', 'Build a website or a game', 'From an idea to files ready to open', 'Understand a project', 'Reads the folder and explains how it all works', 'Fix an error', 'Finds the cause, fixes it and tests it', 'Organize files', 'Makes a proposal first and waits for your go-ahead', 'Read this project and explain what it does, how it is organized and how to get it running.', 'Look at the files in this folder and suggest a way to organize them, without changing anything yet.', 'No project', 'New chat', 'Send a message to the model...', 'Thinking', 'Approve', 'Web access', 'Runs well', 'Runs slowly', 'Does not fit'],
    'es': ['Trabajo', 'Conversación', '¿Qué vamos a crear hoy?', 'Di qué quieres hacer o empieza con una de estas ideas.', 'Crear una web o un juego', 'De la idea a los archivos listos para abrir', 'Entender un proyecto', 'Lee la carpeta y explica cómo funciona todo', 'Corregir un error', 'Busca la causa, la corrige y lo prueba', 'Organizar archivos', 'Primero propone y solo cambia cuando tú digas', 'Lee este proyecto y explícame qué hace, cómo está organizado y cómo ponerlo en marcha.', 'Mira los archivos de esta carpeta y propón una forma de organizarlos, sin cambiar nada todavía.', 'Sin proyecto', 'Nuevo chat', 'Envía un mensaje al modelo...', 'Pensando', 'Aprobar', 'Acceso a la Web', 'Va bien', 'Va lento', 'No cabe'],
    'fr': ['Travail', 'Conversation', 'Que va-t-on créer aujourd’hui ?', 'Dites ce que vous voulez faire ou commencez par l’une de ces idées.', 'Créer un site ou un jeu', 'De l’idée aux fichiers prêts à ouvrir', 'Comprendre un projet', 'Lit le dossier et explique comment tout fonctionne', 'Corriger une erreur', 'Trouve la cause, corrige et teste', 'Organiser des fichiers', 'Propose d’abord et attend votre accord', 'Lis ce projet et explique-moi ce qu’il fait, comment il est organisé et comment le lancer.', 'Regarde les fichiers de ce dossier et propose une façon de les organiser, sans rien changer pour l’instant.', 'Sans projet', 'Nouveau chat', 'Envoyez un message au modèle...', 'Réflexion en cours', 'Approuver', 'Accès au Web', 'Tourne bien', 'Tourne lentement', 'Trop grande'],
    'de': ['Arbeit', 'Chat', 'Was wollen wir heute erschaffen?', 'Sagen Sie, was erledigt werden soll, oder beginnen Sie mit einer dieser Ideen.', 'Website oder Spiel erstellen', 'Von der Idee zu fertigen Dateien', 'Ein Projekt verstehen', 'Liest den Ordner und erklärt, wie alles funktioniert', 'Einen Fehler beheben', 'Findet die Ursache, behebt sie und testet', 'Dateien ordnen', 'Macht erst einen Vorschlag und wartet auf Ihr Okay', 'Lies dieses Projekt und erkläre mir, was es tut, wie es aufgebaut ist und wie ich es starte.', 'Sieh dir die Dateien in diesem Ordner an und schlage eine Ordnung vor, ohne schon etwas zu ändern.', 'Kein Projekt', 'Neuer Chat', 'Nachricht an das Modell senden...', 'Denkt nach', 'Genehmigen', 'Webzugriff', 'Läuft gut', 'Läuft langsam', 'Passt nicht'],
    'it': ['Lavoro', 'Conversazione', 'Che cosa creiamo oggi?', 'Di’ che cosa vuoi fare o inizia da una di queste idee.', 'Creare un sito o un gioco', 'Dall’idea ai file pronti da aprire', 'Capire un progetto', 'Legge la cartella e spiega come funziona tutto', 'Correggere un errore', 'Trova la causa, la corregge e fa una prova', 'Organizzare i file', 'Prima propone e cambia solo quando lo dici tu', 'Leggi questo progetto e spiegami che cosa fa, com’è organizzato e come si avvia.', 'Guarda i file di questa cartella e proponi un modo per organizzarli, senza cambiare ancora nulla.', 'Nessun progetto', 'Nuova chat', 'Invia un messaggio al modello...', 'Pensando', 'Approva', 'Accesso al Web', 'Gira bene', 'Gira lentamente', 'Non ci sta'],
    'zh': ['工作', '对话', '今天想做点什么？', '说出你想完成的事，或从下面的想法开始。', '制作网站或游戏', '从想法到可以直接打开的文件', '看懂一个项目', '读取文件夹并解释它如何运作', '修复错误', '找出原因、修复并测试', '整理文件', '先提出方案，等你同意后再改动', '阅读这个项目，告诉我它的用途、结构以及如何运行。', '查看这个文件夹里的文件，提出整理方案，先不要做任何改动。', '无项目', '新建对话', '发送消息给模型...', '思考中', '批准', '网络访问', '运行流畅', '运行较慢', '放不下'],
    'ja': ['作業', 'チャット', '今日は何を作りましょうか？', 'やりたいことを伝えるか、下のアイデアから始めましょう。', 'サイトやゲームを作る', 'アイデアから、すぐ開けるファイルまで', 'プロジェクトを理解する', 'フォルダーを読み、全体の仕組みを説明します', 'エラーを直す', '原因を探し、直して、テストします', 'ファイルを整理する', 'まず提案し、了承を得てから変更します', 'このプロジェクトを読み、何をするものか、構成、動かし方を説明してください。', 'このフォルダーのファイルを見て、整理の方法を提案してください。まだ何も変更しないでください。', 'プロジェクトなし', '新規チャット', 'メッセージを入力...', '思考中', '承認', 'Web アクセス', '快適に動作', '動作が遅い', '入りきらない'],
    'ko': ['작업', '대화', '오늘은 무엇을 만들어 볼까요?', '원하는 일을 말하거나 아래 아이디어로 시작해 보세요.', '웹사이트나 게임 만들기', '아이디어에서 바로 열 수 있는 파일까지', '프로젝트 이해하기', '폴더를 읽고 전체가 어떻게 작동하는지 설명합니다', '오류 고치기', '원인을 찾아 고치고 테스트합니다', '파일 정리하기', '먼저 제안하고, 동의한 뒤에만 바꿉니다', '이 프로젝트를 읽고 무엇을 하는지, 어떻게 구성되어 있는지, 어떻게 실행하는지 설명해 주세요.', '이 폴더의 파일을 보고 정리 방법을 제안해 주세요. 아직 아무것도 바꾸지 마세요.', '프로젝트 없음', '새 대화', '모델에 메시지 전송...', '생각 중', '승인', '웹 액세스', '작동 양호', '느리게 작동', '용량 초과']
  };

  var OWN_KEYS = 'win tabs hint cap back again status reading read writing written checking checked promptBuild promptFix aBuild aExplore aFix aOrg aOrgDone p1 p2 p3 play replay points time over how canvas before after test pass fail proposal photos bills notes nothing moved chatQ chatA doc quote hfTitle light full catalog'.split(' ');
  var OWN = {
    'pt': ['Demonstração do programa Simplexity', 'Partes do programa', 'Carrega num cartão para ver.', 'Demonstração: textos de exemplo, não é a IA a responder.', 'Voltar', 'Repetir', 'Pronta. Tudo no teu PC.', 'A ler', 'Lido', 'A escrever', 'Escrito', 'A verificar', 'Verificado', 'Cria um jogo numa página Web em que apanho estrelas e ganho pontos.', 'O total do carrinho dá errado. Descobre a causa e corrige.', 'Está feito. Carrega em «Jogar» e apanha as estrelas.', 'É uma lista de tarefas que abre no navegador.', 'O total ignorava a quantidade de cada artigo. Corrigi uma linha e o teste passa.', 'Proponho três pastas. Ainda não mudei nada.', 'Feito: 6 ficheiros em 3 pastas.', 'Começa tudo em', 'A lógica das tarefas está em', 'O que escreves fica guardado no navegador:', 'Jogar', 'Jogar outra vez', 'Pontos', 'Tempo', 'Fim! Apanhaste', 'Rato, dedo ou setas', 'Mini-jogo: apanha as estrelas com o cesto. Usa as setas ou o rato.', 'Antes', 'Depois', 'Teste: o total de 2 unidades a 3 é 6', 'Passa', 'Falha', 'Proposta', 'Fotografias', 'Faturas', 'Notas', 'Nada muda sem tu aprovares.', 'Ficheiros arrumados.', 'O que leva o recheio da tarte?', 'Leva maçã, canela e um pouco de açúcar.', 'receitas.pdf', '«Recheio: maçã em fatias finas, canela e duas colheres de açúcar.»', 'Num PC de exemplo', 'versão leve', 'versão completa', 'Ver catálogo'],
    'pt-BR': ['Demonstração do programa Simplexity', 'Partes do programa', 'Clique em um cartão para ver.', 'Demonstração: textos de exemplo, não é a IA respondendo.', 'Voltar', 'Repetir', 'Pronta. Tudo no seu PC.', 'Lendo', 'Lido', 'Escrevendo', 'Escrito', 'Verificando', 'Verificado', 'Crie um jogo em uma página Web em que eu pego estrelas e ganho pontos.', 'O total do carrinho está errado. Descubra a causa e corrija.', 'Está pronto. Clique em «Jogar» e pegue as estrelas.', 'É uma lista de tarefas que abre no navegador.', 'O total ignorava a quantidade de cada item. Corrigi uma linha e o teste passa.', 'Proponho três pastas. Ainda não mudei nada.', 'Pronto: 6 arquivos em 3 pastas.', 'Tudo começa em', 'A lógica das tarefas está em', 'O que você escreve fica salvo no navegador:', 'Jogar', 'Jogar de novo', 'Pontos', 'Tempo', 'Fim! Você pegou', 'Mouse, dedo ou setas', 'Minijogo: pegue as estrelas com a cesta. Use as setas ou o mouse.', 'Antes', 'Depois', 'Teste: o total de 2 unidades a 3 é 6', 'Passa', 'Falha', 'Proposta', 'Fotos', 'Contas', 'Anotações', 'Nada muda sem a sua aprovação.', 'Arquivos organizados.', 'O que vai no recheio da torta?', 'Vai maçã, canela e um pouco de açúcar.', 'receitas.pdf', '«Recheio: maçã em fatias finas, canela e duas colheres de açúcar.»', 'Em um PC de exemplo', 'versão leve', 'versão completa', 'Ver catálogo'],
    'en': ['Simplexity app demo', 'Parts of the app', 'Click a card to see it.', 'Demo: sample text, this is not the AI answering.', 'Back', 'Replay', 'Ready. Everything stays on your PC.', 'Reading', 'Read', 'Writing', 'Written', 'Checking', 'Checked', 'Make a web page game where I catch stars and score points.', 'The cart total is wrong. Find the cause and fix it.', 'Done. Press “Play” and catch the stars.', 'It is a to-do list that opens in the browser.', 'The total ignored how many of each item there were. I fixed one line and the test passes.', 'I suggest three folders. Nothing has changed yet.', 'Done: 6 files in 3 folders.', 'Everything starts in', 'The task logic is in', 'What you type is saved in the browser:', 'Play', 'Play again', 'Points', 'Time', 'Over! You caught', 'Mouse, finger or arrow keys', 'Mini game: catch the stars with the basket. Use the arrow keys or the mouse.', 'Before', 'After', 'Test: 2 items at 3 add up to 6', 'Passes', 'Fails', 'Proposal', 'Photos', 'Invoices', 'Notes', 'Nothing changes until you approve.', 'Files sorted.', 'What goes in the pie filling?', 'It takes apple, cinnamon and a little sugar.', 'recipes.pdf', '“Filling: thinly sliced apple, cinnamon and two spoons of sugar.”', 'On a sample PC', 'light version', 'full version', 'See the catalog'],
    'es': ['Demostración del programa Simplexity', 'Partes del programa', 'Haz clic en una tarjeta para verlo.', 'Demostración: textos de ejemplo, no es la IA respondiendo.', 'Volver', 'Repetir', 'Lista. Todo en tu PC.', 'Leyendo', 'Leído', 'Escribiendo', 'Escrito', 'Comprobando', 'Comprobado', 'Crea un juego en una página web en el que atrapo estrellas y sumo puntos.', 'El total del carrito está mal. Busca la causa y corrígela.', 'Ya está. Pulsa «Jugar» y atrapa las estrellas.', 'Es una lista de tareas que se abre en el navegador.', 'El total no tenía en cuenta la cantidad de cada artículo. Corregí una línea y la prueba pasa.', 'Propongo tres carpetas. Todavía no he cambiado nada.', 'Hecho: 6 archivos en 3 carpetas.', 'Todo empieza en', 'La lógica de las tareas está en', 'Lo que escribes se guarda en el navegador:', 'Jugar', 'Jugar otra vez', 'Puntos', 'Tiempo', '¡Fin! Atrapaste', 'Ratón, dedo o flechas', 'Minijuego: atrapa las estrellas con la cesta. Usa las flechas o el ratón.', 'Antes', 'Después', 'Prueba: 2 unidades a 3 suman 6', 'Pasa', 'Falla', 'Propuesta', 'Fotos', 'Facturas', 'Notas', 'Nada cambia sin tu aprobación.', 'Archivos ordenados.', '¿Qué lleva el relleno de la tarta?', 'Lleva manzana, canela y un poco de azúcar.', 'recetas.pdf', '«Relleno: manzana en láminas finas, canela y dos cucharadas de azúcar.»', 'En un PC de ejemplo', 'versión ligera', 'versión completa', 'Ver catálogo'],
    'fr': ['Démonstration du programme Simplexity', 'Parties du programme', 'Cliquez sur une carte pour voir.', 'Démonstration : textes d’exemple, ce n’est pas l’IA qui répond.', 'Retour', 'Rejouer', 'Prête. Tout reste sur votre PC.', 'Lecture', 'Lu', 'Écriture', 'Écrit', 'Vérification', 'Vérifié', 'Crée un jeu dans une page Web où j’attrape des étoiles et je marque des points.', 'Le total du panier est faux. Trouve la cause et corrige.', 'C’est prêt. Appuyez sur « Jouer » et attrapez les étoiles.', 'C’est une liste de tâches qui s’ouvre dans le navigateur.', 'Le total ignorait la quantité de chaque article. J’ai corrigé une ligne et le test réussit.', 'Je propose trois dossiers. Rien n’a encore changé.', 'Terminé : 6 fichiers dans 3 dossiers.', 'Tout commence dans', 'La logique des tâches est dans', 'Ce que vous tapez est gardé dans le navigateur :', 'Jouer', 'Rejouer', 'Points', 'Temps', 'Fini ! Vous avez attrapé', 'Souris, doigt ou flèches', 'Mini-jeu : attrapez les étoiles avec le panier. Utilisez les flèches ou la souris.', 'Avant', 'Après', 'Test : 2 unités à 3 font 6', 'Réussit', 'Échoue', 'Proposition', 'Photos', 'Factures', 'Notes', 'Rien ne change sans votre accord.', 'Fichiers rangés.', 'Que met-on dans la garniture de la tarte ?', 'De la pomme, de la cannelle et un peu de sucre.', 'recettes.pdf', '« Garniture : pommes en fines tranches, cannelle et deux cuillères de sucre. »', 'Sur un PC d’exemple', 'version légère', 'version complète', 'Voir le catalogue'],
    'de': ['Demo des Programms Simplexity', 'Bereiche des Programms', 'Klicken Sie auf eine Karte.', 'Demo: Beispieltexte, hier antwortet nicht die KI.', 'Zurück', 'Wiederholen', 'Bereit. Alles bleibt auf Ihrem PC.', 'Liest', 'Gelesen', 'Schreibt', 'Geschrieben', 'Prüft', 'Geprüft', 'Erstelle ein Spiel auf einer Webseite, in dem ich Sterne fange und Punkte sammle.', 'Die Summe im Warenkorb stimmt nicht. Finde die Ursache und behebe sie.', 'Fertig. Drücken Sie „Spielen“ und fangen Sie die Sterne.', 'Es ist eine Aufgabenliste, die im Browser läuft.', 'Die Summe hat die Stückzahl nicht beachtet. Ich habe eine Zeile korrigiert, der Test läuft durch.', 'Ich schlage drei Ordner vor. Noch ist nichts geändert.', 'Fertig: 6 Dateien in 3 Ordnern.', 'Alles beginnt in', 'Die Logik der Aufgaben steht in', 'Was Sie eingeben, speichert der Browser:', 'Spielen', 'Noch einmal', 'Punkte', 'Zeit', 'Ende! Gefangen:', 'Maus, Finger oder Pfeiltasten', 'Minispiel: Fangen Sie die Sterne mit dem Korb. Pfeiltasten oder Maus.', 'Vorher', 'Nachher', 'Test: 2 Stück zu 3 ergeben 6', 'Bestanden', 'Fehlgeschlagen', 'Vorschlag', 'Fotos', 'Rechnungen', 'Notizen', 'Ohne Ihr Okay ändert sich nichts.', 'Dateien geordnet.', 'Was kommt in die Kuchenfüllung?', 'Äpfel, Zimt und ein wenig Zucker.', 'rezepte.pdf', '„Füllung: dünne Apfelscheiben, Zimt und zwei Löffel Zucker.“', 'Auf einem Beispiel-PC', 'leichte Version', 'volle Version', 'Zum Katalog'],
    'it': ['Demo del programma Simplexity', 'Parti del programma', 'Clicca su una scheda per vedere.', 'Demo: testi di esempio, non è l’IA che risponde.', 'Indietro', 'Ripeti', 'Pronta. Tutto sul tuo PC.', 'Lettura di', 'Letto', 'Scrittura di', 'Scritto', 'Verifica di', 'Verificato', 'Crea un gioco in una pagina Web in cui prendo stelle e faccio punti.', 'Il totale del carrello è sbagliato. Trova la causa e correggila.', 'Fatto. Premi «Gioca» e prendi le stelle.', 'È una lista di cose da fare che si apre nel browser.', 'Il totale ignorava la quantità di ogni articolo. Ho corretto una riga e la prova passa.', 'Propongo tre cartelle. Non ho ancora cambiato nulla.', 'Fatto: 6 file in 3 cartelle.', 'Tutto parte da', 'La logica delle attività è in', 'Quello che scrivi resta salvato nel browser:', 'Gioca', 'Gioca ancora', 'Punti', 'Tempo', 'Fine! Hai preso', 'Mouse, dito o frecce', 'Minigioco: prendi le stelle con il cesto. Usa le frecce o il mouse.', 'Prima', 'Dopo', 'Prova: 2 pezzi da 3 fanno 6', 'Passa', 'Non passa', 'Proposta', 'Foto', 'Fatture', 'Note', 'Nulla cambia senza il tuo sì.', 'File riordinati.', 'Cosa va nel ripieno della torta?', 'Mele, cannella e un po’ di zucchero.', 'ricette.pdf', '«Ripieno: mele a fettine sottili, cannella e due cucchiai di zucchero.»', 'Su un PC di esempio', 'versione leggera', 'versione completa', 'Vedi il catalogo'],
    'zh': ['Simplexity 程序演示', '程序的各个部分', '点一张卡片看看。', '演示：示例文字，并不是 AI 在回答。', '返回', '重播', '已就绪。一切都在你的电脑上。', '正在读取', '已读取', '正在写入', '已写入', '正在检查', '已检查', '做一个网页游戏，让我接星星得分。', '购物车的总价算错了。找出原因并修好。', '做好了。点“开始游戏”，去接星星吧。', '这是一个在浏览器里打开的待办清单。', '总价漏掉了每件商品的数量。我改了一行，测试通过了。', '我建议分成三个文件夹。目前什么都没改。', '完成：6 个文件放进了 3 个文件夹。', '一切从这里开始：', '任务的逻辑在', '你输入的内容保存在浏览器里：', '开始游戏', '再玩一次', '得分', '时间', '结束！你接到了', '鼠标、手指或方向键', '小游戏：用篮子接星星。用方向键或鼠标。', '修改前', '修改后', '测试：单价 3 的商品买 2 件，合计 6', '通过', '失败', '方案', '照片', '账单', '笔记', '你批准之前，什么都不会变。', '文件整理好了。', '派的馅料里放什么？', '放苹果、肉桂和少许糖。', '食谱.pdf', '“馅料：苹果切薄片，加肉桂和两勺糖。”', '以一台示例电脑为例', '轻量版', '完整版', '查看模型目录'],
    'ja': ['Simplexity のデモ', 'アプリの各画面', 'カードを選ぶと動きが見られます。', 'デモです。文章は例で、AI が答えているわけではありません。', '戻る', 'もう一度', '準備完了。すべてあなたの PC の中です。', '読み込み中', '読み込み済み', '書き込み中', '書き込み済み', '確認中', '確認済み', '星をキャッチして点を取る Web ページのゲームを作ってください。', 'カートの合計がおかしいです。原因を見つけて直してください。', 'できました。「遊ぶ」を押して星をキャッチしてください。', 'ブラウザーで開くやることリストです。', '合計で各商品の数量が抜けていました。1 行直して、テストは通りました。', 'フォルダーを 3 つ作る案です。まだ何も変えていません。', '完了：6 個のファイルを 3 つのフォルダーに分けました。', '始まりはここです：', 'タスクの処理はここにあります：', '入力した内容はブラウザーに保存されます：', '遊ぶ', 'もう一度遊ぶ', '得点', '残り', '終了！キャッチした数：', 'マウス、指、矢印キー', 'ミニゲーム：かごで星をキャッチします。矢印キーかマウスを使います。', '修正前', '修正後', 'テスト：単価 3 を 2 個で合計 6', '合格', '不合格', '提案', '写真', '請求書', 'メモ', '承認するまで何も変わりません。', 'ファイルを整理しました。', 'パイの中身には何を入れますか？', 'りんご、シナモン、砂糖を少し入れます。', 'レシピ.pdf', '「中身：薄切りのりんご、シナモン、砂糖大さじ 2。」', '例の PC の場合', '軽量版', '完全版', 'カタログを見る'],
    'ko': ['Simplexity 프로그램 데모', '프로그램의 화면', '카드를 눌러 보세요.', '데모: 예시 글이며, AI가 답하는 것이 아닙니다.', '뒤로', '다시 보기', '준비됐습니다. 모두 내 PC 안에 있어요.', '읽는 중', '읽음', '쓰는 중', '작성함', '확인 중', '확인함', '별을 받아 점수를 얻는 웹페이지 게임을 만들어 주세요.', '장바구니 합계가 틀려요. 원인을 찾아 고쳐 주세요.', '다 됐습니다. “시작”을 누르고 별을 받아 보세요.', '브라우저에서 여는 할 일 목록입니다.', '합계에서 상품 수량이 빠져 있었어요. 한 줄을 고쳤고 테스트를 통과합니다.', '폴더 세 개를 제안합니다. 아직 아무것도 바꾸지 않았어요.', '완료: 파일 6개를 폴더 3개에 나눴습니다.', '모든 것은 여기서 시작합니다:', '할 일 처리 코드는 여기에 있습니다:', '입력한 내용은 브라우저에 저장됩니다:', '시작', '다시 하기', '점수', '시간', '끝! 받은 별:', '마우스, 손가락 또는 화살표 키', '미니 게임: 바구니로 별을 받으세요. 화살표 키나 마우스를 사용합니다.', '수정 전', '수정 후', '테스트: 3짜리 2개의 합계는 6', '통과', '실패', '제안', '사진', '청구서', '메모', '승인하기 전에는 아무것도 바뀌지 않습니다.', '파일을 정리했습니다.', '파이 속에는 무엇이 들어가나요?', '사과, 계피, 설탕 약간이 들어갑니다.', '요리법.pdf', '“속: 얇게 썬 사과, 계피, 설탕 두 숟가락.”', '예시 PC 기준', '가벼운 버전', '전체 버전', '카탈로그 보기']
  };

  var lang, T;
  function setLang(value) {
    lang = APP[value] ? value : 'pt';
    T = {};
    APP_KEYS.forEach(function (k, i) { T[k] = APP[lang][i]; });
    OWN_KEYS.forEach(function (k, i) { T[k] = OWN[lang][i]; });
  }
  setLang(window.simplexityLang || 'pt');

  /* ---------- aspeto: cores do programa (escuro) e as do tema claro dele ---------- */
  var CSS = [
    '#appDemo{width:100%;min-width:0}',
    '.dm-wrap{width:100%;max-width:640px;margin:0 auto;min-width:0;container-type:inline-size;font-family:var(--font-sans,system-ui,sans-serif);text-align:left}',
    '.dm-app{--frame:#121316;--rail:#131314;--main:#131314;--foot:#0f1012;--line:#23262e;--card:#1b1c1f;--card2:#222327;--edge:rgba(255,255,255,.08);--edge2:rgba(255,255,255,.16);--tabs:#181a20;--tabline:#262932;--on:#252830;--t1:#e3e3e3;--t2:#c4c7c5;--t3:#a8a8a8;--t4:#8e939e;--cyan:#22d3ee;--violet:#a78bfa;--amber:#fbbf24;--green:#34d399;--blue:#60a5fa;--rose:#fb7185;--send:#e8eaed;--sendfg:#131314;',
    'display:flex;height:560px;overflow:hidden;background:var(--main);color:var(--t1);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow-lg,0 20px 50px -10px rgba(0,0,0,.35));font-size:13px;line-height:1.45;color-scheme:dark}',
    'html[data-theme="light"] .dm-app{--frame:#d9dee7;--rail:#d9dee7;--main:#e8edf4;--foot:#d9dee7;--line:#bcc4d1;--card:#fefeff;--card2:#f1f3f8;--edge:rgba(15,23,42,.13);--edge2:rgba(15,23,42,.26);--tabs:#fcfcfe;--tabline:#c1c5cc;--on:#d9dde5;--t1:#1f1f1f;--t2:#323332;--t3:#4a4a4a;--t4:#4c4f52;--cyan:#0d5966;--violet:#5b3d9e;--amber:#6a4a05;--green:#0a5c40;--blue:#0c549d;--rose:#aa2443;--send:#35373c;--sendfg:#fefeff;color-scheme:light}',
    '.dm-app *{box-sizing:border-box;margin:0;padding:0}',
    '.dm-app button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;line-height:inherit;min-height:0;min-width:0;text-transform:none;letter-spacing:normal}',
    '.dm-app [hidden]{display:none}',
    '.dm-app button:focus-visible,.dm-app canvas:focus-visible,.dm-app [role=tabpanel]:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}',
    '.dm-app svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.dm-rail{width:46px;flex:none;display:flex;flex-direction:column;align-items:center;gap:18px;padding:10px 0 12px;background:var(--rail);border-right:1px solid var(--line);color:var(--t4)}',
    '.dm-rail img{width:28px;height:28px;border-radius:50%;object-fit:cover}',
    '.dm-rail .dm-gear{margin-top:auto}',
    '.dm-main{flex:1;min-width:0;display:flex;flex-direction:column}',
    '.dm-head{flex:none;height:48px;display:flex;align-items:center;gap:8px;padding:0 10px;background:var(--frame);border-bottom:1px solid var(--line)}',
    '.dm-tabs{display:flex;gap:3px;padding:3px;background:var(--tabs);border:1px solid var(--tabline);border-radius:12px;min-width:0}',
    '.dm-app .dm-tab{display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:9px;border:1px solid transparent;font-size:12px;font-weight:500;color:var(--t4);white-space:nowrap}',
    '.dm-app .dm-tab svg{width:14px;height:14px}',
    '.dm-app .dm-tab:hover{color:var(--t1)}',
    '.dm-app .dm-tab[aria-selected=true]{background:var(--on);color:var(--cyan);border-color:color-mix(in srgb,var(--cyan) 30%,transparent)}',
    '.dm-app .dm-tab[data-tab=chat][aria-selected=true]{color:var(--violet);border-color:color-mix(in srgb,var(--violet) 30%,transparent)}',
    '.dm-app .dm-tab[data-tab=hf][aria-selected=true]{color:var(--amber);border-color:color-mix(in srgb,var(--amber) 30%,transparent)}',
    '.dm-pill{margin-left:auto;display:flex;align-items:center;gap:6px;border:1px solid var(--tabline);border-radius:12px;padding:6px 10px;font-size:12px;white-space:nowrap}',
    '.dm-pill svg{width:13px;height:13px;color:var(--violet)}',
    '.dm-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;position:relative;scrollbar-width:thin;scrollbar-color:var(--edge2) transparent}',
    '.dm-bar{position:sticky;top:0;z-index:3;display:flex;justify-content:space-between;gap:8px;padding:8px 10px;background:var(--main)}',
    '.dm-app .dm-btn{display:inline-flex;align-items:center;gap:6px;min-height:30px;padding:4px 12px;border:1px solid var(--edge2);border-radius:999px;font-size:12px;font-weight:500;color:var(--t2)}',
    '.dm-app .dm-btn:hover{background:var(--card2);color:var(--t1)}',
    '.dm-app .dm-btn svg{width:13px;height:13px}',
    '.dm-app .dm-primary{background:#22d3ee;border-color:#22d3ee;color:#04141a;font-weight:600}',
    '.dm-app .dm-primary:hover{background:#67e8f9;color:#04141a}',
    '.dm-welcome{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px;text-align:center}',
    '.dm-logo{width:48px;height:48px;object-fit:contain;-webkit-mask-image:radial-gradient(closest-side,#000 72%,transparent);mask-image:radial-gradient(closest-side,#000 72%,transparent)}',
    '.dm-app .dm-h{margin-top:10px;font-size:22px;line-height:1.25;font-weight:600;letter-spacing:-.01em;color:var(--t1)}',
    '.dm-sub{margin-top:6px;max-width:400px;color:var(--t3)}',
    '.dm-cards{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;max-width:540px;margin-top:20px;text-align:left}',
    '.dm-app .dm-card{display:flex;align-items:center;gap:10px;padding:11px;border:1px solid var(--edge);border-radius:14px;background:var(--card);text-align:left;transition:border-color .2s,background .2s,transform .2s}',
    '.dm-app .dm-card:hover{border-color:var(--edge2);background:var(--card2);transform:translateY(-1px)}',
    '.dm-ic{flex:none;width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,currentColor 13%,transparent)}',
    '.dm-app .dm-ic svg{width:18px;height:18px}',
    '.dm-card b{display:block;font-size:13px;font-weight:500}',
    '.dm-card small{display:block;margin-top:2px;font-size:11.5px;line-height:1.3;color:var(--t3)}',
    '.dm-invite{display:flex;align-items:center;gap:7px;margin-top:16px;font-size:12px;color:var(--t4)}',
    '.dm-app .dm-invite svg{width:14px;height:14px;color:var(--cyan)}',
    '.dm-run{display:flex;flex-direction:column;gap:9px;padding:0 14px 14px}',
    '.dm-run>*{animation:dm-in .25s ease-out}',
    '@keyframes dm-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '.dm-user{align-self:flex-end;max-width:85%;padding:8px 12px;border-radius:16px 16px 4px 16px;background:#24314a}',
    'html[data-theme="light"] .dm-user{background:#d6e4fb}',
    '.dm-think{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--t4)}',
    '.dm-dots i{display:inline-block;width:4px;height:4px;margin-left:2px;border-radius:50%;background:currentColor;animation:dm-dot 1s infinite}',
    '.dm-dots i:nth-child(2){animation-delay:.15s}.dm-dots i:nth-child(3){animation-delay:.3s}',
    '.dm-think.dm-done .dm-dots{display:none}',
    '@keyframes dm-dot{50%{opacity:.2}}',
    '.dm-step{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--t3);min-width:0}',
    '.dm-step code{font:11.5px var(--font-mono,monospace);color:var(--t1);background:var(--card);border:1px solid var(--edge);border-radius:6px;padding:0 6px;overflow-wrap:anywhere}',
    '.dm-step svg{color:var(--green)}',
    '.dm-spin{width:12px;height:12px;margin:2px;flex:none;border-radius:50%;border:2px solid var(--edge2);border-top-color:var(--cyan);animation:dm-turn .7s linear infinite}',
    '@keyframes dm-turn{to{transform:rotate(360deg)}}',
    '.dm-answer{color:var(--t1)}',
    '.dm-box{border:1px solid var(--edge);border-radius:14px;background:var(--card);padding:10px;min-width:0}',
    '.dm-game{position:relative;padding:0;overflow:hidden;background:#0b1026;color:#e8edf6}',
    '.dm-game canvas{display:block;width:100%;height:200px;touch-action:none;border-radius:13px}',
    '.dm-hud{position:absolute;left:10px;right:10px;top:7px;display:flex;justify-content:space-between;font:600 12px var(--font-mono,monospace);pointer-events:none}',
    '.dm-over{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(5,8,20,.6);text-align:center;padding:10px}',
    '.dm-over strong{font-size:15px}.dm-over small{font-size:11.5px;color:#b9c2d8}',
    '.dm-explore{display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr);gap:10px}',
    '.dm-tree{font:12px var(--font-mono,monospace);list-style:none}',
    '.dm-app .dm-tree li{padding:2px 6px;border-radius:6px;color:var(--t3);border:1px solid transparent;overflow-wrap:anywhere}',
    '.dm-app .dm-tree .dm-sub1{padding-left:18px}',
    '.dm-app .dm-tree .dm-hit{background:color-mix(in srgb,var(--cyan) 15%,transparent);border-color:var(--cyan);color:var(--t1)}',
    '.dm-points{display:flex;flex-direction:column;gap:9px;padding-left:16px}',
    '.dm-app .dm-link{display:inline;font:11.5px var(--font-mono,monospace);color:var(--cyan);text-decoration:underline;text-underline-offset:2px}',
    '.dm-seg{display:inline-flex;gap:3px;margin-bottom:8px}',
    '.dm-app .dm-seg button{padding:2px 10px;border-radius:999px;font-size:11.5px;color:var(--t4);border:1px solid var(--edge)}',
    '.dm-app .dm-seg button[aria-pressed=true]{background:var(--on);color:var(--t1);border-color:var(--edge2)}',
    '.dm-code{font:12px/1.7 var(--font-mono,monospace);white-space:pre-wrap;overflow-wrap:anywhere;color:var(--t2)}',
    '.dm-code span{display:block;padding:0 6px;border-radius:5px}',
    '.dm-code .dm-bad{background:color-mix(in srgb,var(--rose) 18%,transparent)}',
    '.dm-code .dm-good{background:color-mix(in srgb,var(--green) 18%,transparent)}',
    '.dm-test{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:12px;color:var(--rose)}',
    '.dm-test.dm-ok{color:var(--green)}',
    '.dm-test b{margin-left:auto;white-space:nowrap}',
    '.dm-files{display:flex;flex-wrap:wrap;gap:6px;min-height:28px}',
    '.dm-file{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border:1px solid var(--edge2);border-radius:8px;background:var(--card2);font:11.5px var(--font-mono,monospace);white-space:nowrap}',
    '.dm-app .dm-file svg{width:12px;height:12px;color:var(--t4)}',
    '.dm-dirs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}',
    '.dm-dir{border:1px dashed var(--edge2);border-radius:10px;padding:7px;min-height:88px}',
    '.dm-dir h4{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--green);margin-bottom:6px;overflow-wrap:anywhere}',
    '.dm-dir .dm-files{flex-direction:column;align-items:flex-start;gap:4px}',
    '.dm-approve{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:12px;color:var(--t3)}',
    '.dm-approve .dm-btn{margin-left:auto}',
    '.dm-view{padding:12px 14px;display:flex;flex-direction:column;gap:10px}',
    '.dm-app .dm-cite{font-size:10.5px;font-weight:700;padding:0 6px;margin-left:4px;border-radius:6px;color:var(--violet);border:1px solid color-mix(in srgb,var(--violet) 40%,transparent);vertical-align:2px}',
    '.dm-quote{border-left:3px solid var(--violet);font-size:12px;color:var(--t3)}',
    '.dm-quote b{display:block;color:var(--t1);font:600 11.5px var(--font-mono,monospace);margin-bottom:3px}',
    '.dm-ai{display:flex;align-items:center;gap:10px}',
    '.dm-ai div{min-width:0;flex:1}.dm-ai b{display:block;font-weight:600}.dm-ai small{color:var(--t3);font-size:11.5px}',
    '.dm-badge{flex:none;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:600;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);border:1px solid color-mix(in srgb,var(--c) 34%,transparent)}',
    '.dm-compose{flex:none;margin:0 10px 8px;border:1px solid var(--edge2);border-radius:20px;background:var(--card);padding:9px 10px 7px}',
    '.dm-text{min-height:38px;max-height:38px;overflow:hidden;padding:0 4px;font-size:13px;line-height:19px}',
    '.dm-text.dm-empty{color:var(--t4)}',
    '.dm-caret{display:inline-block;width:1.5px;height:14px;background:var(--cyan);vertical-align:-2px;margin-left:1px}',
    '.dm-tools{display:flex;align-items:center;gap:8px;margin-top:5px;color:var(--t4);font-size:12px;white-space:nowrap;min-width:0}',
    '.dm-model{display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden}',
    '.dm-dot{flex:none;width:7px;height:7px;border-radius:50%;background:#34d399}',
    '.dm-app .dm-web{display:flex;align-items:center;gap:5px;height:28px;padding:0 9px;border-radius:999px}',
    '.dm-app .dm-web[aria-pressed=true]{background:rgba(59,130,246,.15);color:var(--blue)}',
    '.dm-app .dm-web svg{width:14px;height:14px}',
    '.dm-turbo{display:flex;align-items:center;gap:4px;color:var(--amber)}',
    '.dm-app .dm-turbo svg{width:14px;height:14px}',
    '.dm-right{margin-left:auto;display:flex;align-items:center;gap:10px}',
    '.dm-send{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--send);color:var(--sendfg)}',
    '.dm-foot{flex:none;height:26px;display:flex;align-items:center;gap:7px;padding:0 10px;background:var(--foot);border-top:1px solid var(--line);font:10.5px var(--font-mono,monospace);color:var(--t4);white-space:nowrap}',
    '.dm-foot .dm-status{overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '.dm-foot .dm-online{margin-left:auto;color:var(--green)}.dm-foot .dm-ver{color:var(--blue)}',
    '.dm-app .dm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.dm-cap{margin:10px 4px 0;text-align:center;font-size:12px;line-height:1.4;color:var(--text-muted,#888)}',
    '@container (max-width:520px){.dm-rail,.dm-pill,.dm-turbo,.dm-web span{display:none}.dm-head{padding:0 6px;justify-content:center}.dm-app .dm-tab{padding:5px 8px}.dm-app .dm-tab svg{display:none}.dm-cards{grid-template-columns:1fr;gap:6px;margin-top:12px}.dm-app .dm-card{padding:8px}.dm-app .dm-h{font-size:19px;margin-top:6px}.dm-logo{width:36px;height:36px}.dm-explore{grid-template-columns:1fr}.dm-tree{display:flex;flex-wrap:wrap;gap:2px}.dm-app .dm-tree .dm-sub1{padding-left:6px}.dm-dirs{gap:5px}.dm-dir{padding:5px}.dm-file{font-size:10px;padding:2px 4px;gap:3px}.dm-app .dm-dir .dm-file svg{display:none}.dm-welcome .dm-sub{display:none}.dm-dir h4{font-size:11px}.dm-app .dm-dir h4 svg{display:none}.dm-invite{margin-top:10px}}',
    '@media (prefers-reduced-motion:reduce){.dm-app *{animation:none!important;transition:none!important}}'
  ].join('\n');

  /* ---------- ícones (traços ao estilo do programa) ---------- */
  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    edit: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.4 2.6a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plug: '<path d="M12 22v-5M9 8V2M15 8V2M6 8h12v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4H8M2 14h2M20 14h2M9 13v2M15 13v2"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    layout: '<rect x="3" y="3" width="18" height="7" rx="1"/><rect x="3" y="14" width="9" height="7" rx="1"/><rect x="16" y="14" width="5" height="7" rx="1"/>',
    fsearch: '<path d="M11 20H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4l2 2h10a2 2 0 0 1 2 2v3"/><circle cx="17" cy="17" r="3"/><path d="m21 21-1.9-1.9"/>',
    bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M12 11v9M9 6a3 3 0 0 1 6 0M8 13H3M21 13h-5M8 9 4 6M16 9l4-3M8 17l-4 3M16 17l4 3"/>',
    ftree: '<rect x="14" y="3" width="7" height="6" rx="1"/><rect x="14" y="15" width="7" height="6" rx="1"/><path d="M3 3v13a2 2 0 0 0 2 2h9M3 6h11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
    zap: '<path d="M13 2 3 14h8l-1 8 10-12h-8z"/>',
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    again: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h6"/>',
    bulb: '<path d="M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.4-2.5A6 6 0 1 0 6 8c0 1.3.5 2.5 1.6 3.5.7.8 1.2 1.5 1.4 2.5"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>'; }

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }
  function button(cls, html, onClick) {
    var b = el('button', cls, html);
    b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    return b;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  var LOGO = '<img src="assets/simplexity-logo-96.webp" alt="" width="48" height="48" onerror="this.onerror=null;this.src=\'assets/simplexity-logo.jpg\'">';

  /* ---------- relógio: só anda com a demonstração à vista ---------- */
  var reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var onScreen = true;
  function visible() { return onScreen && !document.hidden; }

  /* ---------- estado ---------- */
  var tab = 'work';
  var run = null;        // demonstração em curso: { id, t, widget, ... }
  var timer = 0;
  var webOn = true;
  var els = {};

  /* ---------- resultados (guardam o seu estado; relabel() troca a língua) ---------- */
  function gameWidget() {
    var box = el('div', 'dm-box dm-game');
    var canvas = el('canvas');
    canvas.tabIndex = 0;
    var hud = el('div', 'dm-hud', '<span class="dm-pts"></span><span class="dm-time"></span>');
    var over = el('div', 'dm-over');
    var head = el('strong');
    var start = button('dm-btn dm-primary', '', play);
    var how = el('small');
    over.appendChild(head); over.appendChild(start); over.appendChild(how);
    box.appendChild(canvas); box.appendChild(hud); box.appendChild(over);

    var ctx = canvas.getContext('2d');
    var W = 400, H = 200, ratio = 1;
    var x = 200, stars = [], points = 0, left = 20, mode = 'idle', raf = 0, last = 0, spawn = 0, held = 0, pops = [];
    var sky = [];
    for (var i = 0; i < 40; i++) sky.push([(i * 97) % 101 / 101, (i * 53) % 89 / 89, i % 3 ? 1 : 2]);

    function texts() {
      hud.firstChild.textContent = T.points + ' ' + points;
      hud.lastChild.textContent = T.time + ' ' + Math.ceil(left);
      hud.hidden = mode === 'idle';
      head.textContent = mode === 'over' ? T.over + ' ' + points : '';
      head.hidden = mode !== 'over';
      start.textContent = mode === 'over' ? T.replay : T.play;
      how.textContent = T.how;
      canvas.setAttribute('aria-label', T.canvas);
      canvas.setAttribute('role', 'img');
      over.hidden = mode === 'play';
    }
    function size() {
      var w = canvas.clientWidth || 400;
      ratio = window.devicePixelRatio || 1;
      x = x / W * w;
      W = w; H = canvas.clientHeight || 200;
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      draw();
    }
    function star(cx, cy, r, rot) {
      ctx.beginPath();
      for (var k = 0; k < 10; k++) {
        var a = rot + k * Math.PI / 5, d = k % 2 ? r * 0.45 : r;
        ctx.lineTo(cx + Math.sin(a) * d, cy - Math.cos(a) * d);
      }
      ctx.closePath();
      ctx.fill();
    }
    function draw() {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      var g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0b1026'); g.addColorStop(1, '#1d1b46');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      sky.forEach(function (s) { ctx.fillRect(s[0] * W, s[1] * H, s[2], s[2]); });
      ctx.fillStyle = '#fcd34d';
      stars.forEach(function (s) { star(s.x, s.y, 10, s.y / 30); });
      pops.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, p.life * 2);
        ctx.fillStyle = '#67e8f9';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('+1', p.x - 8, H - 34 - (0.5 - p.life) * 40);
        ctx.globalAlpha = 1;
      });
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(x - 30, H - 24); ctx.lineTo(x + 30, H - 24);
      ctx.lineTo(x + 20, H - 8); ctx.lineTo(x - 20, H - 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a5f3fc';
      ctx.fillRect(x - 33, H - 27, 66, 4);
    }
    function frame(now) {
      raf = 0;
      if (mode !== 'play') return;
      if (!visible() || !box.isConnected) { last = 0; return; }
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      left -= dt;
      spawn -= dt;
      x = Math.max(32, Math.min(W - 32, x + held * 320 * dt));
      if (spawn <= 0) {
        stars.push({ x: 18 + Math.random() * (W - 36), y: -10, v: 70 + Math.random() * 60 });
        spawn = 0.55;
      }
      stars = stars.filter(function (s) {
        s.y += s.v * dt;
        if (s.y > H - 32 && s.y < H - 10 && Math.abs(s.x - x) < 38) {
          points++;
          pops.push({ x: s.x, life: 0.5 });
          return false;
        }
        return s.y < H + 12;
      });
      pops = pops.filter(function (p) { return (p.life -= dt) > 0; });
      if (left <= 0) { left = 0; mode = 'over'; stars = []; pops = []; }
      draw();
      texts();
      if (mode === 'play') raf = requestAnimationFrame(frame);
      else { say(T.over + ' ' + points); start.focus({ preventScroll: true }); }
    }
    function resume() {
      if (mode === 'play' && !raf && visible()) { last = 0; raf = requestAnimationFrame(frame); }
    }
    function play() {
      points = 0; left = 20; stars = []; pops = []; spawn = 0; x = W / 2; held = 0;
      mode = 'play';
      texts();
      canvas.focus({ preventScroll: true });
      resume();
    }
    function point(e) {
      if (mode !== 'play') return;
      var r = canvas.getBoundingClientRect();
      x = Math.max(32, Math.min(W - 32, (e.clientX - r.left) / r.width * W));
    }
    canvas.addEventListener('pointermove', point);
    canvas.addEventListener('pointerdown', point);
    canvas.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') held = -1;
      else if (e.key === 'ArrowRight') held = 1;
      else return;
      e.preventDefault();
    });
    canvas.addEventListener('keyup', function (e) {
      if ((e.key === 'ArrowLeft' && held < 0) || (e.key === 'ArrowRight' && held > 0)) held = 0;
    });
    canvas.addEventListener('blur', function () { held = 0; });

    var observer = window.ResizeObserver ? new ResizeObserver(function () {
      if (box.isConnected && canvas.clientWidth && canvas.clientWidth !== W) size();
    }) : null;
    if (observer) observer.observe(canvas);

    return {
      el: box,
      mounted: function () { size(); texts(); resume(); },
      relabel: texts,
      resume: resume,
      destroy: function () { mode = 'idle'; if (raf) cancelAnimationFrame(raf); raf = 0; if (observer) observer.disconnect(); }
    };
  }

  function exploreWidget() {
    var box = el('div', 'dm-box dm-explore');
    var tree = el('ul', 'dm-tree');
    var list = [['index.html'], ['styles.css'], ['README.md'], ['src/'], ['app.js', 1], ['tasks.js', 1], ['storage.js', 1]];
    var rows = {};
    list.forEach(function (f) {
      var li = el('li', f[1] ? 'dm-sub1' : '', f[0]);
      rows[f[0]] = li;
      tree.appendChild(li);
    });
    var points = el('ul', 'dm-points');
    var hit = null;
    function link(name) {
      return '<button type="button" class="dm-link" data-file="' + name + '">' + name + '</button>';
    }
    function mark() {
      Object.keys(rows).forEach(function (k) { rows[k].classList.toggle('dm-hit', k === hit); });
    }
    function texts() {
      points.innerHTML = '<li>' + esc(T.p1) + ' ' + link('index.html') + '</li>' +
        '<li>' + esc(T.p2) + ' ' + link('app.js') + ' ' + link('tasks.js') + '</li>' +
        '<li>' + esc(T.p3) + ' ' + link('storage.js') + '</li>';
    }
    points.addEventListener('click', function (e) {
      var b = e.target.closest('[data-file]');
      if (b) { hit = b.getAttribute('data-file'); mark(); }
    });
    box.appendChild(tree);
    box.appendChild(points);
    texts();
    return { el: box, relabel: texts };
  }

  function fixWidget() {
    var box = el('div', 'dm-box');
    var seg = el('div', 'dm-seg');
    var before = button('', '', function () { show(false); });
    var after = button('', '', function () { show(true); });
    seg.appendChild(before); seg.appendChild(after);
    var code = el('div', 'dm-code');
    var test = el('div', 'dm-test');
    var fixed = reduced.matches, wait = 0;
    box.appendChild(seg); box.appendChild(code); box.appendChild(test);
    function paint() {
      before.textContent = T.before; after.textContent = T.after;
      before.setAttribute('aria-pressed', String(!fixed));
      after.setAttribute('aria-pressed', String(fixed));
      code.innerHTML = '<span>function total(items) {</span><span>  return items.reduce((sum, i) =&gt;</span>' +
        (fixed ? '<span class="dm-good">+     sum + i.price * i.qty, 0);</span>' : '<span class="dm-bad">-     sum + i.price, 0);</span>') +
        '<span>}</span>';
      test.className = 'dm-test' + (fixed ? ' dm-ok' : '');
      test.innerHTML = (fixed ? icon('check') : '<span aria-hidden="true">✕</span>') + '<span>' + esc(T.test) + '</span><b>' + esc(fixed ? T.pass : T.fail) + '</b>';
    }
    function show(value) { clearTimeout(wait); fixed = value; paint(); }
    paint();
    if (!fixed) wait = setTimeout(function () { show(true); }, 1600);
    return { el: box, relabel: paint, destroy: function () { clearTimeout(wait); } };
  }

  function organizeWidget(onDone) {
    var box = el('div', 'dm-box');
    var names = ['IMG_01.jpg', 'invoice-01.pdf', 'notes.txt', 'IMG_02.jpg', 'ideas.txt', 'invoice-02.pdf'];
    var into = [0, 1, 2, 0, 2, 1];
    var loose = el('div', 'dm-files');
    var chips = names.map(function (n) {
      var chip = el('span', 'dm-file', icon('file') + n);
      loose.appendChild(chip);
      return chip;
    });
    var dirs = el('div', 'dm-dirs');
    var folders = ['photos', 'bills', 'notes'].map(function () {
      var d = el('div', 'dm-dir', '<h4></h4><div class="dm-files"></div>');
      dirs.appendChild(d);
      return d;
    });
    var foot = el('div', 'dm-approve');
    var note = el('span');
    var ok = button('dm-btn dm-primary', '', approve);
    foot.appendChild(note); foot.appendChild(ok);
    var done = false;
    box.appendChild(loose); box.appendChild(dirs); box.appendChild(foot);

    function texts() {
      ['photos', 'bills', 'notes'].forEach(function (k, i) {
        folders[i].firstChild.innerHTML = icon('folder') + esc(T[k]);
      });
      note.textContent = done ? T.moved : T.proposal + ': ' + T.nothing;
      ok.innerHTML = icon('check') + esc(T.approve);
      ok.hidden = done;
    }
    function approve() {
      if (done) return;
      done = true;
      var from = chips.map(function (c) { return c.getBoundingClientRect(); });
      chips.forEach(function (c, i) { folders[into[i]].lastChild.appendChild(c); });
      loose.hidden = true;
      texts();
      if (!reduced.matches) {
        chips.forEach(function (c, i) {
          var to = c.getBoundingClientRect();
          if (c.animate) {
            c.animate([{ transform: 'translate(' + (from[i].left - to.left) + 'px,' + (from[i].top - to.top) + 'px)' }, { transform: 'none' }],
              { duration: 650, delay: i * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
          }
        });
      }
      onDone();
    }
    texts();
    return { el: box, relabel: texts };
  }

  /* ---------- demonstrações: o que acontece e quando (ms) ---------- */
  var TYPE_FROM = 300, SEND = 2600, THINK = 2900;
  var DEMOS = {
    build: { prompt: 'promptBuild', answer: 'aBuild', make: gameWidget, steps: [['write', 'game.html'], ['write', 'game.js'], ['check', 'game.js']] },
    explore: { prompt: 'promptExplore', answer: 'aExplore', make: exploreWidget, steps: [['read', 'README.md'], ['read', 'src/app.js'], ['read', 'src/storage.js']] },
    fix: { prompt: 'promptFix', answer: 'aFix', make: fixWidget, steps: [['read', 'cart.js'], ['write', 'cart.js'], ['check', 'cart.test.js']] },
    org: { prompt: 'promptOrg', answer: 'aOrg', make: organizeWidget, steps: [['read', 'IMG_01.jpg …'], ['read', 'invoice-01.pdf …']] },
    chat: { prompt: 'chatQ', steps: [] }
  };
  var VERB = { read: ['reading', 'read'], write: ['writing', 'written'], check: ['checking', 'checked'] };
  var STEP_FROM = 4200, STEP_LEN = 1500;

  function timing(id) {
    if (id === 'chat') return { type: 1, send: 200, think: 500, answer: 2200, end: 2400 };
    var n = DEMOS[id].steps.length;
    var answer = STEP_FROM + n * STEP_LEN + 200;
    return { type: TYPE_FROM, send: SEND, think: THINK, answer: answer, end: answer + 800 };
  }

  function say(text) { els.live.textContent = text; }

  function stopClock() { if (timer) clearInterval(timer); timer = 0; }
  function startClock() {
    if (timer || !run || run.done || !visible()) return;
    var last = Date.now();
    timer = setInterval(function () {
      var now = Date.now();
      run.t += Math.min(now - last, 250);
      last = now;
      advance();
    }, 50);
  }

  function dropRun() {
    stopClock();
    if (run && run.widget && run.widget.destroy) run.widget.destroy();
    run = null;
  }

  function startDemo(id) {
    dropRun();
    run = { id: id, t: reduced.matches ? timing(id).end : 0, widget: null, done: false, at: timing(id) };
    render();
    advance();
    startClock();
  }

  // Escreve no ecrã o que já devia ter acontecido aos run.t milissegundos. Pode chamar-se as vezes que se quiser.
  function advance() {
    if (!run || !run.nodes) return;
    var t = run.t, at = run.at, demo = DEMOS[run.id], n = run.nodes;
    var prompt = T[demo.prompt];
    var sent = t >= at.send;
    var chars = Math.floor(prompt.length * Math.max(0, Math.min(1, (t - at.type) / (at.send - at.type - 300))));
    var typed = sent ? '' : prompt.slice(0, chars);
    setComposer(typed, !sent && t >= at.type);

    var grew = false;
    function show(node, when) {
      if (node && node.hidden && t >= when) { node.hidden = false; grew = true; }
    }
    show(n.user, at.send);
    show(n.think, at.think);
    n.think.classList.toggle('dm-done', t >= (demo.steps.length ? STEP_FROM : at.answer));
    n.steps.forEach(function (node, i) {
      var from = STEP_FROM + i * STEP_LEN;
      show(node, from);
      if (t < from) return;
      var state = t >= from + STEP_LEN - 200 ? 1 : 0;
      if (node.dataset.state !== String(state)) {
        node.dataset.state = String(state);
        var step = demo.steps[i];
        node.innerHTML = (state ? icon('check') : '<span class="dm-spin" aria-hidden="true"></span>') +
          '<span>' + esc(T[VERB[step[0]][state]]) + '</span><code>' + step[1] + '</code>';
      }
    });
    show(n.answer, at.answer);
    if (t >= at.answer && demo.make && !run.widget) {
      run.widget = demo.make(function () {
        run.approved = true;
        n.answer.textContent = T.aOrgDone;
        say(T.aOrgDone);
        n.again.focus({ preventScroll: true });
      });
      n.result.appendChild(run.widget.el);
      n.result.hidden = false;
      if (run.widget.mounted) run.widget.mounted();
      grew = true;
    }
    if (grew) els.body.scrollTop = els.body.scrollHeight;
    if (t >= at.end && !run.done) {
      run.done = true;
      stopClock();
      say(n.answerText);
      els.body.scrollTop = els.body.scrollHeight;
    }
  }

  function setComposer(text, typing) {
    var box = els.text;
    if (text || typing) {
      box.className = 'dm-text';
      box.textContent = text;
      box.appendChild(el('span', 'dm-caret'));
      box.scrollTop = box.scrollHeight;
    } else {
      box.className = 'dm-text dm-empty';
      box.textContent = T.placeholder;
    }
  }

  /* ---------- vistas ---------- */
  function backToStart() {
    var id = run && run.id;
    dropRun();
    tab = 'work';
    render();
    var card = els.body.querySelector('[data-demo="' + id + '"]');
    (card || els.tabs[0]).focus({ preventScroll: true });
  }

  function viewWelcome() {
    var view = el('div', 'dm-welcome');
    view.innerHTML = LOGO.replace('<img', '<img class="dm-logo"') +
      '<div class="dm-h">' + esc(T.title) + '</div><p class="dm-sub">' + esc(T.ready) + '</p>';
    var cards = el('div', 'dm-cards');
    [['build', 'layout', 'cyan'], ['explore', 'fsearch', 'violet'], ['fix', 'bug', 'amber'], ['org', 'ftree', 'green']].forEach(function (c) {
      var card = button('dm-card', '<span class="dm-ic" style="color:var(--' + c[2] + ')">' + icon(c[1]) + '</span><span><b>' +
        esc(T[c[0]]) + '</b><small>' + esc(T[c[0] + 'D']) + '</small></span>', function () {
          startDemo(c[0]);
          if (run.nodes) run.nodes.back.focus({ preventScroll: true });
        });
      card.setAttribute('data-demo', c[0]);
      cards.appendChild(card);
    });
    view.appendChild(cards);
    view.appendChild(el('p', 'dm-invite', icon('bulb') + '<span>' + esc(T.hint) + '</span>'));
    return view;
  }

  function viewRun() {
    var demo = DEMOS[run.id];
    var view = el('div');
    var bar = el('div', 'dm-bar');
    var back = button('dm-btn', icon('back') + esc(T.back), backToStart);
    var again = button('dm-btn', icon('again') + esc(T.again), function () {
      startDemo(run.id);
      run.nodes.again.focus({ preventScroll: true });
    });
    back.setAttribute('data-act', 'back');
    again.setAttribute('data-act', 'again');
    bar.appendChild(back); bar.appendChild(again);
    var list = el('div', 'dm-run');
    function hidden(node) { node.hidden = true; list.appendChild(node); return node; }
    var nodes = { back: back, again: again };
    nodes.user = hidden(el('div', 'dm-user', esc(T[demo.prompt])));
    nodes.think = hidden(el('div', 'dm-think', esc(T.thinking) + '<span class="dm-dots" aria-hidden="true"><i></i><i></i><i></i></span>'));
    nodes.steps = demo.steps.map(function () { return hidden(el('div', 'dm-step')); });
    if (run.id === 'chat') {
      nodes.answerText = T.chatA;
      var answer = el('div', 'dm-answer', esc(T.chatA));
      var quote = el('div', 'dm-box dm-quote', '<b>' + esc(T.doc) + '</b>' + esc(T.quote));
      quote.hidden = !run.quoteOpen;
      var cite = button('dm-cite', '1', function () {
        run.quoteOpen = quote.hidden;
        quote.hidden = !quote.hidden;
        cite.setAttribute('aria-expanded', String(!quote.hidden));
        els.body.scrollTop = els.body.scrollHeight;
      });
      cite.setAttribute('aria-label', T.doc);
      cite.setAttribute('aria-expanded', String(!quote.hidden));
      answer.appendChild(cite);
      var wrap = el('div');
      wrap.appendChild(answer);
      wrap.appendChild(quote);
      quote.style.marginTop = '10px';
      nodes.answer = hidden(wrap);
      nodes.result = el('div');
    } else {
      nodes.answerText = run.approved ? T.aOrgDone : T[demo.answer];
      nodes.answer = hidden(el('div', 'dm-answer', esc(nodes.answerText)));
      nodes.result = hidden(el('div'));
      if (run.widget) {
        nodes.result.appendChild(run.widget.el);
        nodes.result.hidden = false;
        run.widget.relabel();
      }
    }
    run.nodes = nodes;
    view.appendChild(bar);
    view.appendChild(list);
    return view;
  }

  function viewHuggingFace() {
    var view = el('div');
    var bar = el('div', 'dm-bar');
    bar.appendChild(button('dm-btn', icon('back') + esc(T.back), function () {
      selectTab('work');
      els.tabs[0].focus({ preventScroll: true });
    }));
    var list = el('div', 'dm-view');
    list.appendChild(el('p', 'dm-sub', esc(T.hfTitle)));
    [['Gemma 4 E4B', T.light, T.fitGood, 'green'], ['Qwen 4', T.light, T.fitSlow, 'amber'], ['Qwen 4', T.full, T.fitNo, 'rose']].forEach(function (m) {
      list.appendChild(el('div', 'dm-box dm-ai', '<span aria-hidden="true" style="font-size:20px">🤗</span><div><b>' + m[0] + '</b><small>' + esc(m[1]) +
        '</small></div><span class="dm-badge" style="--c:var(--' + m[3] + ')">' + esc(m[2]) + '</span>'));
    });
    var go = button('dm-btn dm-primary', esc(T.catalog), function () {
      document.dispatchEvent(new CustomEvent('simplexity:navigate', { detail: 'modelos' }));
    });
    go.setAttribute('data-act', 'catalog');
    go.style.alignSelf = 'center';
    list.appendChild(go);
    view.appendChild(bar);
    view.appendChild(list);
    return view;
  }

  function render() {
    els.tabs.forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on) els.body.setAttribute('aria-labelledby', b.id);
    });
    els.body.textContent = '';
    if (run) run.nodes = null;
    els.body.appendChild(tab === 'hf' ? viewHuggingFace() : run ? viewRun() : viewWelcome());
    els.body.scrollTop = 0;
    setComposer('', false);
  }

  function selectTab(id) {
    if (id === tab && !(id === 'work' && run)) return;
    dropRun();
    tab = id;
    if (id === 'chat') startDemo('chat');
    else render();
  }

  /* ---------- moldura ---------- */
  function build() {
    var focused = root.contains(document.activeElement) ? document.activeElement : null;
    var key = focused && (focused.getAttribute('data-tab') ? '[data-tab="' + focused.getAttribute('data-tab') + '"]'
      : focused.getAttribute('data-demo') ? '[data-demo="' + focused.getAttribute('data-demo') + '"]'
        : focused.getAttribute('data-act') ? '[data-act="' + focused.getAttribute('data-act') + '"]' : null);

    var wrap = el('div', 'dm-wrap');
    var app = el('div', 'dm-app');
    app.setAttribute('role', 'group');
    app.setAttribute('aria-label', T.win);
    app.setAttribute('lang', lang);
    var rail = el('div', 'dm-rail', LOGO + icon('search') + icon('edit') + icon('clock') + icon('plug') + icon('folder') + icon('folder') + icon('msg') +
      '<span class="dm-gear">' + icon('gear') + '</span>');
    rail.setAttribute('aria-hidden', 'true');
    var main = el('div', 'dm-main');

    var head = el('div', 'dm-head');
    var list = el('div', 'dm-tabs');
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', T.tabs);
    els.tabs = [['work', icon('bot'), T.work], ['chat', icon('msg'), T.chat], ['hf', '<span aria-hidden="true">🤗</span>', 'Hugging Face']].map(function (d) {
      var b = button('dm-tab', d[1] + '<span>' + esc(d[2]) + '</span>', function () { selectTab(d[0]); });
      b.id = 'dm-tab-' + d[0];
      b.setAttribute('role', 'tab');
      b.setAttribute('data-tab', d[0]);
      b.setAttribute('aria-controls', 'dm-panel');
      list.appendChild(b);
      return b;
    });
    list.addEventListener('keydown', function (e) {
      var i = els.tabs.indexOf(document.activeElement);
      if (i < 0) return;
      var to = e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowLeft' ? (i + 2) % 3 : e.key === 'Home' ? 0 : e.key === 'End' ? 2 : -1;
      if (to < 0) return;
      e.preventDefault();
      els.tabs[to].focus();
      selectTab(els.tabs[to].getAttribute('data-tab'));
    });
    head.appendChild(list);
    var pill = el('span', 'dm-pill', icon('msg') + esc(T.newChat));
    pill.setAttribute('aria-hidden', 'true');
    head.appendChild(pill);

    els.body = el('div', 'dm-body');
    els.body.id = 'dm-panel';
    els.body.setAttribute('role', 'tabpanel');
    els.body.tabIndex = 0;

    var compose = el('div', 'dm-compose');
    els.text = el('div', 'dm-text');
    els.text.setAttribute('aria-hidden', 'true');
    var tools = el('div', 'dm-tools');
    var plus = el('span', '', icon('plus'));
    var model = el('span', 'dm-model', '<span class="dm-dot"></span>Gemma 4 E4B');
    var web = button('dm-web', icon('globe') + '<span>' + esc(T.web) + '</span>', function () {
      webOn = !webOn;
      web.setAttribute('aria-pressed', String(webOn));
    });
    web.setAttribute('aria-pressed', String(webOn));
    web.setAttribute('aria-label', T.web);
    web.setAttribute('data-act', 'web');
    var right = el('span', 'dm-right', icon('mic') + '<span class="dm-turbo">' + icon('zap') + 'Turbo</span><span class="dm-send">' + icon('up') + '</span>');
    plus.setAttribute('aria-hidden', 'true');
    right.setAttribute('aria-hidden', 'true');
    tools.appendChild(plus); tools.appendChild(model); tools.appendChild(web); tools.appendChild(right);
    compose.appendChild(els.text);
    compose.appendChild(tools);

    var foot = el('div', 'dm-foot', '<span class="dm-dot"></span><span class="dm-status">' + esc(T.status) +
      '</span><span class="dm-online">Online</span><span class="dm-ver">v0.1.1</span>');

    els.live = el('div', 'dm-sr');
    els.live.setAttribute('aria-live', 'polite');

    main.appendChild(head);
    main.appendChild(els.body);
    main.appendChild(compose);
    main.appendChild(foot);
    main.appendChild(els.live);
    app.appendChild(rail);
    app.appendChild(main);
    wrap.appendChild(app);
    wrap.appendChild(el('p', 'dm-cap', esc(T.cap)));
    root.textContent = '';
    root.appendChild(wrap);

    render();
    advance();
    if (key) {
      var again = root.querySelector(key);
      if (again && !again.hidden) again.focus({ preventScroll: true });
    }
  }

  try {
    var style = el('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    build();

    document.addEventListener('simplexity:lang', function (e) {
      setLang(e.detail || window.simplexityLang);
      build();
    });
    function wake() {
      if (visible()) {
        startClock();
        if (run && run.widget && run.widget.resume) run.widget.resume();
      } else stopClock();
    }
    document.addEventListener('visibilitychange', wake);
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        onScreen = entries[entries.length - 1].isIntersecting;
        wake();
      }).observe(root);
    }
  } catch (err) {
    root.textContent = '';
  }
})();
