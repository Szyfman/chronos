# Contra o Relógio — Briefing de abertura

Prompt para iniciar a conversa dedicada ao modo Contra o Relógio. Escrito em 2026-10-25, contra a v84.

---

Vamos construir o modo **Contra o Relógio** no **Chronos** (`C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos`), numa branch dedicada, com o modo preview ligado. Converse comigo em português.

## Por que esta feature

As partidas de hoje são longas: com vidas, uma partida boa passa de 30 cartas. Falta uma partida curta, de um ou dois minutos, para a fila do banco, com uma pontuação fácil de comparar e vontade de "só mais uma". Também é uma candidata natural a ranking no futuro, mas o ranking (parte C) **não** entra aqui.

## Antes de propor qualquer coisa, leia

- `CLAUDE.md` (raiz) e `documentation/CLAUDE.md`: regras do projeto (JS puro, sem build, bilíngue, offline-first, separação state/game/ui). Leia com atenção *Adding a New Game Mode*, *Modifying the Scoring System* ("não mude a pontuação sem justificativa") e *Adding a New Trophy*.
- `documentation/REVIEW_MODE.md`: é o melhor exemplo de como um modo de jogo novo foi especificado (`PLAY_MODE_RULES`, troféus permitidos, XP, recordes, mastery).
- `documentation/PERSISTENCE.md`: contrato do `localStorage`, com o momento da contagem (evento ou fim) e as regras de mescla.
- `documentation/RUN_SAVE.md`: a partida em andamento é salva e retomada. O tempo restante é estado da partida.
- `src/game.js`: `PLAY_MODE_RULES`, `playModeRules`, `trophyAllowedInMode`, `initGame`, `attemptPlacement`, `streakMultiplier`, `recordCardResult`, `endGame`, `buildPool` e o filtro de eras.
- `src/ui.js`: `startGame`, `selectLives` / `selectReview` / `syncPlayModeButtons`, `drawCard`, `showFeedback`, `showFact` (a curiosidade que aparece após um acerto, controlada por `chronos_placed_trivia`), `renderSideBtns` e o fluxo de notices (`queueNotice`).
- `src/state.js`, `src/runsave.js` (`RUN_SAVE_FLAGS`, `saveRun`, `_parseRun`), `src/progression.js` (`RECORD_MODES`, `recordModeResult`, `awardXp`, bloco *PREVIEW (TEST) MODE*), `src/trophies.js` e `src/sfx.js`.

## Como vamos trabalhar

1. **Não implemente nada antes da minha aprovação.** Primeiro analise o código e escreva a especificação em `documentation/TIME_ATTACK.md`, no estilo de `REVIEW_MODE.md` (em inglês, como as outras specs), com uma tabela de regras comparando Vidas, Revisão, Livre e Contra o Relógio, e com as **decisões em aberto**.
2. **Uma decisão por vez.** Faça as perguntas em sequência e espere minha resposta antes da próxima.
3. Para cada decisão, diga a **consequência prática para o jogador**, não só a técnica.
4. **Branch:** antes de qualquer edição, rode `git status` (a pasta é compartilhada com outros chats e pode estar em outra branch). Atualize a `main` (`git pull`) e crie `feature/time-attack` a partir dela.
5. **Preview:** na branch, ligue `PREVIEW_ENABLED = true` (`src/progression.js`). Proponha ajudas de teste só do preview, por exemplo um cronômetro curto (10 s) para testar o fim da partida. O preview nunca grava no `localStorage`.
6. **Antes do merge:** `PREVIEW_ENABLED = false`, suba a versão do `sw.js` para **a versão atual da `main` + 1** (outros chats também sobem a versão; confira na hora), atualize a `main` e resolva os conflitos, faça o merge. Depois eu testo no celular. Se não ficar bom, revertemos subindo a versão para frente.
7. Todo texto de interface é bilíngue (en e pt), com paridade total.
8. Commits no formato do projeto, um por etapa lógica.

## Ponto de partida do desenho (proponha, não está decidido)

- **Regra base:** um cronômetro (60 ou 90 s?) e coloca-se o máximo de cartas possível. Sem vidas: um erro custa tempo (por exemplo, menos 5 s) e zera a sequência. A partida acaba quando o tempo chega a zero ou o baralho acaba.
- **Pontuação:** a fórmula atual (10 de base, intervalos de 10 a 30, multiplicador de sequência até 32×), sem mudanças, a menos que você justifique. Avalie um bônus de tempo e se faz sentido.
- **Onde fica no menu:** é a decisão de arquitetura principal (veja abaixo).

