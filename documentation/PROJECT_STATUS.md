# Chronos — Estado do projeto

Retrato de onde o projeto está, para retomar o trabalho depois de uma pausa ou quando o chat que fazia a tarefa não existe mais. **Leia este arquivo antes de qualquer outro** e depois a spec da área em que vai mexer.

**Atualizado em 2026-11-29**, conferido contra o git e o código (não só contra anotações).

Quem atualiza: o chat que fizer um merge na `main`, pausar uma feature no meio ou mudar uma decisão registrada aqui. Atualize as seções 1 a 3 e, se a feature mudou de fase, o prompt dela em [RESUME_PROMPTS.md](RESUME_PROMPTS.md). Conferir sempre com `git status`, `git branch -vv` e `git log main -1`: a pasta é compartilhada por vários chats e este arquivo pode estar atrasado.

---

## 1. Em uma tela

| | |
|---|---|
| **Versão publicada** | `main` = **v84**, de 2026-10-25 (commit `7abf7be`). É o que os jogadores têm em `https://szyfman.github.io/chronos/`. Um push na `main` publica. |
| **Conteúdo publicado** | 557 cartas (388 de ano único + 169 intervalos), 73 troféus, 9 modos com recorde, cartas diárias para 137 dias, 18 diários temáticos, 79 itens de personalização (contando os dois ocultos e os dois temas exclusivos dos modos secretos) |
| **Branch da pasta de trabalho** | `feat/custom-bonuses`, com `PREVIEW_ENABLED = true`. À frente da `main` ela tem: os bônus (4 commits de 31/out), as 6 cartas novas (`e2e5d96`), o `sw.js` na v85 (`7d2aca6`) e esta documentação |
| **Sem commit na pasta** | `src/dailycards.js` (cartas diárias de dezembro: todos os dias menos o 30, escritos até 30/nov; e as 7 cartas antigas reescritas: 03-15, 07-04 ×2, 07-20, 07-25, 07-26, 11-09 de 1989) e `documentation/DAILY_CARDS.md`. **É o trabalho de outro chat, em andamento: não mexer nem commitar por ele.** Esse chat também corrigiu em `src/cards.js` uma frase da carta *Pope Leo IX* (a bula de 1054 foi posta três meses depois da morte do papa, não “poucos dias antes”, en e pt), que vai junto com as cartas diárias. Também sem commit, em `src/cards.js` (2026-11-30): 2 intervalos novos, Old Kingdom of Egypt (−2686 a −2181) e Middle Kingdom of Egypt (−2055 a −1650), logo depois do New Kingdom. Datas e pistas conferidas contra as cartas vizinhas; falta testar no jogo e commitar (`git add src/cards.js`, só ele) |
| **Cópia no GitHub** | As branches `feat/custom-bonuses` e `feature/daily-share` foram enviadas ao GitHub em 2026-11-29 como cópia de segurança (isso não publica nada: só a `main` publica). Commits novos nelas precisam de `git push` para a cópia acompanhar |
| **Onde está esta documentação** | Commitada na branch `feat/custom-bonuses` (este arquivo, `RESUME_PROMPTS.md`, `RELEASE_V85_VALIDATION.md`, os três briefings e as edições em `CLAUDE.md`). Chega à `main` no merge dos bônus ou por `git cherry-pick` |
| **Mais de um chat ao mesmo tempo** | Em 29/nov dois chats trabalharam nesta pasta na mesma hora, e um commitou arquivos que o outro ainda estava escrevendo. Antes de cada commit: `git status` de novo, e `git add` só dos seus arquivos, pelo nome (nunca `git add -A` nem `git commit -a`) |
| **Próxima versão** | v85. Escopo ainda a decidir (seção 5) |

### O que está em andamento

