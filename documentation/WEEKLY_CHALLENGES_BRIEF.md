# Desafios Semanais — Briefing de abertura

Prompt para iniciar a conversa dedicada aos desafios semanais. Escrito em 2026-10-25, contra a v84.

---

Vamos construir os **Desafios Semanais** no **Chronos** (`C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos`), numa branch dedicada, com o modo preview ligado. Converse comigo em português.

## Por que esta feature

Hoje o motivo diário para abrir o jogo é o desafio diário. Fora dele, falta um objetivo de médio prazo que leve o jogador a experimentar partes do jogo que ele não usa: eras que evita, a Revisão, os modos culturais, o Compêndio. Os desafios semanais fazem isso. Eles renovam toda semana, dão recompensa e, com o login e o sync que já existem, o progresso vale em todos os aparelhos. O Duolingo atribui parte da sua retenção a missões desse tipo.

## Antes de propor qualquer coisa, leia

- `CLAUDE.md` (raiz) e `documentation/CLAUDE.md`: regras do projeto (JS puro, sem build, bilíngue, offline-first, separação state/game/ui).
- `documentation/PERSISTENCE.md`, **com atenção especial**: o progresso de um desafio é um contador, e contadores são o caso mais difícil da mescla entre aparelhos (seção *Merge rules*, regra **counter**, e o checklist, sobretudo os itens 4, 5 e 12).
- `documentation/CLOUD_SYNC_SPEC.md`: como o `sync.js` guarda contribuições por aparelho (`_syncFold`) e como uma chave nova é ensinada ao sync.
- `documentation/RUN_SAVE.md` e `src/runsave.js`: retomar uma partida não pode contar nada duas vezes.
- `documentation/REVIEW_MODE.md`: as regras por modo (`PLAY_MODE_RULES`). O que conta em Vidas, Revisão e Livre precisa seguir a mesma lógica.
- `src/game.js`: `attemptPlacement`, `recordCardResult`, `checkTrophies`, `endGame`, o bloco do diário (`_dailyStatus`, `_calcStreak`, `_dayStamp`) e `trophyProgress` (barras de progresso).
- `src/progression.js`: `awardXp`, `RECORD_MODES`, `recordModeResult`, `CUSTOMIZATIONS` (tipos de `unlock`), `checkCustomUnlocks` e o bloco *PREVIEW (TEST) MODE*.
- `src/ui.js`: `renderProgress` (aba Progresso), `queueNotice`, a tela de fim e o padrão de painéis e botão voltar.
- `src/trophies.js`: seções, famílias e o troféu de longo prazo com barra de progresso.

## Como vamos trabalhar

1. **Não implemente nada antes da minha aprovação.** Primeiro analise o código e escreva a especificação em `documentation/WEEKLY_CHALLENGES.md`, no estilo de `REVIEW_MODE.md` (em inglês, como as outras specs), com o catálogo de desafios, as regras e as **decisões em aberto**.
2. **Uma decisão por vez.** Faça as perguntas em sequência e espere minha resposta antes da próxima.
3. Para cada decisão, diga a **consequência prática para o jogador**, não só a técnica.
4. **Branch:** antes de qualquer edição, rode `git status` (a pasta é compartilhada com outros chats e pode estar em outra branch). Atualize a `main` (`git pull`) e crie `feature/weekly-challenges` a partir dela.
5. **Preview:** na branch, ligue `PREVIEW_ENABLED = true` (`src/progression.js`). Proponha ajudas de teste só do preview: trocar a semana exibida, ver o catálogo inteiro, simular um desafio quase completo. O preview nunca grava no `localStorage`.
6. **Antes do merge:** `PREVIEW_ENABLED = false`, suba a versão do `sw.js` para **a versão atual da `main` + 1** (outros chats também sobem a versão; confira na hora), atualize a `main` e resolva os conflitos, faça o merge. Depois eu testo no celular. Se não ficar bom, revertemos subindo a versão para frente.
7. Todo texto de interface é bilíngue (en e pt), com paridade total.
8. Commits no formato do projeto, um por etapa lógica.

## Ponto de partida do desenho (proponha, não está decidido)

- **3 desafios por semana**, de dificuldades diferentes (fácil, médio, difícil), renovados toda **segunda-feira à 00:00, no horário local**.
- **Os mesmos para todo mundo**, sorteados por uma seed da semana (como o diário faz com a data), para que amigos comentem os mesmos desafios.
- **Catálogo de tipos**, com parâmetros. Exemplos a validar:
  - acertar N cartas de uma era (com ou sem o filtro de eras ligado?);
  - terminar uma partida de Revisão;
  - jogar 2 modos culturais diferentes;
  - chegar a uma sequência de N acertos;
  - vencer o diário N dias da semana;
  - descobrir N cartas novas no Compêndio;
  - fazer X pontos num modo.

  Quando o Contra o Relógio existir (está sendo feito em outra branch), entra como tipo novo. Não dependa dele agora.
