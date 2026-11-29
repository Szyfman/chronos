# Compartilhar o Diário — Briefing de abertura

Prompt para iniciar a conversa dedicada ao compartilhamento do resultado do desafio diário. Escrito em 2026-10-25, contra a v84.

---

Vamos construir o **compartilhamento do resultado do desafio diário** no **Chronos** (`C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos`), numa branch dedicada, com o modo preview ligado. Converse comigo em português.

## Por que esta feature

O diário já é igual para todo mundo: 18 cartas tiradas de uma seed da data. Falta um jeito de o jogador mostrar o resultado a amigos sem entregar as respostas. Foi isso que fez o Wordle crescer de 90 para mais de 300 mil jogadores em cerca de dois meses: o botão de compartilhar com uma grade de emojis. O objetivo aqui é trazer jogadores novos por indicação, com o menor custo possível.

## Antes de propor qualquer coisa, leia

- `CLAUDE.md` (raiz) e `documentation/CLAUDE.md`: regras do projeto (JS puro, sem build, bilíngue, offline-first, separação state/game/ui).
- `documentation/PERSISTENCE.md`: contrato de tudo que vai para o `localStorage`, com regra de mescla para o sync.
- `documentation/RUN_SAVE.md`: a partida em andamento é salva e retomada. O que for necessário para gerar o compartilhamento no fim não pode se perder se o app fechar no meio.
- `documentation/CLOUD_SYNC_SPEC.md`, seções *Data per key* e *daily record*: como os registros do diário são mesclados entre aparelhos.
- `src/game.js`, todo o bloco do diário: `_beginDailyRun`, `_commitDailyAttempt`, `_saveDailyResult`, `_renderDailyGameover`, `_dailyStatus`, recuperação (`_launchRecover`, `chronos_recover_*`), `startTestDaily` (diário de teste do preview), `_withDateCards` e `src/dailythemes.js` (diários temáticos).
- `src/ui.js`: `renderStreakTab` e o calendário (`_renderCalMonth`, `toggleDailyEntry`), `queueNotice` e o padrão de painéis e botão voltar (`_pushNavState` / `_popNavState`).
- `src/progression.js`: bloco *PREVIEW (TEST) MODE*.
- Memória do ranking (parte C, ainda não começou): o ranking vai usar o diário como arena e vai precisar de um **registro de jogadas** da partida. Desenhe o compartilhamento de forma que esse registro sirva às duas coisas, sem antecipar o ranking.

## Como vamos trabalhar

1. **Não implemente nada antes da minha aprovação.** Primeiro analise o código e escreva a especificação em `documentation/DAILY_SHARE.md`, no estilo de `REVIEW_MODE.md` e `RUN_SAVE.md` (em inglês, como as outras specs), com o desenho e as **decisões em aberto**.
2. **Uma decisão por vez.** Faça as perguntas em sequência e espere minha resposta antes da próxima.
3. Para cada decisão, diga a **consequência prática para o jogador** (o que ele vê, o que muda para ele), não só a técnica.
4. **Branch:** antes de qualquer edição, rode `git status` (a pasta é compartilhada com outros chats e pode estar em outra branch). Atualize a `main` (`git pull`) e crie `feature/daily-share` a partir dela.
5. **Preview:** na branch, ligue `PREVIEW_ENABLED = true` (`src/progression.js`). Eu testo abrindo o jogo localmente. O preview nunca grava no `localStorage`.
6. **Antes do merge:** `PREVIEW_ENABLED = false`, suba a versão do `sw.js` para **a versão atual da `main` + 1** (outros chats também sobem a versão; confira na hora do merge, não agora), atualize a `main` e resolva os conflitos, faça o merge. Depois eu testo no celular. Se não ficar bom, revertemos subindo a versão para frente.
7. Todo texto de interface é bilíngue (en e pt), com paridade total, e o texto compartilhado também.
8. Commits no formato do projeto (`feat:`, `fix:`, `docs:`…), um por etapa lógica.

## O que já existe e o que falta

- O diário tem 18 cartas, 3 tentativas por dia, vidas e **nem dicas nem pulos** (`hints=0; skip=0`).
- O registro do dia (`chronos_daily_YYYY-MM-DD`) guarda `attempts`, `won`, `score`, `placed` e `timeline` (as cartas colocadas), mas **não guarda a sequência de acertos e erros**. Nem a partida salva (`chronos_run`) guarda essa sequência hoje.
- Não existe nenhum código de compartilhamento (`navigator.share` ou clipboard).
- Há tentativas de recuperação (dias passados, só para liberar a carta do dia) e o diário de teste do preview (`startTestDaily`, que não grava nada).

## Ponto de partida do desenho (proponha, não está decidido)

**Texto compartilhado**, sem nenhum spoiler (nunca nome de carta, ano ou tema que revele as cartas):