| Trabalho | Fase | Onde está | Próximo passo | Prompt |
|---|---|---|---|---|
| Bônus de personalização, conjuntos, Recuperação e Carta do Jogador | **Construído, aguardando o teste do desenvolvedor** | branch `feat/custom-bonuses`; spec [CUSTOM_BONUSES.md](CUSTOM_BONUSES.md) | Jogar, ajustar números, fechar os textos dos conjuntos, merge | Prompt 2 |
| 6 cartas novas | **Commitadas em 2026-11-29, sem revisão de conteúdo** | commit `e2e5d96` na branch `feat/custom-bonuses` | Revisar datas e contradições, testar no jogo | Prompt 3 |
| Compartilhar o diário | **Spec em rascunho, nada implementado**, 7 decisões em aberto | branch `feature/daily-share`; spec `DAILY_SHARE.md` (só existe nessa branch) | Responder as decisões, uma por vez | Prompt 4 |
| Cartas diárias de dezembro | **Escritas, sem commit e sem publicar** (todos os dias de dezembro menos o 30), e o prazo é 1º de dezembro | `src/dailycards.js` na pasta de trabalho; padrão de escrita em `DAILY_CARDS.md` (novo, sem commit) | Escolher o evento do dia 30, commit, publicar na `main` | Prompt 5 |
| Contra o Relógio | Não começou | briefing [TIME_ATTACK_BRIEF.md](TIME_ATTACK_BRIEF.md) | Abrir o chat com o briefing | Prompt 6 |
| Desafios Semanais | Não começou | briefing [WEEKLY_CHALLENGES_BRIEF.md](WEEKLY_CHALLENGES_BRIEF.md) | Abrir o chat com o briefing | Prompt 6 |
| Ranking (parte C do cloud sync) | Alinhamento, na pergunta 1; sem spec nem código | Só anotações (resumidas no Prompt 7) | Decidir o que é ranqueado primeiro | Prompt 7 |

Os prompts estão em [RESUME_PROMPTS.md](RESUME_PROMPTS.md).

---

## 2. O que está em teste, em detalhe

### 2.1 Bônus de personalização (`feat/custom-bonuses`)

Planejado em 2026-10-28/29 e construído em 2026-10-31, a partir da v84. Quatro commits: spec, preview ligado, a feature, e um segundo passe (emblema abre a Carta do Jogador, espaço do ranking, conjuntos secretos, vestir um conjunto num toque).

**O que o jogador ganha:**

- **Recuperação**: o multiplicador tem degrau próprio. Um erro ainda derruba para 1×, mas, até voltar ao maior degrau da partida, ele sobe a cada 3 acertos em vez de 5. O contador de sequência continua zerando, então os troféus de sequência não mudam. Vale em **todos os modos, inclusive o diário**, e não depende de item nenhum. O cabeçalho passa a mostrar o multiplicador (×4).
- **Bônus por item**: 65 itens dão alguma coisa (mais pontos em um tipo de carta, dica ou pulo extra, primeira pista grátis, proteções). Itens iniciais não dão nada.
- **Conjuntos**: 24, dos quais 6 secretos (aparecem como ❓ até o jogador ter uma peça de cada categoria). Os extras abrem pelo número de peças vestidas.
- **Trajes**: os 6 troféus secretos de traje passam a recompensar quem veste o traje de novo.
- **Sinergias de origem**: 3 regras pelo tipo de troféu que deu os itens.
- **Carta do Jogador**: abre ao tocar o emblema na aba Progresso; vira para mostrar bônus, conjuntos ativos e "falta uma peça".

**Onde vale:** toda partida com vidas, menos o diário e o modo Livre. O conjunto de itens é fixado no começo da partida e vai junto na partida salva.

**Decisões já tomadas** (não rediscutir): bônus fora do diário e do Livre; Recuperação a cada 3 acertos; conjunto Chama Eterna sobe o teto do multiplicador para 40/48/64/80× conforme as peças; escudo de sequência na moldura Brasa **e** nos conjuntos mais difíceis; Carta do Jogador como carta que vira, aberta pelo avatar; temas dão +10% de XP, menos na partida que força o próprio tema; nenhuma mensagem sobre pontos durante a partida (proteções mostram um aviso curto); a tela de fim mostra fichas sem pontos.

