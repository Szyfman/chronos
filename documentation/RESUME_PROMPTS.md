# Chronos — Prompts de retomada

Prompts para colar num chat novo e continuar de onde o trabalho parou. Cada um é independente. Escritos em 2026-11-29, contra a `main` na v84 e a pasta de trabalho em `feat/custom-bonuses`.

O estado descrito aqui envelhece. Todos os prompts mandam conferir o git e ler [PROJECT_STATUS.md](PROJECT_STATUS.md) antes de agir; se os dois discordarem, vale o git. Quando uma feature mudar de fase, atualize o prompt dela.

| # | Prompt | Quando usar |
|---|---|---|
| 1 | Lançar a nova versão | Para publicar a v85 |
| 2 | Bônus de personalização | Depois de jogar na branch e ter o que comentar |
| 3 | Cartas novas | Para fechar e revisar o lote em edição |
| 4 | Compartilhar o diário | Para responder as decisões da spec |
| 5 | Cartas diárias de dezembro | Antes de 1º de dezembro, de preferência |
| 6 | Contra o Relógio e Desafios Semanais | Features que ainda não começaram |
| 7 | Ranking | Para retomar o alinhamento |
| 8 | Retomada geral | Quando não souber por onde recomeçar |

---

## 1. Lançar a nova versão

```
Vamos lançar a próxima versão do Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos). Converse comigo em português.

Antes de qualquer coisa:
- Leia CLAUDE.md (raiz), documentation/CLAUDE.md e documentation/PROJECT_STATUS.md,
  principalmente a seção 5 (Lançamento).
- Rode git status, git branch -vv, git fetch e git log main -1. A pasta é compartilhada
  com outros chats: diga em que branch ela está, o que há sem commit e qual é a versão
  do sw.js na main agora. Se isso não bater com o PROJECT_STATUS.md, vale o git, e você
  me avisa da diferença.

O escopo eu decido com você. Os candidatos são:
(a) as cartas novas, commitadas na branch feat/custom-bonuses (commit e2e5d96);
(b) os bônus de personalização da branch feat/custom-bonuses (Recuperação, conjuntos,
    Carta do Jogador);
(c) as cartas diárias de dezembro, se já estiverem escritas.
Pergunte o que entra, dizendo para cada item o que muda para o jogador e o risco de
publicar agora. Se eu ainda não tiver testado os bônus, recomende deixá-los de fora.

Depois da minha resposta, monte o roteiro e execute um passo de cada vez:
1. Conferência antes de publicar: node --check em src/*.js e sw.js; carregar o cards.js e
   conferir nomes repetidos, campos faltando, 3 pistas por idioma e paridade en/pt nas
   cartas novas; PREVIEW_ENABLED = false no que for para a main; sw.js = versão da main + 1;
   nenhuma chave nova de localStorage fora do PERSISTENCE.md.
2. Me diga exatamente o que testar no navegador do computador e espere eu confirmar.
3. Só então commit, merge e push. Um push na main publica no GitHub Pages: peça minha
   confirmação antes do push, mostrando o que vai subir.
4. Me diga o que conferir no celular depois de publicado.
5. Atualize as seções 1 a 3 de documentation/PROJECT_STATUS.md, e os prompts de
   documentation/RESUME_PROMPTS.md que mudaram de fase.

Se algo der errado depois de publicar: git revert e sw.js para cima, nunca para baixo.

Atenção ao sw.js: ele difere entre a main e a feat/custom-bonuses (a branch lista o
src/bonuses.js, que não existe na main). Se só as cartas forem publicadas, o sw.js que
vai para a main tem a versão nova e NÃO tem a linha do bonuses.js; depois a main é
trazida de volta para a branch. documentation/CLAUDE.md também difere entre as duas.
```

---

## 2. Bônus de personalização — teste, ajuste e merge