## Decisões em aberto, para propor na especificação

1. **Arquitetura:** Contra o Relógio é
   - (a) um **quarto modo de jogo** no eixo Vidas, Revisão e Livre (`PLAY_MODE_RULES.timed`), combinável com Clássico, Impérios, Personagens e o filtro de eras; ou
   - (b) um **modo próprio** no eixo de `gameMode`, com baralho fixo, como as culturas?

   Recomende uma opção e mostre o que cada uma significa no menu e nos recordes.
2. **Duração e penalidade:** quanto tempo, quanto custa um erro, se um acerto devolve tempo.
3. **O que pausa o relógio:**
   - a animação de acerto ou erro (cerca de 700 ms);
   - a curiosidade após o acerto (recomendo não mostrar no modo cronometrado ou pausar o relógio; proponha);
   - o painel de confirmação "Encerrar partida";
   - o app ir para segundo plano (`visibilitychange`).
4. **Dicas e pulos:** existem? Custam tempo?
5. **Fechar e reabrir o app:** o tempo restante entra na partida salva (campo novo em `RUN_SAVE.md`). Ao reabrir, a partida volta **pausada**, com "toque para continuar" e uma contagem de 3 s? Garanta que fechar o app nunca dê tempo extra nem tire tempo.
6. **XP:** o XP é a pontuação final. Uma partida de 60 s rende muito menos pontos que uma com vidas. Proponha um equilíbrio (XP cheio? multiplicador?) e mostre números.
7. **Recordes:** um recorde por combinação (Clássico cronometrado, Impérios cronometrado…)? Isso cria ids novos em `RECORD_MODES` e `chronos_mode_records`, que o `sync.js` e a partida salva aceitam por lista. Registre em `PERSISTENCE.md`.
8. **Estatística das cartas e domínio de era:** erros sob pressão devem contar para o domínio e para o baralho da Revisão? Use as regras de `mastery` em `PLAY_MODE_RULES` (`'all'`, `'hits'`, `'none'`) e o `amiss`.
9. **Troféus:** quais seções valem (`trophyAllowedInMode`) e quais não fazem sentido (por exemplo, The End of History). Proponha **troféus novos** do modo (cartas em 60 s, sem erro…). Pelo mapa de recompensas da personalização, troféus de habilidade dão **efeitos de acerto**. Cada item novo leva uma curiosidade histórica bilíngue, que escolhemos juntos.
10. **Interface:** relógio visível (barra ou número), aviso nos últimos 10 s (cor e som em `sfx.js`), "−5 s" ao errar, e uma tela de fim com cartas por minuto e o recorde. Respeite `prefers-reduced-motion`.
11. **Histórico e linha do tempo salva:** a partida vai para o histórico como as outras? Com selo do modo (`modeBadgeLabel`)?
12. **Ranking futuro:** o Clássico usa `Math.random`, então o placar não pode ser validado no servidor. Não implemente ranking. Só diga o que deixar pronto (por exemplo, um baralho com seed opcional) sem complicar agora.

## Restrições obrigatórias

- O relógio usa tempo real medido (`performance.now()` ou `Date.now()` por diferença), não contagem de `setInterval`, que atrasa com a aba em segundo plano e com celular lento.
- A lógica do relógio fica em `game.js` e o desenho em `ui.js`, sem pular camadas.
- Qualquer chave nova ou campo novo segue `PERSISTENCE.md` (carregar em `loadSavedProgress`, registrar a regra de mescla, ensinar ao `sync.js`, validar).
- O que for contado durante a partida acontece **no evento** ou **no `endGame`**. Retomar a partida não pode contar nada duas vezes.
- O diário continua sempre com Vidas, e o Contra o Relógio não afeta o diário.
- A Revisão e o Livre continuam funcionando igual.

## Testes que espero ver

- Partida completa até o tempo zerar, até o baralho acabar e encerrada no botão.
- Erro tirando tempo, inclusive com menos tempo restante que a penalidade.
- App em segundo plano, fechado e reaberto no meio, e atualização do service worker no meio da partida.
- Celular lento (throttling de CPU no DevTools): o relógio continua certo.
- XP, recorde, troféus e estatísticas de cartas conferidos depois de uma partida, e nada contado duas vezes depois de retomar.
- Os dois idiomas, os dois temas e toque e mouse.