**Tetos em vigor** (`BONUS_CAPS`, `src/bonuses.js`): +1 vida no início e +1 ganha na partida; +3 dicas e +3 pulos no início; +20% em bônus de "toda carta"; +60% somados numa carta; 2 proteções por partida; multiplicador até 80×.

**O que falta:**

1. **O teste do desenvolvedor**, pelo roteiro [RELEASE_V85_VALIDATION.md](RELEASE_V85_VALIDATION.md): o que a máquina já conferiu (conta da Recuperação igual à da spec, tetos respeitados em todas as combinações de itens, textos nos dois idiomas), o que só dá para validar jogando, e as 7 decisões que liberam o lançamento. Nenhum número foi mexido desde a construção; a spec diz que são "primeiros valores".
2. **Textos dos conjuntos** (`lore` / `lore_pt` dos 24 conjuntos em `src/bonuses.js`): são rascunhos. Como toda curiosidade, o tema de cada um é combinado com o desenvolvedor.
3. **Posição no ranking** na Carta do Jogador: é um espaço reservado (`playerRankLabel`, `src/ui.js`) até o ranking existir.
4. **Antes do merge:** `PREVIEW_ENABLED = false`, `sw.js` na versão da `main` + 1 (o `bonuses.js` já está na lista `FILES`), `main` trazida para a branch.
5. **Para o ranking:** placares por modo terão de ignorar os bônus ou ranquear só o diário. Está anotado na spec.

**Persistência:** nenhuma chave nova. `chronos_run` ganhou campos opcionais (`loadout`, `mult`, `bonus`), já registrados em [PERSISTENCE.md](PERSISTENCE.md) e [RUN_SAVE.md](RUN_SAVE.md). Partidas salvas antigas continuam carregando.

### 2.2 Cartas novas (commit `e2e5d96`, na branch dos bônus)

Seis cartas, todas depois da v84. O mesmo commit reescreveu a carta diária de 15 de março (Idos de Março) como "The Other Brutus".

| Carta | Data | Era | Modos (tags) |
|---|---|---|---|
| Hypatia / Hipátia | 355 | Classical | Greco-Romano |
| Shimon bar Yochai | 100 | Classical | Bíblico |
| Shoshenq I | −985 | Ancient | Oriental, Bíblico |
| Thales of Miletus / Tales de Mileto | −624 | Ancient | Greco-Romano |
| Pythagoras / Pitágoras | −570 | Ancient | Greco-Romano |
| Plantagenet Dynasty / Dinastia Plantageneta (intervalo) | 1154–1485 | Medieval | — |

Com elas o baralho vai a 563 cartas (393 + 170). Christopher Columbus e Himyarite Kingdom aparecem no diff só porque ganharam uma vírgula no fim (deixaram de ser a última da lista).

**Conferido em 2026-11-29:** o arquivo carrega sem erro; nenhuma carta com nome repetido; as seis têm todos os campos, 3 pistas em cada idioma, o mesmo número de fatos em inglês e português, culturas que existem na tabela `CULTURES`, e nenhuma pista com número de ano.

**Não conferido:** datas contra fontes, contradições com as outras cartas (por exemplo, fatos de Hipátia contra as cartas de Alexandria; a Dinastia Plantageneta contra as cartas da Guerra dos Cem Anos e de Ricardo III), se as relações das pistas batem com os anos das cartas citadas, e o teste dentro do jogo.

**Atenção à branch:** as cartas foram commitadas na branch dos bônus, não na `main`. Para publicá-las sem os bônus é preciso levar só esse commit para a `main` (`git cherry-pick e2e5d96`, que aplica limpo porque `cards.js` e `dailycards.js` eram iguais nas duas) e subir o `sw.js` da `main` à parte: o `sw.js` da branch lista o `bonuses.js`, que não existe na `main`.

### 2.3 Compartilhar o diário (`feature/daily-share`)