```
Vamos retomar os bônus de personalização do Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos), na branch feat/custom-bonuses.
Converse comigo em português.

Onde paramos: a feature foi construída em 2026-10-31 e está aguardando o meu teste. Tem
bônus por item, 24 conjuntos (6 secretos), trajes, sinergias de origem, a Recuperação do
multiplicador e a Carta do Jogador. Os números são primeiros valores. As decisões de
desenho já foram tomadas e estão em documentation/CUSTOM_BONUSES.md e em
documentation/PROJECT_STATUS.md (seção 2.1): não reabra essas decisões, a não ser que eu
peça.

Antes de propor qualquer coisa, leia:
- CLAUDE.md (raiz), documentation/CLAUDE.md (seções Modifying the Scoring System e
  Adding a Customization Item) e documentation/PROJECT_STATUS.md.
- documentation/CUSTOM_BONUSES.md inteiro.
- src/bonuses.js (ITEM_BONUSES, CUSTOM_SETS, OUTFIT_REWARDS, ORIGIN_SYNERGIES,
  BONUS_CAPS, bonusCompute), os blocos MULTIPLIER e CUSTOMIZATION BONUSES de src/game.js,
  o bloco PLAYER CARD de src/ui.js, e os campos loadout / mult / bonus em src/runsave.js
  e documentation/RUN_SAVE.md.
- Rode git status e git log main..HEAD. Confira se a main andou desde a v84; se andou,
  diga o que mudou antes de trazer para a branch.

Como vamos trabalhar:
1. O roteiro de teste já existe: documentation/RELEASE_V85_VALIDATION.md (o que a máquina
   já conferiu, o que só dá para validar jogando, e as 7 decisões que liberam o
   lançamento). Comece perguntando o que eu observei jogando e quais itens do roteiro
   ficaram marcados; depois passe pelas decisões da seção 3, uma por vez.
2. Ajustes de número: para cada um, mostre o antes e o depois numa partida de exemplo
   (como a tabela de Recuperação da spec) e a consequência para o jogador. Uma decisão
   por vez. Só altere depois da minha aprovação, e atualize a spec junto.
3. Textos dos conjuntos (lore / lore_pt em src/bonuses.js): são rascunhos. Proponha o
   tema de cada um para eu aprovar, em lotes pequenos. Regras de curiosidade: os dois
   idiomas dizem o mesmo, mesmos números, e nada pode repetir ou contradizer uma carta,
   troféu ou carta diária (procure antes de escrever).
4. Antes do merge: PREVIEW_ENABLED = false, sw.js = versão da main + 1, git merge main
   na branch, teste local sem preview, e então o roteiro do Prompt 1.

Pontos de atenção:
- A Recuperação vale em todos os modos, inclusive o diário, e muda a pontuação de quem
  erra. Recordes feitos depois da publicação não voltam atrás: os números precisam estar
  certos antes do merge.
- Bônus de item não valem no diário nem no Livre. Se o ranking por modo existir um dia,
  ele tem de ignorar os bônus ou ranquear só o diário.
- O conjunto Chama Eterna contém o traje do troféu secreto While Rome Burned: quem veste
  pode ganhar o troféu sem querer. Isso foi aceito.
- A posição no ranking da Carta do Jogador é um espaço reservado (playerRankLabel).
- A branch tem cópia no GitHub desde 2026-11-29. Depois de cada commit, git push para a
  cópia acompanhar; isso não publica nada (só a main publica).
```

---

## 3. Cartas novas — fechar e revisar o lote

