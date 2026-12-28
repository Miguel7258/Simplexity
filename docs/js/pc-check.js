/* «O teu PC aguenta?» — monta-se em #pcCheck. */
(function () {
  'use strict';

  /* ---- Regra: porta fiel de fitModel/modelGb (src/utils/hfFit.ts) ---- */
  var CONTEXT_GB = 1.5;
  var SYSTEM_GB = 6;
  var GB_PER_BILLION = 0.62;

  function modelGb(model) {
    if (model.total_gb && model.total_gb > 0) return model.total_gb;
    var match = /(\d+(?:\.\d+)?)\s*([BM])/i.exec(model.params || '');
    if (!match) return null;
    var billions = Number(match[1]) / (match[2].toUpperCase() === 'M' ? 1000 : 1);
    return billions * GB_PER_BILLION;
  }

  function fitModel(model, pc) {
    var gb = modelGb(model);
    var vram = (pc && pc.vram_gb) || 0;
    var ram = (pc && pc.ram_gb) || 0;
    if (gb === null || (!vram && !ram)) return null;
    var need = gb + CONTEXT_GB;
    if (need <= vram) return 'good';
    if (!ram) return null;
    if (need > vram + Math.max(0, ram - SYSTEM_GB)) return 'no';
    if (vram && (model.moe || need <= vram * 1.1)) return 'good';
    return 'slow';
  }

  var MODELS = [
    { id: 'e4b', name: 'Gemma 4 E4B', total_gb: 5, moe: false },
    { id: 'm9', name: null, total_gb: 5.6, moe: false },
    { id: 'g26', name: 'Gemma 4 26B MoE', total_gb: 16, moe: true },
    { id: 'qwen', name: 'Qwen 4 35B MoE', total_gb: 21, moe: true, disk: 13 }
  ];
  var GPUS = ['nvidia', 'nvidia_old', 'amd', 'intel', 'none'];
  var VRAM = [4, 6, 8, 12, 16, 24];
  var RAM = [8, 16, 32, 64];

  /* Veredicto de cada IA para uma escolha {gpu, vram, ram}. */
  function check(choice) {
    var vram = choice.gpu === 'none' ? 0 : choice.vram;
    var pc = { vram_gb: vram, ram_gb: choice.ram };
    var free = Math.max(0, choice.ram - SYSTEM_GB);
    var list = MODELS.map(function (m) {
      var need = m.total_gb + CONTEXT_GB;
      var fit = fitModel(m, pc);
      var why;
      if (fit === 'no') why = 'no';
      else if (need <= vram) why = 'fits';
      else if (!vram) why = 'cpu';
      else if (fit === 'slow') why = 'slow';
      else why = m.moe ? 'split' : 'over';
      var inGpu = Math.min(need, vram);
      var inRam = Math.min(need - inGpu, free);
      return { model: m, fit: fit, why: why, need: need, avail: vram + free, inGpu: inGpu, inRam: inRam };
    });
    var by = {};
    list.forEach(function (r) { by[r.model.id] = r; });
    var best = ['qwen', 'g26', 'e4b', 'm9'].filter(function (id) { return by[id].fit === 'good'; })[0] ||
      ['e4b', 'm9', 'g26', 'qwen'].filter(function (id) { return by[id].fit === 'slow'; })[0] || null;
    var runs = !vram ? 'cpu' : choice.gpu === 'nvidia' ? 'cuda' : 'vulkan';
    var measured = choice.gpu === 'nvidia' && choice.vram === 8 && choice.ram === 32;
    return { list: list, best: best, runs: runs, vram: vram, measured: measured };
  }

  /* Do nome WebGL à marca. null = não dá para saber. */
  function guessGpu(renderer) {
    var s = String(renderer || '').toLowerCase().replace(/\((r|tm)\)/g, '').replace(/\s+/g, ' ');
    if (!s || /swiftshader|llvmpipe|basic render|software|virtual/.test(s)) return null;
    if (/nvidia|geforce|quadro/.test(s)) {
      if (/rtx|gtx ?16\d\d/.test(s)) return 'nvidia';
      if (/gtx|geforce (gt |mx|\d)|quadro|nvidia (gt |mx)/.test(s)) return 'nvidia_old';
      return null;
    }
    if (/intel/.test(s)) {
      if (/arc (pro )?[ab]\d{3}(?!\d)/.test(s)) return 'intel';
      return /uhd|iris|hd graphics|arc|intel graphics/.test(s) ? 'none' : null;
    }
    if (/amd|radeon/.test(s)) {
      if (/radeon (rx ?\d{3,4}|rx vega ?(56|64)(?!\d)|vii|pro w\d)/.test(s)) return 'amd';
      return /radeon (vega ?\d+ )?graphics|radeon \d{3}m|rx vega ?\d+ graphics/.test(s) ? 'none' : null;
    }
    return null;
  }

  var api = { modelGb: modelGb, fitModel: fitModel, check: check, guessGpu: guessGpu, MODELS: MODELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  var host = document.getElementById('pcCheck');
  if (!host) return;

  /* ---- Textos ---- */
  var T = {
    pt: {
      title: 'O teu PC aguenta?', sub: 'Três perguntas. A resposta muda logo.',
      q1: 'Que placa gráfica tens?', q2: 'Quanta memória tem a placa?', q3: 'Quanta memória RAM tem o PC?',
      nvidia: 'RTX ou GTX 16', nvidia_old_t: 'NVIDIA antiga', nvidia_old: 'GTX 10 ou anterior', ded: 'dedicada', none_t: 'Sem placa dedicada', none: 'ou não sei',
      helpT: 'Como vejo isto?', help: 'Carrega em Ctrl+Shift+Esc para abrir o Gestor de Tarefas e vai a Desempenho. Em «GPU» vês o nome da placa e a memória dedicada; em «Memória» vês a RAM.',
      guess: 'Tentar adivinhar', priv: 'Lê o nome só no teu browser. Nada é enviado.',
      gOk: 'Parece ser: {n}. Confirma a memória, que o browser não sabe.', gNone: 'Não deu para saber. Escolhe à mão.', gInt: 'O browser vê uma gráfica integrada ({n}). Um portátil pode ter também uma dedicada: confirma no Gestor de Tarefas.',
      example: 'Isto é um exemplo. Escolhe o teu PC.',
      recGood: '{m} corre bem no teu PC.', recSlow: 'No teu PC, a melhor aposta é {m}, mas vai responder devagar.', recNone: 'Nenhuma destas quatro IAs cabe neste PC. No catálogo há IAs mais pequenas.',
      cuda: 'Corre na placa gráfica (CUDA)', vulkan: 'Corre na placa gráfica (Vulkan)', cpu: 'Corre no processador',
      see: 'Ver esta IA no catálogo', seeNone: 'Ver o catálogo',
      tested: 'Testado numa RTX 5050 de 8 GB com 32 GB de RAM.', warn: 'Por Vulkan está preparado, mas ainda não foi testado nestas placas.', tell: 'Conta-nos como correu', cpuNote: 'Sem placa dedicada, o processador faz o trabalho, seja Intel ou AMD.',
      good: 'corre bem', slow: 'corre devagar', no: 'não cabe',
      fits: 'Cabe toda na placa gráfica.', split: 'Enche a placa e o resto vai para a RAM. Este tipo de IA aguenta bem a divisão.', over: 'Passa só um pouco da placa. O resto fica na RAM.', wslow: 'Uma parte grande fica na RAM, por isso responde devagar.', wcpu: 'Fica na RAM e é o processador que faz as contas.', wno: 'Precisa de uns {n} GB e o teu PC só tem uns {a} GB livres para ela.',
      m9: 'Um modelo de 9B (Q4)', size: 'cerca de {n} GB', disk: 'mais {n} GB que ficam no disco',
      card: 'Placa {n} GB', ram: 'RAM {n} GB', lGpu: 'IA na placa', lRam: 'IA na RAM', lSys: 'reservado ao sistema', aria: '{g} GB na placa e {r} GB na RAM',
      sE4b: 'Cerca de 50 tokens por segundo', sG26: 'Entre 21 e 34 tokens por segundo', sQwen: 'Entre 43 e 59 tokens por segundo, com 64 mil de contexto',
      measured: 'Medido no nosso PC (RTX 5050, 32 GB). Um token é um pedaço de palavra.',
      fine: 'É uma estimativa pelo tamanho dos ficheiros, a contar 1,5 GB para a conversa e 6 GB para o sistema. No teu PC pode ser diferente.'
    },
    'pt-BR': {
      title: 'Seu PC aguenta?', sub: 'Três perguntas. A resposta muda na hora.',
      q1: 'Qual placa de vídeo você tem?', q2: 'Quanta memória tem a placa?', q3: 'Quanta memória RAM tem o PC?',
      nvidia: 'RTX ou GTX 16', nvidia_old_t: 'NVIDIA antiga', nvidia_old: 'GTX 10 ou anterior', ded: 'dedicada', none_t: 'Sem placa dedicada', none: 'ou não sei',
      helpT: 'Como eu vejo isso?', help: 'Aperte Ctrl+Shift+Esc para abrir o Gerenciador de Tarefas e vá em Desempenho. Em «GPU» aparecem o nome da placa e a memória dedicada; em «Memória», a RAM.',
      guess: 'Tentar adivinhar', priv: 'O nome é lido só no seu navegador. Nada é enviado.',
      gOk: 'Parece ser: {n}. Confirme a memória, que o navegador não sabe.', gNone: 'Não deu para saber. Escolha manualmente.', gInt: 'O navegador vê um vídeo integrado ({n}). Um notebook pode ter também uma placa dedicada: confira no Gerenciador de Tarefas.',
      example: 'Este é um exemplo. Escolha o seu PC.',
      recGood: '{m} roda bem no seu PC.', recSlow: 'No seu PC, a melhor opção é {m}, mas vai responder devagar.', recNone: 'Nenhuma dessas quatro IAs cabe neste PC. No catálogo há IAs menores.',
      cuda: 'Roda na placa de vídeo (CUDA)', vulkan: 'Roda na placa de vídeo (Vulkan)', cpu: 'Roda no processador',
      see: 'Ver esta IA no catálogo', seeNone: 'Ver o catálogo',
      tested: 'Testado em uma RTX 5050 de 8 GB com 32 GB de RAM.', warn: 'O caminho por Vulkan está preparado, mas ainda não foi testado nessas placas.', tell: 'Conte como foi', cpuNote: 'Sem placa dedicada, o processador faz o trabalho, seja Intel ou AMD.',
      good: 'roda bem', slow: 'roda devagar', no: 'não cabe',
      fits: 'Cabe inteira na placa de vídeo.', split: 'Enche a placa e o resto vai para a RAM. Esse tipo de IA aguenta bem a divisão.', over: 'Passa só um pouco da placa. O resto fica na RAM.', wslow: 'Uma parte grande fica na RAM, por isso responde devagar.', wcpu: 'Fica na RAM e quem faz as contas é o processador.', wno: 'Precisa de uns {n} GB e seu PC só tem uns {a} GB livres para ela.',
      m9: 'Um modelo de 9B (Q4)', size: 'cerca de {n} GB', disk: 'mais {n} GB que ficam no disco',
      card: 'Placa {n} GB', ram: 'RAM {n} GB', lGpu: 'IA na placa', lRam: 'IA na RAM', lSys: 'reservado ao sistema', aria: '{g} GB na placa e {r} GB na RAM',
      sE4b: 'Cerca de 50 tokens por segundo', sG26: 'Entre 21 e 34 tokens por segundo', sQwen: 'Entre 43 e 59 tokens por segundo, com 64 mil de contexto',
      measured: 'Medido no nosso PC (RTX 5050, 32 GB). Um token é um pedaço de palavra.',
      fine: 'É uma estimativa pelo tamanho dos arquivos, contando 1,5 GB para a conversa e 6 GB para o sistema. No seu PC pode ser diferente.'
    },
    en: {
      title: 'Can your PC handle it?', sub: 'Three questions. The answer updates right away.',
      q1: 'Which graphics card do you have?', q2: 'How much memory does the card have?', q3: 'How much RAM does the PC have?',
      nvidia: 'RTX or GTX 16', nvidia_old_t: 'Older NVIDIA', nvidia_old: 'GTX 10 or earlier', ded: 'dedicated', none_t: 'No dedicated card', none: 'or not sure',
      helpT: 'How do I check?', help: 'Press Ctrl+Shift+Esc to open Task Manager and go to Performance. "GPU" shows the card name and its dedicated memory; "Memory" shows the RAM.',
      guess: 'Try to guess', priv: 'The name is read only in your browser. Nothing is sent.',
      gOk: 'Looks like: {n}. Please confirm the memory, the browser cannot tell.', gNone: 'Could not tell. Pick it yourself.', gInt: 'The browser sees integrated graphics ({n}). A laptop may also have a dedicated card: check in Task Manager.',
      example: 'This is an example. Pick your own PC.',
      recGood: '{m} runs well on your PC.', recSlow: 'On your PC the best bet is {m}, but it will answer slowly.', recNone: 'None of these four AIs fits on this PC. The catalogue has smaller ones.',
      cuda: 'Runs on the graphics card (CUDA)', vulkan: 'Runs on the graphics card (Vulkan)', cpu: 'Runs on the processor',
      see: 'See this AI in the catalogue', seeNone: 'See the catalogue',
      tested: 'Tested on an 8 GB RTX 5050 with 32 GB of RAM.', warn: 'Support through Vulkan is ready, but it has not been tested on these cards yet.', tell: 'Tell us how it went', cpuNote: 'Without a dedicated card, the processor does the work, Intel or AMD.',
      good: 'runs well', slow: 'runs slowly', no: 'does not fit',
      fits: 'Fits entirely on the graphics card.', split: 'Fills the card and the rest goes to RAM. This kind of AI copes well with the split.', over: 'Only slightly bigger than the card. The rest stays in RAM.', wslow: 'A large part stays in RAM, so it answers slowly.', wcpu: 'It sits in RAM and the processor does the maths.', wno: 'Needs about {n} GB and your PC only has about {a} GB free for it.',
      m9: 'A 9B model (Q4)', size: 'about {n} GB', disk: 'plus {n} GB that stay on disk',
      card: 'Card {n} GB', ram: 'RAM {n} GB', lGpu: 'AI on the card', lRam: 'AI in RAM', lSys: 'kept for the system', aria: '{g} GB on the card and {r} GB in RAM',
      sE4b: 'About 50 tokens per second', sG26: '21 to 34 tokens per second', sQwen: '43 to 59 tokens per second, with a 64K context',
      measured: 'Measured on our PC (RTX 5050, 32 GB). A token is a piece of a word.',
      fine: 'This is an estimate from file sizes, counting 1.5 GB for the conversation and 6 GB for the system. Your PC may differ.'
    },
    es: {
      title: '¿Tu PC puede con ello?', sub: 'Tres preguntas. La respuesta cambia al momento.',
      q1: '¿Qué tarjeta gráfica tienes?', q2: '¿Cuánta memoria tiene la tarjeta?', q3: '¿Cuánta memoria RAM tiene el PC?',
      nvidia: 'RTX o GTX 16', nvidia_old_t: 'NVIDIA antigua', nvidia_old: 'GTX 10 o anterior', ded: 'dedicada', none_t: 'Sin tarjeta dedicada', none: 'o no lo sé',
      helpT: '¿Cómo lo miro?', help: 'Pulsa Ctrl+Shift+Esc para abrir el Administrador de tareas y entra en Rendimiento. En «GPU» ves el nombre de la tarjeta y su memoria dedicada; en «Memoria», la RAM.',
      guess: 'Intentar adivinar', priv: 'El nombre se lee solo en tu navegador. No se envía nada.',
      gOk: 'Parece: {n}. Confirma la memoria, el navegador no la sabe.', gNone: 'No se ha podido saber. Elígela a mano.', gInt: 'El navegador ve gráficos integrados ({n}). Un portátil puede tener además una tarjeta dedicada: compruébalo en el Administrador de tareas.',
      example: 'Esto es un ejemplo. Elige tu PC.',
      recGood: '{m} funciona bien en tu PC.', recSlow: 'En tu PC la mejor opción es {m}, pero responderá despacio.', recNone: 'Ninguna de estas cuatro IA cabe en este PC. En el catálogo hay otras más pequeñas.',
      cuda: 'Funciona en la tarjeta gráfica (CUDA)', vulkan: 'Funciona en la tarjeta gráfica (Vulkan)', cpu: 'Funciona en el procesador',
      see: 'Ver esta IA en el catálogo', seeNone: 'Ver el catálogo',
      tested: 'Probado en una RTX 5050 de 8 GB con 32 GB de RAM.', warn: 'Por Vulkan está preparado, pero todavía no se ha probado en estas tarjetas.', tell: 'Cuéntanos qué tal ha ido', cpuNote: 'Sin tarjeta dedicada, el trabajo lo hace el procesador, Intel o AMD.',
      good: 'va bien', slow: 'va despacio', no: 'no cabe',
      fits: 'Cabe entera en la tarjeta gráfica.', split: 'Llena la tarjeta y el resto va a la RAM. Este tipo de IA lleva bien el reparto.', over: 'Solo se pasa un poco de la tarjeta. El resto queda en la RAM.', wslow: 'Una parte grande queda en la RAM, por eso responde despacio.', wcpu: 'Queda en la RAM y las cuentas las hace el procesador.', wno: 'Necesita unos {n} GB y tu PC solo tiene unos {a} GB libres para ella.',
      m9: 'Un modelo de 9B (Q4)', size: 'unos {n} GB', disk: 'más {n} GB que quedan en el disco',
      card: 'Tarjeta {n} GB', ram: 'RAM {n} GB', lGpu: 'IA en la tarjeta', lRam: 'IA en la RAM', lSys: 'reservado al sistema', aria: '{g} GB en la tarjeta y {r} GB en la RAM',
      sE4b: 'Unos 50 tokens por segundo', sG26: 'Entre 21 y 34 tokens por segundo', sQwen: 'Entre 43 y 59 tokens por segundo, con 64 mil de contexto',
      measured: 'Medido en nuestro PC (RTX 5050, 32 GB). Un token es un trozo de palabra.',
      fine: 'Es una estimación según el tamaño de los archivos, contando 1,5 GB para la conversación y 6 GB para el sistema. En tu PC puede variar.'
    },
    fr: {
      title: 'Ton PC tient-il le coup ?', sub: 'Trois questions. La réponse change aussitôt.',
      q1: 'Quelle carte graphique as-tu ?', q2: 'Quelle mémoire a la carte ?', q3: 'Combien de mémoire vive (RAM) a le PC ?',
      nvidia: 'RTX ou GTX 16', nvidia_old_t: 'NVIDIA ancienne', nvidia_old: 'GTX 10 ou avant', ded: 'dédiée', none_t: 'Pas de carte dédiée', none: 'ou je ne sais pas',
      helpT: 'Comment le voir ?', help: 'Appuie sur Ctrl+Maj+Échap pour ouvrir le Gestionnaire des tâches, puis Performances. « GPU » affiche le nom de la carte et sa mémoire dédiée ; « Mémoire » affiche la RAM.',
      guess: 'Essayer de deviner', priv: 'Le nom est lu seulement dans ton navigateur. Rien n’est envoyé.',
      gOk: 'On dirait : {n}. Confirme la mémoire, le navigateur ne la connaît pas.', gNone: 'Impossible à dire. Choisis toi-même.', gInt: 'Le navigateur voit une puce graphique intégrée ({n}). Un portable peut aussi avoir une carte dédiée : vérifie dans le Gestionnaire des tâches.',
      example: 'Ceci est un exemple. Choisis ton PC.',
      recGood: '{m} tourne bien sur ton PC.', recSlow: 'Sur ton PC, le meilleur choix est {m}, mais les réponses seront lentes.', recNone: 'Aucune de ces quatre IA ne tient sur ce PC. Le catalogue en propose de plus petites.',
      cuda: 'Tourne sur la carte graphique (CUDA)', vulkan: 'Tourne sur la carte graphique (Vulkan)', cpu: 'Tourne sur le processeur',
      see: 'Voir cette IA dans le catalogue', seeNone: 'Voir le catalogue',
      tested: 'Testé sur une RTX 5050 de 8 Go avec 32 Go de RAM.', warn: 'La voie Vulkan est prête, mais elle n’a pas encore été testée sur ces cartes.', tell: 'Raconte-nous ce que ça donne', cpuNote: 'Sans carte dédiée, c’est le processeur qui travaille, Intel ou AMD.',
      good: 'tourne bien', slow: 'tourne lentement', no: 'ne tient pas',
      fits: 'Tient entièrement sur la carte graphique.', split: 'Remplit la carte et le reste va dans la RAM. Ce type d’IA supporte bien le partage.', over: 'Dépasse à peine la carte. Le reste va dans la RAM.', wslow: 'Une grande partie reste dans la RAM, d’où des réponses lentes.', wcpu: 'Elle loge dans la RAM et le processeur fait les calculs.', wno: 'Il lui faut environ {n} Go et ton PC n’en a qu’environ {a} Go de libres pour elle.',
      m9: 'Un modèle 9B (Q4)', size: 'environ {n} Go', disk: 'plus {n} Go qui restent sur le disque',
      card: 'Carte {n} Go', ram: 'RAM {n} Go', lGpu: 'IA sur la carte', lRam: 'IA dans la RAM', lSys: 'réservé au système', aria: '{g} Go sur la carte et {r} Go dans la RAM',
      sE4b: 'Environ 50 tokens par seconde', sG26: 'De 21 à 34 tokens par seconde', sQwen: 'De 43 à 59 tokens par seconde, avec 64 000 de contexte',
      measured: 'Mesuré sur notre PC (RTX 5050, 32 Go). Un token est un morceau de mot.',
      fine: 'C’est une estimation d’après la taille des fichiers, avec 1,5 Go pour la conversation et 6 Go pour le système. Sur ton PC, cela peut varier.'
    },
    de: {
      title: 'Schafft das dein PC?', sub: 'Drei Fragen. Die Antwort ändert sich sofort.',
      q1: 'Welche Grafikkarte hast du?', q2: 'Wie viel Speicher hat die Karte?', q3: 'Wie viel Arbeitsspeicher (RAM) hat der PC?',
      nvidia: 'RTX oder GTX 16', nvidia_old_t: 'Ältere NVIDIA', nvidia_old: 'GTX 10 oder älter', ded: 'eigene Karte', none_t: 'Keine eigene Grafikkarte', none: 'oder weiß nicht',
      helpT: 'Wo sehe ich das?', help: 'Mit Strg+Umschalt+Esc den Task-Manager öffnen und auf Leistung gehen. Unter „GPU“ stehen Name und dedizierter Speicher der Karte, unter „Arbeitsspeicher“ das RAM.',
      guess: 'Automatisch raten', priv: 'Der Name wird nur in deinem Browser gelesen. Nichts wird gesendet.',
      gOk: 'Sieht aus wie: {n}. Bitte den Speicher bestätigen, den kennt der Browser nicht.', gNone: 'Ließ sich nicht erkennen. Bitte selbst wählen.', gInt: 'Der Browser sieht eine integrierte Grafik ({n}). Ein Laptop kann zusätzlich eine eigene Karte haben: im Task-Manager nachsehen.',
      example: 'Das ist ein Beispiel. Wähle deinen PC.',
      recGood: '{m} läuft gut auf deinem PC.', recSlow: 'Auf deinem PC ist {m} die beste Wahl, antwortet aber langsam.', recNone: 'Keine dieser vier KIs passt auf diesen PC. Im Katalog gibt es kleinere.',
      cuda: 'Läuft auf der Grafikkarte (CUDA)', vulkan: 'Läuft auf der Grafikkarte (Vulkan)', cpu: 'Läuft auf dem Prozessor',
      see: 'Diese KI im Katalog ansehen', seeNone: 'Katalog ansehen',
      tested: 'Getestet auf einer RTX 5050 mit 8 GB und 32 GB RAM.', warn: 'Der Weg über Vulkan ist vorbereitet, auf diesen Karten aber noch nicht getestet.', tell: 'Erzähl uns, wie es lief', cpuNote: 'Ohne eigene Grafikkarte rechnet der Prozessor, ob Intel oder AMD.',
      good: 'läuft gut', slow: 'läuft langsam', no: 'passt nicht',
      fits: 'Passt ganz auf die Grafikkarte.', split: 'Füllt die Karte, der Rest geht ins RAM. Diese Art von KI verträgt die Aufteilung gut.', over: 'Nur wenig größer als die Karte. Der Rest liegt im RAM.', wslow: 'Ein großer Teil liegt im RAM, deshalb antwortet sie langsam.', wcpu: 'Sie liegt im RAM und der Prozessor rechnet.', wno: 'Braucht etwa {n} GB, dein PC hat dafür nur etwa {a} GB frei.',
      m9: 'Ein 9B-Modell (Q4)', size: 'etwa {n} GB', disk: 'dazu {n} GB, die auf der Festplatte bleiben',
      card: 'Karte {n} GB', ram: 'RAM {n} GB', lGpu: 'KI auf der Karte', lRam: 'KI im RAM', lSys: 'für das System reserviert', aria: '{g} GB auf der Karte und {r} GB im RAM',
      sE4b: 'Etwa 50 Tokens pro Sekunde', sG26: '21 bis 34 Tokens pro Sekunde', sQwen: '43 bis 59 Tokens pro Sekunde, mit 64.000 Kontext',
      measured: 'Gemessen auf unserem PC (RTX 5050, 32 GB). Ein Token ist ein Wortstück.',
      fine: 'Eine Schätzung nach Dateigröße, mit 1,5 GB für das Gespräch und 6 GB für das System. Auf deinem PC kann es anders sein.'
    },
    it: {
      title: 'Il tuo PC ce la fa?', sub: 'Tre domande. La risposta cambia subito.',
      q1: 'Che scheda grafica hai?', q2: 'Quanta memoria ha la scheda?', q3: 'Quanta RAM ha il PC?',
      nvidia: 'RTX o GTX 16', nvidia_old_t: 'NVIDIA datata', nvidia_old: 'GTX 10 o precedente', ded: 'dedicata', none_t: 'Nessuna scheda dedicata', none: 'o non lo so',
      helpT: 'Come lo controllo?', help: 'Premi Ctrl+Maiusc+Esc per aprire Gestione attività e vai su Prestazioni. In «GPU» vedi il nome della scheda e la memoria dedicata; in «Memoria» la RAM.',
      guess: 'Prova a indovinare', priv: 'Il nome viene letto solo nel tuo browser. Non viene inviato nulla.',
      gOk: 'Sembra: {n}. Conferma la memoria, il browser non la conosce.', gNone: 'Non è stato possibile capirlo. Scegli a mano.', gInt: 'Il browser vede una grafica integrata ({n}). Un portatile può avere anche una scheda dedicata: controlla in Gestione attività.',
      example: 'Questo è un esempio. Scegli il tuo PC.',
      recGood: '{m} funziona bene sul tuo PC.', recSlow: 'Sul tuo PC la scelta migliore è {m}, ma risponderà lentamente.', recNone: 'Nessuna di queste quattro IA entra in questo PC. Nel catalogo ce ne sono di più piccole.',
      cuda: 'Gira sulla scheda grafica (CUDA)', vulkan: 'Gira sulla scheda grafica (Vulkan)', cpu: 'Gira sul processore',
      see: 'Vedi questa IA nel catalogo', seeNone: 'Vedi il catalogo',
      tested: 'Provato su una RTX 5050 da 8 GB con 32 GB di RAM.', warn: 'La via Vulkan è pronta, ma non è ancora stata provata su queste schede.', tell: 'Raccontaci com’è andata', cpuNote: 'Senza scheda dedicata lavora il processore, Intel o AMD.',
      good: 'gira bene', slow: 'gira piano', no: 'non entra',
      fits: 'Entra tutta nella scheda grafica.', split: 'Riempie la scheda e il resto va nella RAM. Questo tipo di IA regge bene la divisione.', over: 'Supera di poco la scheda. Il resto resta nella RAM.', wslow: 'Una buona parte resta nella RAM, perciò risponde lentamente.', wcpu: 'Sta nella RAM e i calcoli li fa il processore.', wno: 'Le servono circa {n} GB e il tuo PC ne ha solo circa {a} GB liberi.',
      m9: 'Un modello da 9B (Q4)', size: 'circa {n} GB', disk: 'più {n} GB che restano sul disco',
      card: 'Scheda {n} GB', ram: 'RAM {n} GB', lGpu: 'IA sulla scheda', lRam: 'IA nella RAM', lSys: 'riservato al sistema', aria: '{g} GB sulla scheda e {r} GB nella RAM',
      sE4b: 'Circa 50 token al secondo', sG26: 'Tra 21 e 34 token al secondo', sQwen: 'Tra 43 e 59 token al secondo, con 64 mila di contesto',
      measured: 'Misurato sul nostro PC (RTX 5050, 32 GB). Un token è un pezzo di parola.',
      fine: 'È una stima in base alla dimensione dei file, contando 1,5 GB per la conversazione e 6 GB per il sistema. Sul tuo PC può cambiare.'
    },
    zh: {
      title: '你的电脑带得动吗？', sub: '回答三个问题，结果立即更新。',
      q1: '你用的是什么显卡？', q2: '显卡有多少显存？', q3: '电脑有多少内存（RAM）？',
      nvidia: 'RTX 或 GTX 16', nvidia_old_t: '较旧的 NVIDIA', nvidia_old: 'GTX 10 或更早', ded: '独立显卡', none_t: '没有独立显卡', none: '或不清楚',
      helpT: '怎么查看？', help: '按 Ctrl+Shift+Esc 打开任务管理器，进入“性能”。“GPU”里有显卡名称和专用显存，“内存”里是 RAM。',
      guess: '试着猜一下', priv: '名称只在你的浏览器里读取，不会发送任何内容。',
      gOk: '看起来是：{n}。浏览器不知道显存大小，请确认。', gNone: '无法识别，请手动选择。', gInt: '浏览器看到的是集成显卡（{n}）。笔记本可能还有独立显卡，请在任务管理器里确认。',
      example: '这只是示例，请选择你的电脑配置。',
      recGood: '{m} 在你的电脑上运行良好。', recSlow: '你的电脑最适合 {m}，但回答会比较慢。', recNone: '这台电脑装不下这四个 AI。目录里有更小的。',
      cuda: '在显卡上运行（CUDA）', vulkan: '在显卡上运行（Vulkan）', cpu: '在处理器上运行',
      see: '在目录中查看这个 AI', seeNone: '查看目录',
      tested: '已在 8 GB 的 RTX 5050、32 GB 内存上测试。', warn: 'Vulkan 支持已做好，但还没有在这类显卡上测试过。', tell: '告诉我们运行情况', cpuNote: '没有独立显卡时由处理器运行，Intel 或 AMD 都可以。',
      good: '运行良好', slow: '运行较慢', no: '装不下',
      fits: '可以完整放进显卡。', split: '先装满显卡，其余放进内存。这类 AI 很适合这样分开。', over: '只比显存大一点，其余放进内存。', wslow: '很大一部分在内存里，所以回答较慢。', wcpu: '放在内存里，由处理器计算。', wno: '大约需要 {n} GB，而你的电脑只能腾出约 {a} GB。',
      m9: '一个 9B 模型（Q4）', size: '约 {n} GB', disk: '另有 {n} GB 留在硬盘上',
      card: '显卡 {n} GB', ram: '内存 {n} GB', lGpu: 'AI 在显卡', lRam: 'AI 在内存', lSys: '留给系统', aria: '显卡 {g} GB，内存 {r} GB',
      sE4b: '每秒约 50 个 token', sG26: '每秒 21 到 34 个 token', sQwen: '每秒 43 到 59 个 token（6.4 万上下文）',
      measured: '在我们的电脑上实测（RTX 5050，32 GB）。token 就是词的一小段。',
      fine: '这是按文件大小做的估算，预留 1.5 GB 给对话、6 GB 给系统。你的电脑上可能不同。'
    },
    ja: {
      title: 'あなたのPCで動く？', sub: '質問は3つ。答えはすぐに変わります。',
      q1: 'グラフィックボードはどれですか？', q2: 'ボードのメモリはいくつ？', q3: 'PCのメモリ（RAM）はいくつ？',
      nvidia: 'RTX または GTX 16', nvidia_old_t: '古い NVIDIA', nvidia_old: 'GTX 10 以前', ded: '専用ボード', none_t: '専用ボードなし', none: 'または不明',
      helpT: '調べ方は？', help: 'Ctrl+Shift+Esc でタスクマネージャーを開き、「パフォーマンス」へ。「GPU」にボード名と専用メモリ、「メモリ」に RAM が出ます。',
      guess: '自動で推測', priv: '名前はブラウザー内で読み取るだけで、何も送信しません。',
      gOk: '{n} のようです。メモリ容量はブラウザーには分からないので確認してください。', gNone: '判別できませんでした。手で選んでください。', gInt: 'ブラウザーには内蔵グラフィック（{n}）が見えています。ノートPCは専用ボードもある場合があるので、タスクマネージャーで確認してください。',
      example: 'これは例です。お使いのPCを選んでください。',
      recGood: '{m} は快適に動きます。', recSlow: 'このPCには {m} がおすすめですが、返答はゆっくりです。', recNone: 'この4つのAIはこのPCには入りません。カタログにはもっと小さいAIがあります。',
      cuda: 'グラフィックボードで動作（CUDA）', vulkan: 'グラフィックボードで動作（Vulkan）', cpu: 'プロセッサーで動作',
      see: 'このAIをカタログで見る', seeNone: 'カタログを見る',
      tested: 'RTX 5050（8 GB）と RAM 32 GB でテスト済み。', warn: 'Vulkan での動作は準備できていますが、これらのボードではまだテストしていません。', tell: '結果を教えてください', cpuNote: '専用ボードがない場合は、プロセッサー（Intel でも AMD でも）が処理します。',
      good: '快適', slow: '遅め', no: '入らない',
      fits: 'すべてグラフィックボードに収まります。', split: 'ボードを使い切り、残りは RAM へ。この種類のAIは分割に強いです。', over: 'ボードを少しだけ超えます。残りは RAM に入ります。', wslow: '大部分が RAM に入るため、返答は遅くなります。', wcpu: 'RAM に入り、計算はプロセッサーが行います。', wno: '約 {n} GB 必要ですが、このPCで使えるのは約 {a} GB です。',
      m9: '9B のモデル（Q4）', size: '約 {n} GB', disk: 'ほかに {n} GB はディスクに残ります',
      card: 'ボード {n} GB', ram: 'RAM {n} GB', lGpu: 'ボード上のAI', lRam: 'RAM 上のAI', lSys: 'システム用', aria: 'ボードに {g} GB、RAM に {r} GB',
      sE4b: '毎秒約 50 トークン', sG26: '毎秒 21〜34 トークン', sQwen: '毎秒 43〜59 トークン（コンテキスト 6.4 万）',
      measured: '私たちのPC（RTX 5050、32 GB）で測定。トークンは単語のかけらです。',
      fine: 'ファイルサイズからの目安です（会話用に 1.5 GB、システム用に 6 GB を確保）。実際はPCによって異なります。'
    },
    ko: {
      title: '내 PC에서 돌아갈까?', sub: '질문 세 개면 됩니다. 답은 바로 바뀝니다.',
      q1: '어떤 그래픽 카드를 쓰나요?', q2: '그래픽 카드 메모리는 얼마인가요?', q3: 'PC의 RAM은 얼마인가요?',
      nvidia: 'RTX 또는 GTX 16', nvidia_old_t: '구형 NVIDIA', nvidia_old: 'GTX 10 이하', ded: '외장', none_t: '외장 카드 없음', none: '또는 모름',
      helpT: '어떻게 확인하나요?', help: 'Ctrl+Shift+Esc로 작업 관리자를 열고 "성능"으로 가세요. "GPU"에 카드 이름과 전용 메모리가, "메모리"에 RAM이 나옵니다.',
      guess: '자동으로 추측', priv: '이름은 브라우저 안에서만 읽습니다. 아무것도 보내지 않습니다.',
      gOk: '{n}(으)로 보입니다. 메모리 용량은 브라우저가 알 수 없으니 확인해 주세요.', gNone: '알 수 없었습니다. 직접 골라 주세요.', gInt: '브라우저에는 내장 그래픽({n})이 보입니다. 노트북에는 외장 카드도 있을 수 있으니 작업 관리자에서 확인하세요.',
      example: '예시입니다. 내 PC를 골라 보세요.',
      recGood: '{m}이(가) 내 PC에서 잘 돌아갑니다.', recSlow: '이 PC에는 {m}이(가) 가장 낫지만 답이 느립니다.', recNone: '네 가지 AI 모두 이 PC에는 들어가지 않습니다. 카탈로그에 더 작은 AI가 있습니다.',
      cuda: '그래픽 카드에서 실행(CUDA)', vulkan: '그래픽 카드에서 실행(Vulkan)', cpu: '프로세서에서 실행',
      see: '카탈로그에서 이 AI 보기', seeNone: '카탈로그 보기',
      tested: 'RTX 5050 8 GB와 RAM 32 GB에서 테스트했습니다.', warn: 'Vulkan 지원은 준비되어 있지만 이 카드들에서는 아직 테스트하지 않았습니다.', tell: '결과를 알려 주세요', cpuNote: '외장 카드가 없으면 프로세서가 처리합니다. Intel이든 AMD든 됩니다.',
      good: '잘 돌아감', slow: '느리게 돌아감', no: '안 들어감',
      fits: '그래픽 카드에 전부 들어갑니다.', split: '카드를 채우고 나머지는 RAM에 둡니다. 이런 AI는 나눠 담아도 잘 버팁니다.', over: '카드보다 조금 큽니다. 나머지는 RAM에 둡니다.', wslow: '상당 부분이 RAM에 있어 답이 느립니다.', wcpu: 'RAM에 올리고 프로세서가 계산합니다.', wno: '약 {n} GB가 필요한데 이 PC에서 쓸 수 있는 건 약 {a} GB입니다.',
      m9: '9B 모델(Q4)', size: '약 {n} GB', disk: '추가 {n} GB는 디스크에 둡니다',
      card: '카드 {n} GB', ram: 'RAM {n} GB', lGpu: '카드의 AI', lRam: 'RAM의 AI', lSys: '시스템용', aria: '카드에 {g} GB, RAM에 {r} GB',
      sE4b: '초당 약 50 토큰', sG26: '초당 21~34 토큰', sQwen: '초당 43~59 토큰(컨텍스트 6만 4천)',
      measured: '우리 PC(RTX 5050, 32 GB)에서 측정. 토큰은 단어 조각입니다.',
      fine: '파일 크기로 추정한 값입니다(대화용 1.5 GB, 시스템용 6 GB 포함). PC마다 다를 수 있습니다.'
    }
  };
  var lang = 'pt';
  function pickLang(l) { lang = T[l || window.simplexityLang] ? (l || window.simplexityLang) : 'pt'; }
  function num(n) {
    try { return n.toLocaleString(lang === 'pt' ? 'pt-PT' : lang, { maximumFractionDigits: 1 }); }
    catch (e) { return String(n); }
  }
  function tr(key, values) {
    return T[lang][key].replace(/\{(\w)\}/g, function (_, k) { return values[k]; });
  }

  /* ---- Estado ---- */
  var KEY = 'simplexity_pc';
  var state = { gpu: 'nvidia', vram: 8, ram: 16 };
  var chosen = false;
  var guess = null;
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && GPUS.indexOf(saved.gpu) >= 0 && VRAM.indexOf(saved.vram) >= 0 && RAM.indexOf(saved.ram) >= 0) {
      state = { gpu: saved.gpu, vram: saved.vram, ram: saved.ram };
      chosen = true;
    }
  } catch (e) { /* sem armazenamento */ }
  function save() {
    chosen = true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sem armazenamento */ }
  }

  /* ---- Página ---- */
  var CSS = [
    '.pc-root{container-type:inline-size;text-align:left;color:var(--text-primary);font-family:var(--font-sans);line-height:1.45;overflow-wrap:break-word}',
    '.pc-root *{box-sizing:border-box}.pc-root [hidden]{display:none!important}',
    '.pc-root h2,.pc-root h3,.pc-root p{margin:0;padding:0}',
    '.pc-head{margin-bottom:1rem}.pc-head h2{font-size:1.6rem;letter-spacing:-.01em;color:var(--text-primary)}.pc-head p{color:var(--text-muted)}',
    '.pc-grid{display:grid;gap:1rem;grid-template-columns:minmax(0,1fr);align-items:start}',
    '@container (min-width:860px){.pc-grid{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}}',
    '.pc-panel,.pc-model,.pc-top{background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:1rem;box-shadow:var(--shadow-md)}',
    '.pc-panel{display:grid;gap:1.1rem;grid-template-columns:minmax(0,1fr)}',
    '.pc-set{border:0;margin:0;padding:0;min-width:0}.pc-set legend{font-weight:700;padding:0;margin-bottom:.5rem}',
    '.pc-opts{display:grid;gap:.5rem;grid-template-columns:repeat(2,minmax(0,1fr))}',
    '.pc-nums{display:grid;gap:.5rem;grid-template-columns:repeat(3,minmax(0,1fr))}.pc-ram{grid-template-columns:repeat(4,minmax(0,1fr))}',
    '.pc-btn{font:inherit;color:var(--text-primary);background:var(--bg-subtle);border:2px solid transparent;border-radius:var(--radius-md);padding:.6rem .7rem;cursor:pointer;transition:background-color .2s,border-color .2s,transform .12s}',
    '.pc-btn:hover{border-color:var(--border-medium)}.pc-btn:active{transform:scale(.97)}',
    '.pc-btn[aria-pressed="true"]{border-color:var(--accent-cyan);background:var(--accent-cyan-bg);font-weight:700}',
    '.pc-btn[aria-pressed="true"] .pc-btn-t::before{content:"\\2713\\00a0";color:var(--accent-cyan)}',
    '.pc-btn:focus-visible,.pc-cta:focus-visible,.pc-root summary:focus-visible,.pc-root a:focus-visible{outline:3px solid var(--accent-cyan);outline-offset:2px}',
    '.pc-gpu{text-align:left;display:flex;flex-direction:column;gap:.1rem}.pc-gpu:last-child{grid-column:1/-1}',
    '.pc-btn-t{font-weight:700}.pc-btn-s{font-size:.82rem;color:var(--text-muted);font-weight:400}',
    '.pc-num{text-align:center;white-space:nowrap;padding-left:.2rem;padding-right:.2rem}',
    '.pc-extra{display:grid;gap:.5rem;margin-top:.7rem;font-size:.87rem;color:var(--text-muted)}',
    '.pc-root summary{cursor:pointer;color:var(--accent-cyan);font-weight:600}.pc-root details p{margin-top:.4rem;color:var(--text-secondary)}',
    '.pc-guess{justify-self:start;font-size:.9rem;padding:.45rem .8rem;border-color:var(--border-medium);background:transparent}',
    '.pc-said{color:var(--text-primary)}',
    '.pc-out{display:grid;gap:.75rem;grid-template-columns:minmax(0,1fr)}',
    '.pc-top{border-color:var(--accent-cyan-border);display:grid;gap:.6rem;justify-items:start}',
    '.pc-example{font-size:.85rem;color:var(--text-muted)}',
    '.pc-rec{font-size:1.3rem;font-weight:800;letter-spacing:-.01em}',
    '.pc-runs{font-size:.85rem;font-weight:600;padding:.2rem .7rem;border-radius:var(--radius-pill,99px);border:1px solid var(--border-medium);color:var(--text-secondary)}',
    '.pc-cta{font:inherit;font-weight:700;border:0;cursor:pointer;background:var(--cta-grad);color:var(--cta-fg);border-radius:var(--radius-pill,99px);padding:.65rem 1.2rem}',
    '.pc-note{font-size:.9rem;color:var(--text-secondary)}',
    '.pc-warn{width:100%;background:var(--accent-amber-bg);border:1px solid var(--accent-amber-border);border-left:5px solid var(--accent-amber);border-radius:var(--radius-md);padding:.7rem .85rem;font-weight:600}',
    '.pc-warn a{color:var(--accent-amber);font-weight:800;text-decoration:underline}',
    '.pc-model{display:grid;gap:.5rem;box-shadow:none;grid-template-columns:minmax(0,1fr)}.pc-model.pc-best{border-color:var(--accent-cyan)}',
    '.pc-line{display:flex;flex-wrap:wrap;gap:.3rem .75rem;align-items:center;justify-content:space-between}',
    '.pc-model h3{font-size:1.05rem;color:var(--text-primary)}.pc-size{font-size:.83rem;color:var(--text-muted)}',
    '.pc-badge{font-size:.82rem;font-weight:800;border-radius:var(--radius-pill,99px);padding:.2rem .75rem;border:1px solid;transition:background-color .3s,color .3s,border-color .3s}',
    '.pc-good{color:var(--accent-emerald);background:var(--accent-emerald-bg);border-color:var(--accent-emerald-border)}',
    '.pc-slow{color:var(--accent-amber);background:var(--accent-amber-bg);border-color:var(--accent-amber-border)}',
    '.pc-no{color:var(--accent-rose);background:var(--accent-rose-bg);border-color:var(--accent-rose-border)}',
    '.pc-pop{animation:pc-pop .35s ease-out}@keyframes pc-pop{40%{transform:scale(1.14)}}',
    '.pc-bar{display:flex;gap:4px}',
    '.pc-box{min-width:0;flex:1 1 0;transition:flex-grow .45s ease}.pc-box-gpu{min-width:5.2rem}',
    '.pc-cap{display:block;font-size:.72rem;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:2px}',
    '.pc-track{position:relative;height:16px;background:var(--bg-subtle);border:1px solid var(--border-medium);border-radius:6px;overflow:hidden}',
    '.pc-fill,.pc-sys{position:absolute;top:0;bottom:0}.pc-fill{left:0;width:0;transition:width .45s ease}',
    '.pc-in-gpu{background:var(--accent-cyan)}.pc-in-ram{background:var(--accent-violet)}',
    '.pc-fill.pc-over{background:repeating-linear-gradient(135deg,var(--accent-rose) 0 5px,transparent 5px 9px)}',
    '.pc-sys{right:0;width:0;background:repeating-linear-gradient(45deg,var(--border-medium) 0 3px,transparent 3px 7px);transition:width .45s ease}',
    '.pc-why{font-size:.9rem;color:var(--text-secondary)}',
    '.pc-speed{font-size:.85rem;font-weight:700;color:var(--accent-cyan)}',
    '.pc-legend{display:flex;flex-wrap:wrap;gap:.3rem 1rem;font-size:.78rem;color:var(--text-muted)}',
    '.pc-legend i{display:inline-block;width:.8rem;height:.8rem;border-radius:3px;margin-right:.35rem;vertical-align:-1px}',
    '.pc-fine{font-size:.78rem;color:var(--text-muted)}',
    '@media (prefers-reduced-motion:reduce){.pc-root *{transition:none!important;animation:none!important}}'
  ].join('');

  function el(tag, cls, parent, key) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (key) node.setAttribute('data-t', key);
    if (tag === 'button') node.type = 'button';
    if (parent) parent.appendChild(node);
    return node;
  }

  var style = el('style', null, document.head);
  style.textContent = CSS;
  var root = el('div', 'pc-root');
  var head = el('div', 'pc-head', root);
  el('h2', null, head, 'title');
  el('p', null, head, 'sub');
  var grid = el('div', 'pc-grid', root);
  var panel = el('div', 'pc-panel', grid);
  var buttons = [];

  function group(key, cls) {
    var set = el('fieldset', 'pc-set', panel);
    el('legend', null, set, key);
    el('div', cls, set);
    return set;
  }
  function option(box, field, value, cls) {
    var b = el('button', 'pc-btn ' + cls, box);
    b.addEventListener('click', function () {
      state[field] = value;
      if (field === 'gpu') guess = null;
      save();
      render();
    });
    buttons.push({ node: b, field: field, value: value });
    return b;
  }

  var gpuSet = group('q1', 'pc-opts');
  var gpuTitles = { nvidia: ['NVIDIA', 'nvidia'], nvidia_old: [null, 'nvidia_old'], amd: ['AMD Radeon', 'ded'], intel: ['Intel Arc', 'ded'], none: [null, 'none'] };
  GPUS.forEach(function (id) {
    var b = option(gpuSet.lastChild, 'gpu', id, 'pc-gpu');
    var t = el('span', 'pc-btn-t', b, gpuTitles[id][0] ? null : id + '_t');
    if (gpuTitles[id][0]) t.textContent = gpuTitles[id][0];
    el('span', 'pc-btn-s', b, gpuTitles[id][1]);
  });

  var extra = el('div', 'pc-extra', gpuSet);
  var help = el('details', null, extra);
  el('summary', null, help, 'helpT');
  el('p', null, help, 'help');
  var guessBtn = el('button', 'pc-btn pc-guess', extra, 'guess');
  el('p', null, extra, 'priv');
  var said = el('p', 'pc-said', extra);
  said.setAttribute('role', 'status');

  var vramSet = group('q2', 'pc-nums');
  VRAM.forEach(function (n) { option(vramSet.lastChild, 'vram', n, 'pc-num').textContent = n === 24 ? '24+ GB' : n + ' GB'; });
  var ramSet = group('q3', 'pc-nums pc-ram');
  RAM.forEach(function (n) { option(ramSet.lastChild, 'ram', n, 'pc-num').textContent = n === 64 ? '64+ GB' : n + ' GB'; });

  var out = el('div', 'pc-out', grid);
  var top = el('div', 'pc-top', out);
  var example = el('p', 'pc-example', top, 'example');
  var live = el('div', null, top);
  live.setAttribute('aria-live', 'polite');
  var rec = el('p', 'pc-rec', live);
  var runs = el('span', 'pc-runs', top);
  var note = el('p', 'pc-note', top);
  var warn = el('div', 'pc-warn', top);
  el('span', null, warn, 'warn');
  warn.appendChild(document.createTextNode(' '));
  var tell = el('a', null, warn, 'tell');
  tell.href = '#sugestoes';
  tell.setAttribute('data-scroll-target', 'sugestoes');
  var cta = el('button', 'pc-cta', top);
  cta.addEventListener('click', function () {
    document.dispatchEvent(new CustomEvent('simplexity:navigate', { detail: 'modelos' }));
  });

  var cards = MODELS.map(function (m) {
    var card = el('div', 'pc-model', out);
    var line = el('div', 'pc-line', card);
    var name = el('h3', null, line, m.name ? null : 'm9');
    if (m.name) name.textContent = m.name;
    var badge = el('span', 'pc-badge', line);
    var size = el('p', 'pc-size', card);
    var bar = el('div', 'pc-bar', card);
    bar.setAttribute('role', 'img');
    function box(cls, fill) {
      var b = el('div', 'pc-box ' + cls, bar);
      var cap = el('span', 'pc-cap', b);
      var track = el('div', 'pc-track', b);
      var f = el('div', 'pc-fill ' + fill, track);
      return { box: b, cap: cap, track: track, fill: f };
    }
    var gpu = box('pc-box-gpu', 'pc-in-gpu');
    var ram = box('pc-box-ram', 'pc-in-ram');
    var sys = el('div', 'pc-sys', ram.track);
    var why = el('p', 'pc-why', card);
    var speed = el('p', 'pc-speed', card);
    return { card: card, badge: badge, size: size, bar: bar, gpu: gpu, ram: ram, sys: sys, why: why, speed: speed, fit: null };
  });

  var legend = el('div', 'pc-legend', out);
  [['pc-in-gpu', 'lGpu'], ['pc-in-ram', 'lRam'], ['pc-sys-key', 'lSys']].forEach(function (pair) {
    var item = el('span', null, legend);
    var dot = el('i', pair[0], item);
    if (pair[1] === 'lSys') dot.style.background = 'repeating-linear-gradient(45deg,var(--text-muted) 0 2px,transparent 2px 4px)';
    el('span', null, item, pair[1]);
  });
  var measured = el('p', 'pc-fine', out, 'measured');
  el('p', 'pc-fine', out, 'fine');

  var WHY = { fits: 'fits', split: 'split', over: 'over', slow: 'wslow', cpu: 'wcpu', no: 'wno' };
  var SPEED = { e4b: 'sE4b', g26: 'sG26', qwen: 'sQwen' };

  function percent(part, whole) { return (whole ? Math.min(100, 100 * part / whole) : 0) + '%'; }
  function write(node, text) { if (node.textContent !== text) node.textContent = text; }

  function render() {
    root.lang = lang === 'pt' ? 'pt-PT' : lang;
    Array.prototype.forEach.call(root.querySelectorAll('[data-t]'), function (node) {
      write(node, T[lang][node.getAttribute('data-t')]);
    });
    buttons.forEach(function (b) { b.node.setAttribute('aria-pressed', String(state[b.field] === b.value)); });
    var none = state.gpu === 'none';
    vramSet.hidden = none;

    var result = check(state);
    var best = result.best && result.list.filter(function (r) { return r.model.id === result.best; })[0];
    example.hidden = chosen;
    write(rec, best ? tr(best.fit === 'good' ? 'recGood' : 'recSlow', { m: best.model.name || T[lang].m9 }) : T[lang].recNone);
    write(runs, T[lang][result.runs]);
    write(cta, T[lang][best ? 'see' : 'seeNone']);
    note.hidden = !(none || state.gpu === 'nvidia');
    write(note, T[lang][none ? 'cpuNote' : 'tested']);
    warn.hidden = none || state.gpu === 'nvidia';
    measured.hidden = !result.measured;
    legend.firstChild.hidden = none;

    result.list.forEach(function (r, i) {
      var c = cards[i];
      var m = r.model;
      c.card.classList.toggle('pc-best', m.id === result.best);
      write(c.badge, T[lang][r.fit]);
      if (c.fit !== r.fit) {
        c.badge.className = 'pc-badge pc-' + r.fit;
        if (c.fit) { void c.badge.offsetWidth; c.badge.classList.add('pc-pop'); }
        c.fit = r.fit;
      }
      write(c.size, tr('size', { n: num(m.total_gb) }) + (m.disk ? (lang === 'zh' ? '，' : lang === 'ja' ? '、' : ', ') + tr('disk', { n: m.disk }) : ''));
      var vram = result.vram;
      var no = r.fit === 'no';
      c.gpu.box.hidden = !vram;
      c.gpu.box.style.flexGrow = vram;
      c.ram.box.style.flexGrow = state.ram;
      write(c.gpu.cap, tr('card', { n: vram }));
      write(c.ram.cap, tr('ram', { n: state.ram }));
      c.gpu.fill.style.width = percent(r.inGpu, vram);
      /* Não cabe: o que sobra transborda a RAM toda, às riscas. */
      c.ram.fill.style.width = no ? '100%' : percent(r.inRam, state.ram);
      c.ram.fill.classList.toggle('pc-over', no);
      c.sys.style.width = no ? '0%' : percent(Math.min(SYSTEM_GB, state.ram), state.ram);
      c.bar.setAttribute('aria-label', no ? T[lang].no : tr('aria', { g: num(r.inGpu), r: num(r.inRam) }));
      write(c.why, tr(WHY[r.why], { n: num(r.need), a: num(r.avail) }));
      var speed = result.measured && SPEED[m.id];
      c.speed.hidden = !speed;
      if (speed) write(c.speed, T[lang][speed]);
    });
    write(said, guessText());
  }

  function guessText() {
    if (!guess) return '';
    if (!guess.gpu) return T[lang].gNone;
    return tr(guess.gpu === 'none' ? 'gInt' : 'gOk', { n: guess.name });
  }

  function readRenderer() {
    try {
      var canvas = document.createElement('canvas');
      var gl = canvas.getContext('webgl', { powerPreference: 'high-performance' });
      if (!gl) return '';
      var info = gl.getExtension('WEBGL_debug_renderer_info');
      var name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return String(name || '');
    } catch (e) { return ''; }
  }

  /* «ANGLE (NVIDIA, NVIDIA GeForce ... (0x...) Direct3D11 ...)» -> só o nome. */
  function shortName(raw) {
    var angle = /^ANGLE \([^,]*, (.*?)(?:, [^,]*)?\)$/.exec(raw);
    var name = angle ? angle[1] : raw;
    return name.replace(/\s*\(0x[0-9a-f]+\)/i, '').replace(/\s+(Direct3D|OpenGL|vs_).*$/i, '').replace(/\((R|TM)\)/gi, '').slice(0, 60);
  }

  guessBtn.addEventListener('click', function () {
    var raw = readRenderer();
    var gpu = guessGpu(raw);
    guess = { gpu: gpu, name: shortName(raw) };
    if (gpu) { state.gpu = gpu; save(); }
    render();
  });

  document.addEventListener('simplexity:lang', function (e) { pickLang(e.detail); render(); });

  pickLang();
  host.appendChild(root);
  render();
})();