- **Toque histórico:** cada semana pode ter um nome temático ("Semana Bizantina"), e cada desafio um título bilíngue. Proponha se vale a pena.
- **Recompensas:** XP e, para quem completar os três, algo mais (veja as decisões).

## Decisões em aberto, para propor na especificação

1. **Contagem entre aparelhos (o ponto mais delicado).** O progresso é um contador. Somar entre aparelhos duplica e pegar o máximo perde progresso. Opções:
   - (a) **derivar** o progresso de dados que já são sincronizados (checklist item 4: "se dá para derivar, derive"), por exemplo `chronos_card_stats.last`, `chronos_daily_*` e `chronos_discovered`. Mostre quais tipos dá para derivar e quais não;
   - (b) contador com **contribuição por aparelho**, como XP e partidas jogadas (`_syncFold`);
   - (c) restringir o catálogo a tipos que se mesclam bem (**max** ou **union**).

   Recomende uma opção e mostre o que o jogador vê ao jogar no celular e no computador na mesma semana.
2. **Recompensa sem pagar duas vezes:** se dois aparelhos completam o mesmo desafio offline, o XP não pode entrar duas vezes. Proponha onde fica o "já resgatado" (**union** por id de semana e desafio) e como o XP é concedido uma vez só. Isso também toca a fase 5 do roteiro de personalização ("fontes extras de XP"), que estava adiada. Diga quanto XP é justo em relação a uma partida média (cerca de 400 XP).
3. **Recompensas além de XP:** um troféu de longo prazo (completar N semanas, com barra de progresso)? Um item de personalização? Pelo mapa de recompensas, troféus de longo prazo dão **molduras**. Cada item novo leva uma curiosidade histórica bilíngue, que escolhemos juntos.
4. **Resgate:** automático ao completar (com notice no meio da partida ou na tela de fim) ou com um botão "Resgatar"?
5. **O que conta por modo:** Livre não conta? Revisão conta? E o diário de teste do preview e as partidas de recuperação? Os modos secretos (EUA e Brasil)?
6. **Momento da contagem:** cada tipo conta **no evento** (carta colocada) ou **no fim** (`endGame`)? Retomar a partida salva não pode contar duas vezes.
7. **Virada da semana:** o que acontece com o progresso da semana anterior (some ou fica no histórico)? Uma partida que começa no domingo e termina na segunda conta para qual semana? E se o relógio do aparelho for mudado? Sem ranking, o risco é baixo, mas diga o que acontece.
8. **Onde aparece:** cartão no menu principal com o progresso, seção na aba Progresso, notice no meio da partida quando um desafio fecha, e resumo na tela de fim ("+2 cartas medievais: 9/15").
9. **Primeira semana e jogador novo:** desafios difíceis demais para quem está no nível 1? Proponha se a dificuldade depende do nível. Isso quebraria o "mesmos para todo mundo"; mostre o trade-off.
10. **Formato dos dados:** chave nova (por exemplo `chronos_weekly`), com shape, limite de tamanho, regra de mescla por campo, registro em `PERSISTENCE.md` e no `sync.js` (checklist item 12), e atualização do `privacy.html` (pt e en) se o dado for para a nuvem.

## Restrições obrigatórias

- O sorteio da semana é determinístico (seed), sem rede, e funciona offline.
- O catálogo de desafios é dado, em arquivo próprio (`src/weekly.js` ou dentro de `progression.js`; proponha). As regras de contagem ficam em `game.js` e `progression.js`, e o desenho em `ui.js`.
- Qualquer chave ou campo novo segue `PERSISTENCE.md` inteiro.
- Nenhum desafio exige jogar no modo Livre nem pode ser completado por ele, se as regras disserem que Livre não conta.
- Não altere as regras do diário, a pontuação nem as condições dos troféus que já existem.

## Testes que espero ver

- Completar cada tipo de desafio do catálogo.
- Retomar uma partida salva no meio sem contar duas vezes.
- A virada da semana (com uma ajuda do preview para simular a data).
- Dois aparelhos na mesma conta jogando a mesma semana, inclusive offline, sincronizando depois: o progresso fica certo e o XP não duplica.
- Logout e login de novo.
- Os dois idiomas, os dois temas e toque e mouse.
