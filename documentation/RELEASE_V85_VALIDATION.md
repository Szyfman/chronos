# Chronos v85 — O que validar antes de aprovar o lançamento

Roteiro para o desenvolvedor aprovar (ou não) a publicação dos **bônus de personalização** e das **cartas novas**. Escrito em 2026-11-29 para a branch `feat/custom-bonuses`. Detalhes de cada regra: [CUSTOM_BONUSES.md](CUSTOM_BONUSES.md). Estado geral: [PROJECT_STATUS.md](PROJECT_STATUS.md).

O roteiro tem três blocos: o que já foi conferido por máquina (não precisa repetir), o que só dá para validar jogando, e as decisões que só você pode tomar. O essencial leva cerca de uma hora.

---

## Antes de começar

- Abra o jogo localmente (arquivo ou `http://127.0.0.1:5500`) com a pasta na branch `feat/custom-bonuses`. O selo **🧪 TEST** tem de aparecer: é o preview, que deixa vestir qualquer item sem ter liberado.
- **Não entre com a sua conta Google de verdade.** No preview os itens são de mentira, mas o XP e os recordes das partidas são gravados de verdade neste navegador; com login, eles seriam mesclados na sua conta e isso não se desfaz. Jogue deslogado ou com a conta de teste.
- Os dados do teste ficam só neste navegador (o endereço local é separado do `szyfman.github.io`). O progresso do celular não é tocado.
- Anote o que estranhar com o item vestido e o que você esperava. Isso é o material do ajuste (Prompt 2 de [RESUME_PROMPTS.md](RESUME_PROMPTS.md)).

---

## 1. Já conferido por máquina

Feito em 2026-11-29, sem abrir o jogo. Não substitui o teste na tela.

- [x] Todos os arquivos de `src/` e o `sw.js` carregam sem erro de sintaxe.
- [x] **Recuperação**: a conta do código bate com a tabela da spec. 60 acertos sem erro: 12.750 pontos (igual a antes). 60 acertos com um erro na carta 30: 8.880 (antes 6.300). 80 acertos com erros nas cartas 27 e 54: 11.410 (antes 6.250).
- [x] **Tetos**: nas 576.000 combinações possíveis de título, emblema, moldura, efeito e tema, nenhuma passa de +1 vida, +3 dicas, +3 pulos, +20% em "toda carta", +60% numa carta, multiplicador 80× e +15% de XP.
- [x] Todo item, peça de conjunto, traje e carta citados em `src/bonuses.js` existem; toda regra por era, tag ou cultura atinge pelo menos uma carta.
- [x] Os 140 efeitos têm texto em inglês e em português e um ícone, sem "undefined".
- [x] Os 24 conjuntos entram em vigor quando todas as peças são vestidas; os 6 trajes são reconhecidos.
- [x] O diário e o diário de teste do preview não recebem bônus de item (pela regra do código; confira na tela no item 2.4).
- [x] As 6 cartas novas têm todos os campos, 3 pistas por idioma, paridade de fatos, culturas válidas, nenhum ano nas pistas e nenhum nome repetido.

**Não conferido por máquina:** nada do que aparece na tela, a aplicação dos bônus durante a partida, a partida salva com bônus, e o conteúdo histórico das cartas novas.

---

## 2. O que só dá para validar jogando

### Essencial (sem isto, não aprovar)

**2.1 Recuperação — muda a pontuação de todos, inclusive no diário**

- [ ] Numa partida Clássica com vidas, o multiplicador aparece ao lado da sequência: ×2 depois de 5 acertos seguidos, ×4 depois de 10.
- [ ] Chegue a ×4 ou mais e erre. O multiplicador some (volta a 1×) e a sequência zera.
- [ ] Depois do erro, conte: o multiplicador sobe a cada **3** acertos até voltar ao maior valor que você tinha, e daí em diante a cada **5**.
- [ ] Jogue o diário de hoje ou um diário de teste (aba Sequência, toque num dia): a Recuperação vale lá também.
- [ ] **Sua avaliação:** errar ficou barato demais, caro demais ou no ponto?

**2.2 Bônus de início de partida** — vista o item, comece uma partida Clássica com vidas e confira os contadores.

- [ ] Moldura **Bronze**: 1 pulo a mais que o normal.
- [ ] Moldura **Imperial**: 1 dica e 1 pulo a mais.
- [ ] Moldura **Estela Maia**: 1 vida a mais que o normal.
- [ ] Título **Fora da Lei**: 3 pulos a mais e 1 dica a menos.
- [ ] Empilhe tudo o que dá dica e pulo: o total para em +3 de cada.

