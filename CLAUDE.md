# Dino Pintura: notas para continuar o trabalho

Jogos de dinossauro para iPad, em português, para uma criança pequena que está começando a ler. Uso pessoal, não está à venda.
Quem pede as mudanças não programa: responda em português simples, sem termos técnicos, conte o que mudou, como atualizar e o que conferir no iPad. Se errar o nome de um dinossauro, corrija com gentileza.
O repositório é público: nada de nomes, e-mails ou dados pessoais aqui.

## Como funciona
- HTML, JS e SVG puros. `node build.cjs` junta tudo em `docs/`, que o GitHub Pages publica da `main`: https://barbaraalvarengas.github.io/dino-pintura/
- Publicar = commit e push direto na `main`. Depois, confira se `sw.js` e `index.html` no ar são iguais aos locais.
- Funciona sem internet (service worker guarda tudo). No iPad: abrir com internet, esperar uns 20 s, fechar de vez, abrir de novo. Nunca mandar apagar o ícone: apaga as pinturas.
- Precisa funcionar com Apple Pencil, dedo e mão apoiada, em pé e deitado.

| Arquivo | O quê |
|---|---|
| `index.src.html` | telas e CSS |
| `app.js` | memória, som, pintura, álbum, toques da Pencil |
| `palavras.js`, `palavras-dados.js`, `palavras-novas.js` | tela inicial, coleção, ovo do martelinho, Palavrinhas |
| `memoria.js`, `contas.js`, `quebra.js` | os outros jogos |
| `bicho.js` | Meu Dino, o bichinho virtual: escolher, pintar, ovo do martelinho, nome e cuidados. Estado em `dino.bicho`; a pintura é a obra `bicho` do IndexedDB (não aparece no álbum). Nunca morre nem foge. Espécie nova: rode `desenhos/ferramentas/bicho.py` (gera `-bicho.png`) e marque boca, olho e comida em `TIPOS` |
| moedinhas (`palavras.js`: `ganha`, `gasta`, `dino.moedas`) | 1 por acerto no Palavrinhas e nas Continhas; Memória e Quebra-cabeça pagam pelo tamanho. No Meu Dino, cada comida e cada banho custam 1; o resto é de graça |
| `maquina.js` | maquininha de fichas: tempo de brincar (`dino.tempo`, em segundos) e fichas esperando (`dino.fichas`). Área do adulto: segurar 2,5 s. Abre na maquininha quando não há tempo ou na primeira vez do dia (`dino.dia`). Código de teste (`CODIGO`) = não conta tempo até fechar; nos testes automáticos (`navigator.webdriver`) já vem ligado |
| `art.js`, `art-antiga.js` | figuras em SVG; as antigas continuam abrindo pinturas já salvas |
| `fotos.js` | lista dos desenhos prontos; `importa.py` prepara cada um |