```
Vamos fechar o lote de cartas novas do Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos). Converse comigo em português.
Quando eu digo "cartas", são as de CARDS e as de INTERVALS em src/cards.js; as cartas
diárias ficam de fora.

Onde paramos: seis cartas novas foram commitadas em 2026-11-29 na branch
feat/custom-bonuses (commit e2e5d96), sem revisão de conteúdo: Hypatia (355), Shimon bar
Yochai (100), Shoshenq I (-985), Thales of Miletus (-624), Pythagoras (-570) e o
intervalo Plantagenet Dynasty (1154-1485). Para ver o lote: git show e2e5d96 -- src/cards.js.
Rode também git status e git diff src/cards.js: pode haver cartas mais novas sem commit, e
o arquivo pode estar sendo editado por mim ou por outro chat. Não reescreva nada sem me
mostrar antes, e não commite arquivos que não sejam os seus.

Leia primeiro: CLAUDE.md (raiz) e, em documentation/CLAUDE.md, as seções Adding a New
Historical Card (regras de data, pistas, tags e culturas), Content Guidelines e a regra
"Don't rename cards".

O que eu quero, nesta ordem:
1. Conferência estrutural de cada carta nova: campos obrigatórios, 3 pistas em cada
   idioma, mesmo número de fatos em en e pt, culturas que existem em CULTURES com pelo
   menos uma região, tags corretas (roman, abrahamic, eastern, usa, brazil, war),
   pessoa com o ano de NASCIMENTO, impérios e dinastias como intervalo.
2. Revisão de conteúdo, carta por carta: datas contra pelo menos duas fontes; cada fato,
   pista e hint comparado com as cartas relacionadas que já existem (procure no
   cards.js por pessoas, eventos, impérios e dinastias ligados). Nenhuma contradição de
   data ou de versão, nem entre en e pt.
3. Pistas pelas regras da revisão de outubro: âncora na data da carta (nascimento,
   evento ou início do intervalo); 1 ampla, 2 de uma geração, 3 precisa, de preferência
   citando outra carta do baralho; nenhum número de ano; nenhuma idade que, somada a um
   ano visível no hint, entregue a resposta; as relações têm de bater com os anos das
   cartas citadas.
4. Me mostre uma lista do que encontrou, com a correção proposta para cada item, e
   espere minha aprovação antes de editar. Se uma contradição envolver uma carta antiga,
   corrija todas as afetadas na mesma mudança e me avise.
5. Diga se alguma carta nova deve entrar em um troféu de coleção, num diário temático
   (src/dailythemes.js) ou no documentation/CULTURE_MODES_BY_ERA.md, e atualize a
   contagem de cartas onde ela aparece.
6. Commit das correções no formato content: …, na branch em que as cartas estão.
   Pergunte se as cartas saem antes dos bônus (cherry-pick dos commits de conteúdo para
   a main, com o sw.js da main + 1) ou junto com eles. O roteiro de publicação é o do
   Prompt 1 e a seção 5 de documentation/PROJECT_STATUS.md.

Use a ferramenta de edição para textos com apóstrofo, não um script.
```

---

## 4. Compartilhar o diário — retomar nas decisões

```
Vamos retomar o compartilhamento do resultado do desafio diário no Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos). Converse comigo em português.

Onde paramos: existe a branch feature/daily-share (com cópia no GitHub), com o preview
ligado e a spec documentation/DAILY_SHARE.md em rascunho, de 2026-10-26. Nada foi
implementado e nenhuma das decisões em aberto foi respondida.

Antes de qualquer coisa:
- Leia CLAUDE.md (raiz), documentation/CLAUDE.md, documentation/PROJECT_STATUS.md
  (seção 2.3) e documentation/DAILY_SHARE_BRIEF.md (o briefing original, com as
  restrições e os testes esperados).
- Leia a spec sem trocar de branch:
  git show feature/daily-share:documentation/DAILY_SHARE.md
- Rode git status. Se a pasta estiver em outra branch com trabalho sem commit, não
  troque de branch: me avise e combine comigo como seguir.
- A spec foi escrita contra a v84. Confira o que mudou na main desde então e, se os
  bônus de personalização já tiverem sido publicados, releia o bloco do diário em
  src/game.js: a Recuperação mudou o multiplicador, e a spec afirma que o registro de
  jogadas basta para recalcular a pontuação. Diga se a spec precisa de ajuste antes de
  seguirmos.

Como vamos trabalhar:
1. Não implemente nada antes da minha aprovação.
2. Faça as decisões em aberto da spec uma por vez, na ordem: 1 (grade por carta ou por
   jogada, linhas de 6 ou 9), 1b (onde guardar o registro de jogadas), 2 (qual
   tentativa), 3 (dias recuperados), 4 (diário de teste do preview), 5 (sequência no
   texto), 6 (recompensa por compartilhar), 7 (idioma). Depois, a URL pública e a
   prévia do link (tags Open Graph e qual imagem).
3. Em cada uma: as opções, a sua recomendação e a consequência prática para o jogador.
   Escreva minha resposta na spec antes de passar para a próxima.
4. Com todas respondidas, mostre o plano de implementação por arquivo e espere o
   "pode começar".
5. Antes do merge: PREVIEW_ENABLED = false, sw.js = versão da main + 1, main trazida
   para a branch, e os testes da seção Testing da spec.

Não mude regras, pontuação nem a seed do diário. Qualquer campo novo no localStorage
segue documentation/PERSISTENCE.md inteiro, e o sync aprende o campo na mesma versão.
```

---

## 5. Cartas diárias de dezembro