Dois commits, de 2026-10-26: preview ligado e a spec `DAILY_SHARE.md`. **Nenhum código.** A spec só existe nessa branch; para ler sem trocar de branch: `git show feature/daily-share:documentation/DAILY_SHARE.md`.

**Proposta da spec** (ainda não aprovada): texto sem spoiler com uma grade de 18 quadrados, um por carta, em 3 linhas de 6 (🟩 de primeira, 🟨 depois de errar, 🟥 a carta que custou a última vida, ⬛ não tirada); número do dia contado de 1º de março de 2026; tentativa, pontos e sequência de dias; link do jogo. Envio por `navigator.share`, depois área de transferência, depois um campo selecionável. Um registro de jogadas (`h`/`m`, até 21 letras) entra na partida salva e, na opção recomendada, no registro do dia, e serve também ao ranking futuro.

**Achado importante da análise:** no diário um erro não gasta a carta (ela volta para a mão). Por isso "um quadrado por jogada", como estava no briefing, daria mais de 18 quadrados numa vitória com erros. A spec propõe um quadrado por carta.

**Decisões em aberto, nenhuma respondida:** (1) grade por carta ou por jogada, linhas de 6 ou 9; (1b) onde guardar o registro: só na partida salva, ou também no registro do dia; (2) qual tentativa é compartilhada; (3) dias recuperados; (4) diário de teste do preview; (5) sequência no texto; (6) recompensa por compartilhar (recomendação: nenhuma); (7) idioma do texto. Falta também confirmar a URL pública.

**Se a Recuperação for publicada antes:** ela muda a pontuação do diário, e a spec diz que o registro de jogadas basta para recalcular os pontos. Isso continua valendo, mas a conta passa a ser a do multiplicador com Recuperação.

---

## 3. Pendências soltas

- **Cartas diárias:** 137 dos 366 dias têm carta. Cobertura contínua de 28 de julho a 30 de novembro, mais datas soltas (dias de troféu e de tema, como 1º de janeiro, 15 de março e 14 de julho). Em dezembro só existe o dia 25. **A partir de 1º de dezembro de 2026, quem vencer o diário vê "A carta deste dia ainda está sendo escrita" no lugar da carta do dia.** Nada quebra, mas a recompensa some. Em 30/nov dezembro estava escrito na pasta, sem commit, menos o dia 30 (o Código de Justiniano entrou em vigor em 29 de dezembro de 534, e foi para o dia 29 como segunda carta, ao lado de Pocahontas). O padrão de escrita está em `DAILY_CARDS.md`. Mesmo prontas, as cartas só chegam ao jogador com uma publicação na `main`.
- **Curiosidades de 5 títulos de nível:** Aluno, Escriba, Cronista, Historiador e Guardião de Alexandria não têm `trivia` (`PLAYER_TITLES`, `src/progression.js`). Os primeiros candidatos foram recusados; é preciso propor temas novos.
- **Roteiro da personalização, fases que faltam:** 1 (mostrar a próxima recompensa na tela de fim e na aba Progresso), 5 (fontes extras de XP: troféus, descobertas, diário) e 6 (prestígio depois do nível 100). As fases 2, 3 e 4 estão publicadas.
- **Testes no celular sem confirmação registrada:** partida salva (v52), áudio no iPhone (v54) e títulos (v58) constavam como "teste no celular pendente" nas anotações de outubro. Um mês de uso provavelmente já respondeu; registrar aqui se algo apareceu.
- **Documentação desatualizada:**
  - `README.md` fala em "1200+ cartas", 6 modos e um link `docs/CLAUDE.md` que não existe.
  - `PERSISTENCE.md` diz "revisado contra a v51" no cabeçalho, embora as linhas tenham sido atualizadas até a v84 e para os bônus.
  - `REPOSITORY_SUMMARY.md` e a seção *Improving Performance* de `documentation/CLAUDE.md` ainda citam tamanhos antigos do `cards.js`.
