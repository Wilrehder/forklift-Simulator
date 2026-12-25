# Simulador de Empilhadeira 3D

Jogo 3D de empilhadeira que roda direto no navegador, no celular e no computador. Pegue pallets e bobinas no galpão, feche as carretas antes de o tempo acabar e desbloqueie as fases.

**Jogar:** https://wilrehder.github.io/forklift-Simulator/

## Como funciona

Carregue as carretas com três vidas. Quanto mais pontos, mais difícil fica, com cargas de tamanhos diferentes, propostas e imprevistos.

## Dupla

Duas empilhadeiras no galpão da Ranqueada, com a mesma direção, drift, garfo, clamp e oficina. São 6 minutos para abastecer as carretas antes que elas saiam. Ninguém tem função fixa, e entra uma novidade por vez:

- **O pedido é dos dois.** A carreta pede produtos e quantidades, não endereços. O estoque libera um lote com sobra e qualquer carga marcada daquele produto serve. Não há setas no chão: a rota só aparece com o botão Rota (tecla G).
- **Começo:** uma carreta por vez, com 4 cargas e prazo folgado. Os dois começam de garfo.
- **1min35, cargas especiais:** pequenas (dá para empilhar e levar duas), gigantes (pesadas, e o pallet gigante tapa a visão) e frágeis (sem drift e sem batida).
- **1min55, esteira da produção:** as cargas saem no canto esquerdo do pátio e vão para os quadros laranja, ou direto para a carreta que pede aquele produto, valendo mais. Com 5 paradas, a próxima trava a esteira.
- **3min25, carga pulverizada:** tragam dois pallets para a montagem. Um desce da máquina, bate o pallet caixa por caixa e passa o filme andando em volta. Com menos de 3 voltas ele fica frouxo e pode desmontar na curva.
- **5min, duas carretas juntas:** a que sai primeiro vem marcada com 1º.

- **Dupla com o computador:** você numa máquina e o computador na outra, com a mesma física. Ele escolhe carga, troca garfo e clamp, guarda da esteira, desce, bate o pallet e estrecha. Vê o que você foi buscar, pega outra coisa e obedece às ordens do botão Mandar (teclas 1 a 4 no PC).
- **Dupla co-op**: um PC ou TV com a tela dividida. Cada jogador lê um QR code e o celular vira controle. Também dá no teclado (WASD com R e F; setas com O e L).
- **Usar como controle**: botão no menu do celular. Abre a câmera dentro do app, lê o QR code do PC ou da TV e vira o controle. Sem câmera, dá para digitar o código.
- **Dupla online**: cada um na sua tela. Entra por QR code, código de 4 letras ou link.

Os números para ajustar (tempo, prazos, pontos, velocidade) ficam no começo de `dupla.js`.

## Controles no computador

| Tecla | Ação |
|---|---|
| WASD ou setas | Dirigir |
| R e F | Subir e baixar o garfo |
| E | Aceitar proposta e abrir o coletor |
| Espaço | Bipar |
| G | Mostrar a rota |
| H | Buzina |
| Esc | Pausa |

No celular, o volante e os pedais aparecem na tela.

### Missões

A cada 2 a 4 carretas, o Jean, líder da expedição, oferece duas missões e você escolhe uma:

- **Pedágio**: bater a meta de cargas da produção em 75 segundos, cada cor no seu lugar (guardar, embarcar ou refugo)
- **Picking**: separar as cargas de um pedido na área de separação
- **Avaria**: achar a carga estragada e levar para a área de avaria
- **Inventário**: bipar etiquetas no tempo do laser
- **Descarga**: guardar no estoque o que chegou

### Durante a corrida

- **Carreta relâmpago**: uma carga só, pouco tempo, vale o dobro
- **Hora do rush**: tudo vale o triplo por 40 segundos
- **Corrida com o colega**: quem fechar a carreta primeiro ganha
- **Turno da noite**: dirija no farol

Cada partida sorteia a ordem em que as novidades entram, então nenhuma é igual à outra.

Quem já evoluiu começa no fogo: um nível abaixo do que costuma alcançar, com o multiplicador já alto e zero pontos. No menu dá para escolher começar do zero.

### Celular como controle

No PC, clique em **Usar o celular como controle** e aponte a câmera do celular para o QR code. Os dois precisam estar no mesmo Wi-Fi.

## Ranking

Cada jogador entra com um apelido e um código de 4 números, e só o melhor resultado fica. Os dados ficam no Firebase (Firestore), com as regras de `firestore.rules`. Sem internet, o jogo funciona normal e mostra os recordes do aparelho.

## Como é feito

O jogo é um único arquivo, `index.html`, com motor WebGL2 próprio e som gerado no navegador. O `controle.html` é a página que abre no celular; a conexão usa [PeerJS](https://peerjs.com) (WebRTC). O progresso fica salvo no aparelho de cada jogador.