```
Vamos escrever as cartas diárias de dezembro do Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos). Converse comigo em português.

Contexto: src/dailycards.js tem uma carta "neste dia na história" por data (chave
MM-DD), que o jogador ganha ao vencer o diário. Em 2026-11-29 a cobertura ia de 28 de
julho a 30 de novembro, mais algumas datas soltas (entre elas 25 de dezembro e 1º de
janeiro). Sem carta, o jogador que vence o diário vê "A carta deste dia ainda está
sendo escrita". Faltavam os dias 1 a 24 e 26 a 31 de dezembro, e depois
janeiro em diante.

Onde paramos: na madrugada de 2026-11-29 outro chat estava escrevendo dezembro. Os dias
1 a 17 estavam na pasta de trabalho, SEM commit, junto com um arquivo novo,
documentation/DAILY_CARDS.md (o padrão de escrita das cartas diárias). Rode git status e
git log -5 -- src/dailycards.js para ver se esse trabalho já foi commitado e até que dia
chegou. Se ainda houver mudanças sem commit que não são suas, não as desfaça nem as
commite: me pergunte.

Leia primeiro: CLAUDE.md (raiz), documentation/DAILY_CARDS.md se existir (ele manda
sobre o que este prompt diz), as Content Guidelines de documentation/CLAUDE.md, o
cabeçalho de src/dailycards.js (o formato da carta) e três ou quatro cartas de novembro
para pegar o tom e o tamanho. Rode a contagem das chaves que existem para confirmar o
que falta hoje.

Regras:
- As cartas diárias são independentes do baralho: não procure o baralho para evitar
  repetir assunto, e escreva a melhor carta para a data.
- Mas fatos e números nunca podem contradizer outra carta diária nem uma carta do
  baralho. Quando uma carta repetir um número que já aparece em outro lugar, procure e
  alinhe.
- Tudo bilíngue, com paridade total: o pt diz exatamente o que o en diz.
- Datas conferidas em pelo menos duas fontes; quando o dia exato é disputado, escolha
  outro evento.
- 25 de dezembro já existe (quatro cartas que se alternam por ano) e tem diário
  temático: não mexa. Em 2026-11-29 nenhum troféu de data caía em dezembro; confira em
  src/trophies.js e src/dailythemes.js se isso mudou.

Como vamos trabalhar:
1. Proponha primeiro só a lista: um evento por dia, com ano e uma linha, e uma
   alternativa para os dias em que a escolha não for óbvia. Busque variedade de época,
   região e assunto ao longo do mês. Espere minha aprovação da lista.
2. Escreva em lotes de uma semana, para eu ler.
3. Use a ferramenta de edição para textos com apóstrofo, não um script.
4. Commit content: daily cards for … ; a publicação segue o Prompt 1 (sw.js + 1).
```

---

## 6. Features que ainda não começaram

Os briefings de abertura já são prompts completos. Abra um chat novo, cole o conteúdo do arquivo a partir da linha "Vamos construir…" e acrescente o parágrafo abaixo.

- **Contra o Relógio**: [TIME_ATTACK_BRIEF.md](TIME_ATTACK_BRIEF.md)
- **Desafios Semanais**: [WEEKLY_CHALLENGES_BRIEF.md](WEEKLY_CHALLENGES_BRIEF.md)

```
Este briefing foi escrito em 2026-10-25, contra a v84. Antes de propor, leia
documentation/PROJECT_STATUS.md e confira com git log o que foi publicado desde então.
Em especial: se os bônus de personalização (documentation/CUSTOM_BONUSES.md) já
estiverem na main, o multiplicador tem a Recuperação e os itens dão bônus nas partidas
com vidas. Diga como isso afeta este desenho (pontuação, XP, o que conta) antes da
primeira decisão.
```

---

## 7. Ranking (parte C)