- **Sem tags no git:** as versões só existem no número do `sw.js` e nas mensagens de commit.

---

## 4. Resumo das últimas atualizações (o que já está na `main`)

De meados de outubro até a v84. A versão é a do `sw.js` no commit, quando a mensagem informa.

### Progressão e modos de jogo (15 a 17 de outubro, v26 → v48)

- **Níveis e XP** (v31), títulos por nível e a página de progresso; novo filtro de eras (v30).
- **Troféus em seções**, com novos troféus de coleção, paradoxo e sequência (v34); troféus liberados **no meio da partida** e uma fila única de avisos (v35).
- **Estatística por carta** (`chronos_card_stats`, v36); **domínio de era e recordes por modo** na aba Progresso (v37).
- **Modo de jogo como eixo único**: Vidas, Revisão e Livre (v42). Livre sem XP nem troféus, com dicas e pulos ilimitados (v43). **Revisão** com baralho montado pelas cartas que o jogador erra (v44).
- **Troféus de longo prazo** com barra de progresso (v46), troféus de habilidade e secretos (v47), e **famílias de troféus**: um cartão por feito, que sobe de nível (v48).
- Primeiros emblemas, um por título (v41).

### Personalização (18 a 21 de outubro, v50 → v62)

- **Fase 2** (v50): itens liberados por selo de domínio e por troféu secreto, avisos de item novo, curiosidade em cada item, e o **modo preview**.
- Melhor sequência por modo nos recordes; seções que dobram (v51).
- **Fase 4** (v58): títulos viram itens escolhíveis; itens liberados ficam liberados para sempre (`chronos_custom_known`); 13 títulos de troféu.
- Lista de títulos com rolagem própria (v59); domínio por modo de jogo e pistas em ciclo no Livre (v60); a moldura do perfil nas cartas de toda partida com vidas (v61).
- **Fase 3** (v62): efeitos de acerto e temas da linha do tempo. Seis temas escuros (Clássico, Luz de Vela, Céu Noturno e um por cultura); temas de cultura liberados com recorde de 1.000 pontos e sempre vestidos nas partidas da cultura.

### Persistência, login e sincronização (18 a 20 de outubro, v52 → v55)

- **Contrato de persistência** ([PERSISTENCE.md](PERSISTENCE.md)): toda chave do `localStorage` registrada com sua regra de mescla.
- **Parte A** (v52): a partida em andamento é salva e retomada ao reabrir ([RUN_SAVE.md](RUN_SAVE.md)).
- **Parte B1** (v53): login com Google pelo Supabase, CSP, texto guardado sempre escapado, página de privacidade. Testado em Android e iPhone.
- Correção de volume e mudo no iPhone (v54).
- **Parte B2** (v55): sincronização do progresso entre aparelhos, com mescla por tipo de dado ([CLOUD_SYNC_SPEC.md](CLOUD_SYNC_SPEC.md)).
- Visão de domínio por era no Compêndio (v56); troféu secreto Os Caçadores da Arca Perdida (v57).

### Interface e toque (22 e 23 de outubro, v63 → v76)

- **Culturas normalizadas** nas cartas, que deixam de aparecer para o jogador (v63).
- **Um som sintetizado para cada efeito de acerto** (v64).
- A mensagem de erro diz **quanto mover a carta**.
- **Botão voltar** fecha só o painel de cima; folhas fecham **arrastando para baixo**; **deslizar** troca as abas de Histórico e Troféus; botão Fatos na curiosidade; o último erro aparece na linha do tempo salva.
- **Aba Sequência compacta**: calendário primeiro, um botão só para o diário (v76).

### Conteúdo e troféus (22 a 25 de outubro, v71 → v84)