**2.3 Pistas grátis e proteções**

- [ ] Moldura **Iluminura**: toda carta já chega com a 1ª pista à mostra e o contador de dicas não desce.
- [ ] Efeito **Estrelas Cadentes**: o primeiro erro da partida não tira vida nem zera a sequência, e aparece o aviso "🌠 Desejo — esse erro não conta". O segundo erro custa normalmente.
- [ ] Moldura **Brasa**: com sequência de 10 ou mais, um erro tira a vida mas mantém a sequência e o multiplicador ("🛡️ Escudo de sequência"). Com sequência menor que 10 ele não dispara.
- [ ] Efeito **Penas de Fênix** (secreto, visível no preview): ao perder a última vida, a partida continua com 1 vida, uma vez só.
- [ ] Com três proteções vestidas ao mesmo tempo, só **duas** disparam na partida.

**2.4 Onde os bônus não valem**

- [ ] Com a Estela Maia e a Imperial vestidas, o **diário** começa com 3 vidas, sem dica e sem pulo.
- [ ] No modo **Livre** nada muda.
- [ ] Numa partida de **cultura** (Bíblico, Greco-Romano, Oriental) o tema da cultura é vestido à força e o tema que você escolheu não dá o +10% de XP.

**2.5 Carta do Jogador**

- [ ] Na aba Progresso, tocar o emblema abre a carta. A frente mostra nome, título, nível, "Ranking — em breve" e os cinco itens em uso, cada um com seu bônus.
- [ ] "↻ Bônus" vira a carta: fichas dos seus bônus (as que bateram no teto ficam apagadas, com "teto atingido"), conjuntos ativos, "A uma peça" e "Todos os conjuntos (24)".
- [ ] Tocar num item da frente abre o cartão do item, com a linha do bônus e "Peça de: …".
- [ ] O botão voltar do celular (ou do navegador) fecha só a carta, e a aba Progresso continua aberta.
- [ ] Em inglês e em português nenhum texto estoura a carta. Confira na largura de celular (DevTools, 360 px).

**2.6 Conjuntos**

- [ ] Vista **Coluna** + **Civis Romanus** + **Imperial**: o conjunto SPQR aparece em "Conjuntos ativos" com ●●●○. Acrescente o tema **Vaso Grego**: ●●●● e o segundo extra fica marcado.
- [ ] "Usar este conjunto" veste todas as peças num toque e a aba Progresso reflete a troca.
- [ ] Um conjunto secreto (por exemplo **Fora da Lei**: título Fora da Lei + emblema Gato Preto + efeito Moedas) aparece com 🤫 na lista. No preview os conjuntos secretos ficam sempre revelados; para ver como o jogador vê ("❓ Conjunto secreto", até ter uma peça de cada categoria), abra o jogo com `?nopreview` na URL.
- [ ] Os ladrilhos de personalização mostram o selinho do tipo de bônus no canto.

**2.7 Partida salva com bônus**

- [ ] Comece uma partida com Estrelas Cadentes e Estela Maia, gaste o Desejo, coloque algumas cartas e feche a aba. Ao reabrir e retomar: mesmas vidas, dicas, pulos e multiplicador, e o Desejo **não** volta.
- [ ] Com a partida salva, troque de itens no menu e retome: a partida continua com os itens com que começou.
- [ ] Nada é contado duas vezes: o XP e o recorde da partida retomada aparecem uma vez só.

**2.8 Tela de fim**

- [ ] Uma linha discreta de fichas com os conjuntos em uso e as proteções que dispararam, sem números de pontos.
- [ ] Numa partida sem nenhum bônus a linha não aparece.

**2.9 Nada quebrou**

- [ ] Console do navegador sem erros durante tudo isso.
- [ ] Troca de idioma no meio de uma partida com bônus.
- [ ] Tema claro e tema escuro.
- [ ] Uma partida de Revisão e uma em cada modo secreto (Estados Unidos, Brasil) começam e terminam normalmente.

### Se sobrar tempo