```
Vamos retomar o alinhamento do ranking do Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos), a parte C do cloud sync.
Converse comigo em português.

Onde paramos: nada foi decidido nem escrito. Combinamos fazer sessões de alinhamento
antes de qualquer spec ou código. A sessão 1 começou em 2026-10-21 na pergunta 1: o que
ranquear primeiro. NÃO crie arquivos nem código até eu aprovar a spec. Uma decisão por
vez, cada uma com a consequência prática para o jogador.

Leia primeiro: CLAUDE.md (raiz), documentation/CLAUDE.md (Persistence, Backend &
Security), documentation/PROJECT_STATUS.md, documentation/CLOUD_SYNC.md (parte C),
documentation/CLOUD_SYNC_SPEC.md (seção Ready for Part C), documentation/PERSISTENCE.md,
documentation/CUSTOM_BONUSES.md e, se existir, a spec do compartilhamento do diário
(git show feature/daily-share:documentation/DAILY_SHARE.md), que propõe o registro de
jogadas que o ranking vai precisar.

Agenda das sessões:
1. Objetivo e escopo: o que é ranqueado (diário, modos, nível, troféus), quem vê (todos
   ou amigos), período (dia, semana, sempre).
2. Justiça e trapaça: pontuação nunca aceita do cliente; uma Edge Function recalcula a
   partir das jogadas e do baralho conhecido pelo servidor.
3. Identidade pública e privacidade: nome público, emblema e moldura, opção de não
   aparecer, moderação de nomes, LGPD, atualização do privacy.html.
4. Aparência: onde fica, as telas, "você é o 12º", o que aparece na tela de fim.
5. Arquitetura: tabelas e RLS (leitura pública, escrita só por Edge Function),
   pontuação compartilhada entre game.js e o servidor, baralhos com seed, versão do
   cards.js, testes.
Depois: escrever documentation/RANKING_SPEC.md, aprovar, e construir em fases
(identidade, placar do diário, placares por modo, acabamento).

O que já veio de conversas anteriores, como ponto de partida e não como decisão:
- Recomendação: começar pelo diário. São as mesmas 18 cartas para todos, sem dicas nem
  pulos, e o servidor consegue recalcular. Placares por modo só depois de baralhos com
  seed (o Clássico usa Math.random).
- Elegibilidade proposta: só a 1ª tentativa do dia conta; recuperação, Livre e Revisão
  ficam de fora.
- Formatos propostos: placar do dia (pontos da 1ª tentativa; desempate por cartas
  colocadas e depois por quem enviou antes) e liga semanal (soma dos 5 melhores diários,
  com divisões que reaproveitam as molduras). Elo e Glicko foram descartados.
- A linha do placar mostra nome público, emblema, moldura, título e nível.
- A Carta do Jogador já tem o espaço da posição (playerRankLabel, src/ui.js).
- Recompensas de ranking seguem o mapa de recompensas da personalização, com
  curiosidade bilíngue combinada comigo.

Riscos que precisam de resposta:
- A seed da data é pública: adiantar o relógio do aparelho deixa treinar o baralho de
  amanhã. Uma seed secreta no servidor obriga a ter internet para começar a tentativa.
- As tentativas 2 e 3 usam as mesmas cartas.
- Editar o cards.js muda o baralho do diário e os pontos base dos intervalos: o envio
  precisa de uma versão ou hash dos dados, e há PWAs com cache antigo.
- Fuso horário: qual "dia" vale.
- Uma 1ª tentativa jogada offline pode ser enviada depois?
- A Recuperação mudou a pontuação de todos os modos, e os bônus de item não valem no
  diário: o servidor tem de usar a mesma conta que o game.js.
- Liga semanal vazia com poucos jogadores; limites do plano gratuito do Supabase; o
  service worker nunca pode guardar em cache a API do ranking.
```

---

## 8. Retomada geral

```
Vamos retomar o trabalho no Chronos
(C:\Users\Usuário\Desktop\Personal\Outros\Game\chronos). Converse comigo em português.
Os chats anteriores foram apagados, então o que vale é o que está no repositório.

1. Leia CLAUDE.md (raiz), documentation/CLAUDE.md e documentation/PROJECT_STATUS.md.
2. Rode git status, git branch -vv, git fetch, git log main -5 e git stash list. Confira
   a versão do sw.js na main e se PREVIEW_ENABLED está ligado na branch atual.
3. Compare o que encontrou com o PROJECT_STATUS.md e me diga, em poucas linhas: o que
   está publicado, o que está em andamento e em que fase, o que está sem commit ou só
   neste computador, e o que mudou em relação ao que o arquivo diz.
4. Pergunte por qual frente eu quero seguir. Para cada uma existe um prompt em
   documentation/RESUME_PROMPTS.md: siga o prompt da frente escolhida.
5. Não altere código antes de eu escolher. Se o PROJECT_STATUS.md estiver atrasado em
   relação ao git, corrija-o como primeira tarefa.
```