- **Revisão das pistas de todas as cartas** (v71): âncora na data da carta, progressão ampla → geração → precisa, nenhum número de ano. Anos corrigidos: Arkhipov 1926, Carlos Magno 748, Urbano II 1035, Elias −900, Daniel −620, Akhenaton −1373, Sargão −2354, Narmer −3120. Império Acádio novo; Macabeus e Bar Kokhba viraram intervalos.
- **34 cartas novas** (v77/v78): história do Brasil, figuras do século XX, dinastias.
- **Reforma dos troféus** (v79): seção Eventos (Carpe Diem, Idos de Março, Sexta-feira 13 e outros dias do calendário), troféus de traje, coleções por domínio e por descoberta, a tag `war`, Dia Perfeito, Monte Rushmore; cartas diárias fixadas na data do troféu.
- **Modos secretos Estados Unidos e Brasil**, abertos pelos troféus Monte Rushmore e Terra Brasilis, com tema próprio e 10 cartas novas. Carta do Maracanã no lugar do Maracanaço.
- **Diários temáticos** (v84): em 18 datas o baralho do diário sempre traz certas cartas, sem anunciar o tema. O preview joga o diário de qualquer dia. Cartas novas (Carras, Lei do Ventre Livre, Colombo, Himiar), Cativeiro da Babilônia e Marco Polo como intervalos, cartas diárias de novembro.

---

## 5. Lançamento da próxima versão (v85)

A `main` está na v84 desde 25 de outubro. O que existe pronto ou quase:

| Candidato | Estado | Risco de publicar agora |
|---|---|---|
| 6 cartas novas + carta diária de 15 de março reescrita | Commitadas na branch dos bônus; estrutura conferida; falta a revisão de conteúdo e o teste no jogo | Baixo. Só acrescenta cartas |
| Bônus, conjuntos, Recuperação, Carta do Jogador | Construído, **sem o teste do desenvolvedor** | Médio. Muda a pontuação de todos os modos (Recuperação) e os números são provisórios. Recordes feitos com números errados não voltam atrás |
| Cartas diárias de dezembro | Sendo escritas em outro chat (dias 1 a 17 prontos, sem commit) | Baixo. Sem elas, dezembro fica quase todo sem carta do dia; é o item com prazo |

**Escopo: a decidir pelo desenvolvedor.** Dois caminhos:

**A. Só conteúdo (v85 agora, bônus depois).** Para o jogador: seis cartas novas no baralho, nada mais muda.

1. Revisar as cartas (Prompt 3) e commitar as correções na branch.
2. Com a pasta limpa (o chat das cartas diárias já commitou o trabalho dele): `git checkout main`, `git pull`, e `git cherry-pick` dos commits de conteúdo da branch (`e2e5d96`, as correções da revisão e, se prontas, as cartas diárias). Suba o `sw.js` **da `main`** para v85 à mão: não traga o commit `7d2aca6`, porque o `sw.js` da branch lista o `src/bonuses.js`, que não existe na `main`. Confira que `PREVIEW_ENABLED` está `false` em `src/progression.js`. Para ter esta documentação na `main` antes do merge dos bônus, `git cherry-pick` também dos commits `docs:` de 29/nov (não tocam em código).
3. Abrir o jogo localmente a partir da `main` e conferir: sem erros no console, as cartas novas aparecem nos modos certos, nos dois idiomas.
4. Commit (`content: …`) e `git push`. O GitHub Pages publica em poucos minutos.
5. Conferir no celular (seção *Post-Deployment Verification* de [CLAUDE.md](CLAUDE.md)).
6. Voltar para `feat/custom-bonuses` e fazer `git merge main`. No conflito do `sw.js`, fica a versão nova **e** a linha do `bonuses.js`.

**B. Tudo junto (bônus + cartas).** Para o jogador: a pontuação muda (errar custa menos no longo prazo), itens passam a dar bônus, aparece a Carta do Jogador.

1. Teste do desenvolvedor na branch e ajustes (Prompt 2), cartas revisadas (Prompt 3).
2. Na branch (as cartas e o `sw.js` v85 já estão commitados nela): `PREVIEW_ENABLED = false` em `src/progression.js`, e conferir na hora se a `main` continua na v84; se outro chat a subiu, o `sw.js` passa a ser a versão da `main` + 1.
3. `git merge main` na branch e teste local **sem preview**, nos dois idiomas, incluindo retomar uma partida salva antes da atualização.
4. `git checkout main`, `git merge --no-ff feat/custom-bonuses`, `git push`.
5. Conferir no celular.