- [ ] Efeito **Selo de Cera**: uma carta encaixada entre vizinhas com 50 anos ou menos de distância vale o dobro.
- [ ] Emblema **Gato Preto**: o 13º acerto da partida vale ×13.
- [ ] Título **Sans-culotte**: cada erro dá 1 pulo. Título **Agente Duplo**: cada erro mostra a próxima pista de graça.
- [ ] Efeito **Chamas**: o multiplicador sobe a cada 4 acertos.
- [ ] Conjunto **Chama Eterna** (Dragão, Senhor do Tempo, Brasa, Chamas, Luz de Vela): com as 5 peças o multiplicador passa de ×32 e vai até ×80. Precisa de uma sequência longa.
- [ ] Um traje: vista o de um troféu secreto de traje e veja a carta dele sair cedo na partida.
- [ ] Troféus não ficaram mais fáceis por engano: a pista grátis não conta como "usar dica" (Memória Pura continua possível com a Iluminura).
- [ ] Uma partida salva na v84 retomada nesta versão: jogue na `main`, feche no meio, troque para a branch e reabra.

---

## 3. Decisões que só você pode tomar

Responder cada uma é o que libera o lançamento.

1. **Recuperação a cada 3 acertos**: fica assim? É a única mudança que atinge todos os jogadores e todos os modos, e recordes feitos depois não voltam atrás.
2. **Os números dos bônus** (primeiros valores): algum item ficou forte ou fraco demais? Os mais sensíveis são os que mexem em vidas e no multiplicador (Estela Maia, Brasa, Estrelas Cadentes, Penas de Fênix, Chamas, Ouroboros, Chama Eterna).
3. **Textos dos 24 conjuntos**: são rascunhos de uma frase. Publicar assim, revisar antes, ou esconder o texto nesta versão?
4. **"Ranking — em breve" na Carta do Jogador**: mostrar a promessa agora ou esconder a linha até o ranking existir?
5. **Recordes antigos**: quem fez recorde antes da Recuperação compete com quem fizer depois, com pontuação mais generosa. Aceitar, ou é um problema para você?
6. **Cartas novas**: as 6 entram nesta versão? Estão commitadas na branch dos bônus, mas a revisão de conteúdo (datas, contradições com outras cartas) ainda não foi feita.
7. **Cartas diárias de dezembro**: estão sendo escritas em outro chat (dias 1 a 17 prontos em 29/nov, sem commit). Elas têm prazo: a partir de 1º de dezembro o jogador que vence o diário fica sem a carta do dia. Publicá-las antes, sozinhas, sem esperar os bônus?

---

## 4. As cartas novas

- [ ] Leia as 6 cartas nos dois idiomas: Hipátia, Shimon bar Yochai, Shoshenq I, Tales de Mileto, Pitágoras e Dinastia Plantageneta. Para encontrá-las jogando: Greco-Romano (Hipátia, Tales, Pitágoras), Bíblico (Shimon bar Yochai, Shoshenq I), Oriental (Shoshenq I), Clássico com o filtro na era Medieval (Plantageneta).
- [ ] Em cada uma, gaste as 3 pistas e veja se elas levam mesmo à data.
- [ ] A carta diária de 15 de março foi reescrita ("The Other Brutus") no mesmo commit: leia nos dois idiomas. No preview, a aba Sequência deixa jogar o diário de qualquer dia.
- [ ] A revisão de conteúdo é o Prompt 3 de [RESUME_PROMPTS.md](RESUME_PROMPTS.md).

---

## 5. Depois da sua aprovação (feito pelo chat, com você confirmando o push)

- [ ] `PREVIEW_ENABLED = false` em `src/progression.js`; o selo 🧪 TEST some.
- [ ] `sw.js` na versão da `main` + 1.
- [ ] `git merge main` na branch, teste rápido sem preview, merge na `main`, push.
- [ ] [PROJECT_STATUS.md](PROJECT_STATUS.md) atualizado.

## 6. No celular, depois de publicado

- [ ] O jogo atualiza sozinho (feche e abra de novo; no iPhone pode precisar recarregar).
- [ ] Seu progresso, troféus e itens continuam lá.
- [ ] Uma partida com vidas: o multiplicador aparece e a Recuperação funciona.
- [ ] A Carta do Jogador abre pelo emblema, vira e fecha com o botão voltar.
- [ ] Os itens que você de fato tem mostram o bônus; os bloqueados continuam bloqueados.
- [ ] O diário de hoje continua igual, sem bônus de item.
- [ ] Login e sincronização seguem funcionando.

Se algo estiver ruim: reverter o merge e subir o `sw.js` de novo (roteiro na seção 5 do [PROJECT_STATUS.md](PROJECT_STATUS.md)).