```
Chronos #239 🕰️ 3ª tentativa
🟩🟩🟩🟥🟩🟩🟩🟩🟩🟥🟩🟩🟩🟩🟩🟩🟩🟩
18/18 · 412 pts · 🔥 12 dias
https://szyfman.github.io/chronos/
```

- Um quadrado por jogada, na ordem: 🟩 acerto, 🟥 erro. Proponha o que mostrar para as cartas não jogadas numa derrota (⬛?) e se a grade quebra em linhas.
- `#N` = número do dia contado a partir de `DAILY_EPOCH_YEAR` / `DAILY_EPOCH_MONTH` (março de 2026), igual em todos os aparelhos para a mesma data local.
- Indicar a tentativa (1ª, 2ª, 3ª), porque vencer na 1ª vale mais para quem lê.
- Pontos, cartas colocadas e sequência de dias. Proponha o que entra e o que fica de fora.
- O link é o do GitHub Pages (repositório `Szyfman/chronos`, `start_url` `/chronos/` no `assets/manifest.json`). Confirme a URL pública comigo.

**Como compartilhar:**
- `navigator.share({ text })` quando existir (celular). Senão `navigator.clipboard.writeText` com o aviso "Copiado!" por `queueNotice`. Se nenhum dos dois existir, mostre o texto num campo selecionável.
- Isso não fere a regra "só `sync.js` acessa a rede": quem envia é o sistema do aparelho, por escolha do jogador. Registre esse entendimento em `documentation/CLAUDE.md`.

**Onde aparece o botão:**
- Na tela de fim do diário (`_renderDailyGameover`), em vitória e em derrota.
- Decisão em aberto: também no calendário da aba Sequência, para dias passados? Isso exige guardar a sequência no registro do dia.

**Prévia do link (opcional):** tags Open Graph estáticas no `index.html` (`og:title`, `og:description`, `og:image` com um ícone que já existe), para o link aparecer bonito no WhatsApp. Diga se o GitHub Pages serve isso bem e qual imagem usar.

## Decisões em aberto, para propor na especificação

1. **Registro de jogadas:** onde guardar a sequência de acertos e erros.
   - (a) Só em memória e na partida salva (novo campo em `RUN_SAVE.md`): compartilha apenas na tela de fim.
   - (b) Também no `chronos_daily_*` (campo novo, registrado em `PERSISTENCE.md` e ensinado ao `sync.js`, conforme o checklist item 12): permite compartilhar depois pelo calendário e serve ao ranking futuro.

   Pense na mescla: o registro do dia mantém "a melhor partida" e a sequência tem que viajar junto com ela. Pense no tamanho (18 posições) e na poda de 120 dias. Também decida se o campo é opcional (sem subir o `SYNC_SCHEMA`).
2. **Qual tentativa compartilhar:** a última jogada ou a melhor do dia?
3. **Recuperação:** compartilhar dias recuperados? Se sim, como diferenciar ("recuperado")?
4. **Diário de teste do preview:** pode compartilhar, mas marcado como teste, ou o botão fica escondido?
5. **Sequência de dias** no texto: de onde vem (`_calcStreak`) e o que mostrar quando for 0 ou 1.
6. **Troféu ou recompensa por compartilhar?** Lembre que não dá para saber se o compartilhamento foi de fato enviado. Recomendo não ter, mas exponha os prós e contras.
7. **Idioma:** o texto sai no idioma atual do jogo. Confirme.

## Restrições obrigatórias

- **Sem spoiler** em nenhuma combinação.
- Nada novo depende de rede, e o jogo continua funcionando offline. Se compartilhar falhar, só aparece um aviso.
- Qualquer chave nova ou campo novo no `localStorage` segue `PERSISTENCE.md` (carregar em `loadSavedProgress`, registrar a regra de mescla, ensinar ao `sync.js`, validar tipo e tamanho).
- O que for contado durante a partida acontece **no evento** ou **no `endGame`**, nunca em outro lugar. O que vive só em memória e muda o fim entra na partida salva.
- Retomar uma partida salva não pode perder nem duplicar a sequência.
- Texto vindo do armazenamento vai para a tela por `textContent` ou `esc()`, nunca por `innerHTML` cru.
- Não mude regras, pontuação nem seed do diário.

## Testes que espero ver

- Vitória na 1ª tentativa, derrota, vitória na 3ª, dia já vencido, dia recuperado e diário de teste do preview.
- Fechar o app no meio do diário, reabrir, terminar e compartilhar: a grade tem que estar completa e correta.
- Celular com `navigator.share`, desktop sem ele (clipboard) e um navegador sem clipboard (fallback).
- Os dois idiomas e os dois temas (claro e escuro).
- Se o registro for para a nuvem: dois aparelhos na mesma conta jogando o mesmo dia, e a mescla mantendo a sequência da melhor partida.