## Cuidados
- **Nunca apagar o que a criança já fez.** Pinturas ficam no IndexedDB `dino-pintura`; o resto em `localStorage` `dino.*`. A limpeza geral de `dino.versao` '3' foi pedida uma vez: só mude esse número se pedirem para zerar tudo de novo.
- Pincel: só mexe nos pontos que mudam, uma vez por quadro. Copiar canvas inteiro a cada movimento dá atraso no iPad.
- `preventDefault` em `touchmove` sobre botões cancela o toque da Apple Pencil.
- No iPad sobra uma faixa embaixo da tela, da cor do `body`: cada tela nova precisa da sua cor (fim do CSS).
- iPad não vibra.
- Quebra-cabeça: o fundo NÃO mostra o desenho nem o formato das peças (já foi testado: ele só procurava o encaixe). Só quadradinhos retos, iguais.
- Memória: começa sempre com 2 pares ao entrar e sobe ou desce conforme os erros; nas mesas pequenas a voz explica.
- Ovo de Palavrinhas e Continhas: choca a cada 7 acertos (`STEPS`), pedido dos pais; uma rachadura por acerto. A Memória abre direto nos dinos (o menu com palavras e pares está guardado atrás de `comMenu()`, pedido dos pais). Memória só dá ovo nas mesas de 8 e 10 pares (`COM_OVO`); Quebra-cabeça, um ovo a cada 2 montados (`POR_OVO`, `dino.q.ovo`).
- Dinos raros (`RAROS`, `RARO` em `palavras.js`): 8, em `dino.raros`; sorteio em `nasceRaro()` (pelo menos 8 ovos comuns entre um e outro, depois 1 em 12, garantido no 25º; `dino.espera` conta). Desenhos `raro-*.webp` e o ícone (tricerátops) saem de `desenhos/ferramentas/raros.py`. O teste do adulto (2580) não gasta ovos e tem o botão de ver um raro.
- O ícone novo só aparece em instalações novas: o iPad não troca o de quem já instalou.
- Dormir recarrega em 40 s (`NAMAO` em `bicho.js`), pedido dos pais.
- Fichas: 5 minutos cada (`VALE` em `maquina.js`); à meia-noite zeram o tempo e as fichas que sobraram (`abriu()`), pedido dos pais. Ovo, ninho, martelo, moeda e fichas são imagens dentro de um svg (`emSvg` em `palavras-novas.js`); o adesivo de ovo da Pintura continua desenhado.
- O jogo começa sempre na tela inicial: ao abrir, depois do BRINCAR da maquininha e ao voltar após 1 minuto fora (`Dino.paraCasa`). Reabrir onde estava só vale nos testes automáticos (`navigator.webdriver`). Quebra-cabeça pela metade continua ao escolher a mesma figura.
- Inglês (`ingles.js`): ouve e toca na figura; entra direto, com 8 temas misturados (pedido dos pais: sem menu); 7 palavras por tema no começo e mais uma a cada 6 acertos de primeira (`dino.en`); ao errar, a voz diz o nome do que ele tocou e depois a palavra certa devagar; palavra errada volta 3 perguntas depois. A voz é sempre a gravada em `docs/img/ingles.json` (pedido dos pais: nunca a do aparelho), feita e conferida por `desenhos/ferramentas/vozes.py` (Kokoro 1.0, sempre sotaque norte-americano, a pedido dos pais); `palavra~` é a mesma gravação esticada (pedir fala lenta ao modelo estraga as vogais: bee virava "bey"). Palavra nova: pôr em `vozes.py` e em `TEMAS`. Cores são tinta derramando e números são o algarismo (pedido dos pais). Nível avançado, ainda por fazer: "blue dinosaur" (`cores.py` pinta os dinos de uma cor só).
- Banho: gotas são um conjunto fixo reaproveitado (`chove`), nunca criar elemento por movimento do dedo (travava).
- Acessório é de cada dino (`m.roupa`; `outros[i].roupa`): comprado para um não serve nos outros (pedido dos pais). Brinquedos, passeios e quintal são da turma (`L.tem`). `separaRoupa()` divide as compras antigas.
- Chutes rápidos (`castiga` em `palavras.js`): 2 chutes (3 no MONTAR) quebram uma moedinha e trocam a pergunta; na terceira vez vem o ladrão. Acertar de primeira com calma zera a conta. Vale em Palavrinhas e Continhas; no Inglês não há moedinha quebrada nem ladrão (pedido dos pais).
- Ladrão de ovos (`rouba`, em `palavras.js`): só para quem chuta rápido (3 erros com menos de 1,8 s cada). Tira só as rachaduras do ovo, nunca a coleção. Quando houver o desenho do Oviraptor, ele é o ladrão ideal: acrescentar em `LADROES`.

## Testes
`bash testes/roda.sh` roda tudo (ou só alguns: `bash testes/roda.sh som casa`). Rode tudo antes de publicar e olhe as fotos das telas. Pencil, voz e som só dá para confirmar no iPad de verdade.

## Colocar um desenho novo
Chegam dois arquivos: linhas e pintado. Marque os pontos em `desenhos/ajustes.json` (ver `desenhos/ferramentas/marca.py`; os scripts rodam da raiz do projeto), rode `python3 importa.py linhas.png pintado.png id`, confira com `ver2.py` (bicho) ou `cena.py` (cena), acrescente em `fotos.js` e rode `build.cjs`. Espécie nova aumenta a coleção em 4.

## O que falta (em pausa, a pedido)
- Cena **Corrida** no estilo novo (`troca: 'corrida'`); com ela, entra também no Quebra-cabeça.
- 16 espécies: Carnotauro (próxima), Iguanodonte, Galimimo, Oviraptor, Terizinossauro, Dilofossauro, Baryonyx, Estiracossauro, Protoceratops, Coritossauro, Maiassaura, Compsognato, Microraptor, Amargassauro, Mosassauro e Ictiossauro (os dois últimos no fundo do mar).

### Prompt para colorir
> Faça agora um [NOME] para colorir, no mesmo estilo dos dinossauros anteriores: fofo, sorridente, com contornos pretos bem grossos e partes grandes. Corpo inteiro, sem cortar nada e sem encostar nas bordas. Cenário simples, sem nada na frente do dinossauro. Toda forma totalmente fechada, como peça de quebra-cabeça: as linhas encostam em outra linha ou na borda da imagem. Barriga, manchas, dentes, língua e olhos são partes fechadas e separadas. Só preto e branco puro, sem cinza, sombra, textura, texto ou moldura. Horizontal, 4:3, PNG. Antes de terminar, confira se todas as formas estão fechadas.