**Se der errado depois de publicar:** `git revert` do commit ou do merge e **subir** o `sw.js` de novo (nunca voltar o número). Os dados do jogador ficam no aparelho e não são tocados; cuidado apenas para o cliente revertido não gravar na nuvem um formato diferente do que os outros aparelhos esperam.

**Em qualquer caminho:** rodar o checklist *Pre-Deployment* de [CLAUDE.md](CLAUDE.md), atualizar as seções 1 a 3 deste arquivo e, se quiser marcar a versão, `git tag v85`.

---

## 6. Como o desenvolvedor trabalha

Regras que valem para qualquer chat, reunidas das conversas anteriores:

- **Conversa em português.** Specs em inglês, como as existentes; briefings e este arquivo em português.
- **Nada é implementado antes da aprovação explícita.** Em discussão de desenho: analisar, propor, perguntar. Código só depois do "pode começar".
- **Uma decisão por vez**, esperando a resposta antes da próxima.
- **Toda decisão vem com a consequência prática para o jogador** ("na prática, o jogador vê…"), não só a técnica.
- **"Cartas"** quer dizer `CARDS` + `INTERVALS`. As cartas diárias (`dailycards.js`) só entram quando citadas, e são independentes do baralho: não se evita repetir assunto entre os dois, mas fatos e números nunca podem se contradizer.
- **Curiosidades** (itens, troféus, conjuntos): o tema de cada uma é combinado com o desenvolvedor antes de escrever.
- **Fluxo de uma feature:** `git status` primeiro (a pasta pode estar na branch de outro chat) → `main` atualizada → branch própria → `PREVIEW_ENABLED = true` → o desenvolvedor testa no navegador do computador → preview desligado, `sw.js` = `main` + 1, merge → teste no celular pelo GitHub Pages → se ficar ruim, reverter subindo a versão.
- **Strings com apóstrofo** são escritas com a ferramenta de edição, não com script (o escape já quebrou três vezes).
- **Login de teste:** usar uma conta Google secundária. O que é mesclado na conta real não se desfaz, a não ser apagando o usuário no painel do Supabase.

---

## 7. Mapa da documentação

| Arquivo | Para quê |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Regras do projeto e guias de tarefa (carta, troféu, modo, item, painel, service worker) |
| [PERSISTENCE.md](PERSISTENCE.md) | Registro de toda chave do `localStorage` e sua regra de mescla |
| [RUN_SAVE.md](RUN_SAVE.md) | Partida salva (parte A) |
| [CLOUD_SYNC.md](CLOUD_SYNC.md), [CLOUD_SYNC_SPEC.md](CLOUD_SYNC_SPEC.md), [SUPABASE_SETUP.md](SUPABASE_SETUP.md) | Login e sincronização (parte B) e a configuração feita no painel |
| [REVIEW_MODE.md](REVIEW_MODE.md) | Modo Revisão, estatística das cartas e domínio |
| [CUSTOM_BONUSES.md](CUSTOM_BONUSES.md) | Bônus, conjuntos, trajes, Recuperação, Carta do Jogador |
| [CULTURE_MODES_BY_ERA.md](CULTURE_MODES_BY_ERA.md) | Cartas dos modos culturais por era |
| [REPOSITORY_SUMMARY.md](REPOSITORY_SUMMARY.md) | Visão geral do código |
| `*_BRIEF.md` | Prompts de abertura de features que ainda não começaram |
| [RESUME_PROMPTS.md](RESUME_PROMPTS.md) | Prompts para retomar o que está em andamento e para lançar a versão |
| [RELEASE_V85_VALIDATION.md](RELEASE_V85_VALIDATION.md) | Roteiro do que validar antes de aprovar a v85 |