Corrida: dois dinossauros diferentes correndo lado a lado em uma pista, um Velociraptor e um Paquicefalossauro, com uma bandeira quadriculada de quadrados grandes, um vulcão e nuvens.

### Prompt pintado
> Agora pinte exatamente este mesmo desenho. Não redesenhe e não acrescente nenhuma linha ou parte: mantenha tudo idêntico, inclusive o cenário, com os mesmos contornos pretos grossos. Cores alegres e lisas, sem sombra, degradê ou textura. Pinte tudo, inclusive o céu e o chão. O dinossauro deve ter uma cor bem diferente do cenário. Mesmo tamanho de imagem, em PNG.

## Loja do Meu Dino
- Catálogo, preços e posições no corpo: `loja.js`. Tela, provador, despensa, brinquedos, quintal e doença: `bicho.js`. Estado em `dino.loja` (`tem`, `usa`, `quintal`, `despensa`, `cenario`), separado de `dino.bicho`.
- O primeiro toque mostra (e veste no provador), o segundo compra. Comida que ele não gosta não é cobrada. Tudo é para sempre, menos comida e remédio.
- Doces (`doce: true`: sorvete e bolo) somam em `m.doce`, que baixa com comida de verdade e com o tempo (1 a cada 3 h). Três seguidos: `m.doente`, só passa com o remédio (4 moedinhas). No segundo doce ele avisa. Nunca morre.
- Folha nova de 6 itens: `desenhos/ferramentas/loja.py` recorta em `docs/img/loja-<nome>.webp`; depois acrescente em `loja.js`. Chapéus, óculos e afins: confira nos 13 dinossauros com `desenhos/ferramentas/prova.py` (`--capacete` para o capacete). Os vidros dos óculos redondos e do capacete foram deixados transparentes à parte: não recorte de novo por cima.
- A casa tem cômodos no estilo do Pou (`LOJA.COMODOS`, imagens `cena-*.webp`): cozinha, banheiro, sala (principal), quarto e quintal (a selva, só lá aparecem os móveis comprados). Cada cuidado leva ao seu cômodo; `toque` são as partes do desenho que respondem ao dedo (o guarda-roupa abre só o que já é dele). Fora de casa são **passeios**, com o botão CASA. Cenário novo: salve a imagem 4:3 em `docs/img/cena-<nome>.webp` e acrescente em `poe('cenario', ...)`. Prontos: praia 20, parque, neve e cachoeira 25, vulcão 30. Sugeridos, ainda sem imagem: fundo do mar 30, espaço 40.
- Com o código de teste da maquininha, `Dino.infinito`: moedinhas infinitas e nada do Meu Dino é guardado (ao tocar no relógio ou fechar, volta o que era da criança).
- Banho: esponja, sabonete ou xampu; chuveiro; toalha. Tocar na pia do banheiro: escovar os dentes.
- Os dinos estão de lado: óculos (`oculos()`, haste em `LOJA.HASTE`) mostram uma lente só; o cachecol (`cachecol()`) é desenhado enrolado, nos pontos da medalha; `base` do chapéu é a altura dele que encosta na cabeça.
- A medalha é desenhada sob medida (`medalha()` em `bicho.js`, pontos em `LOJA.MEDALHA`): a fita dá a volta no pescoço de cada dino. Dino novo precisa de uma linha lá.
- Até 3 dinos: `m` (`dino.bicho`) é o da tela; os outros ficam em `dino.outros`, cada um com a sua `obra` (pintura: bicho, bicho2, bicho3) e `usa` (roupa). Quem espera não passa fome. Moedinhas, compras e casa são de todos. No teste do adulto não se cria dino.
- Nada de setinhas ◀ ▶ em texto: o iPad troca por emoji azul; usar `SETA(-1)`, `SETA(1)`.
- Comida que a espécie não come aparece cinza com NÃO COME.
- As roupas usam a classe `roupa` (`peca` é do quebra-cabeça).
- Teste: `loja:largura:altura:dino:parte` (a: comprar, vestir, comer, adoecer; b: brinquedos, quintal, cenário).
- Barra de cuidados: modelo D (barra branca, figura solta e risquinho colorido), escolhido entre quatro.
- Faltam chegar, para trocar os desenhos atuais: banheira vazia, comidas simples (coxa de carne, peixe, folhas, maçã, banana, suco) e figuras dos botões.

## Menu inicial
- Modelo B ("placas do parque"), escolhido entre quatro: `#inicio` com seis placas de madeira (`.placas`) sobre `cena-parque`, sem rolar; figuras medidas em `cqh`/`cqw`. A coleção fica na tela `ovos` (botão `#ovinhos`, com a contagem). Teste: `casa`.
