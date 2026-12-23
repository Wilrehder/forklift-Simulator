# Simulador de Empilhadeira 3D

Jogo 3D de empilhadeira que roda direto no navegador, no celular e no computador. Pegue pallets e bobinas no galpão, feche as carretas antes de o tempo acabar e desbloqueie as fases.

**Jogar:** https://wilrehder.github.io/forklift-Simulator/

## Como funciona

Carregue as carretas com três vidas. Quanto mais pontos, mais difícil fica, com cargas de tamanhos diferentes, propostas e imprevistos.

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

A cada 2 ou 3 carretas, o Jean, líder da expedição, oferece duas missões e você escolhe uma: **Inventário** (ler etiquetas com o coletor, no tempo do laser) ou **Descarga** (guardar no estoque o que chegou).

### Celular como controle

No PC, clique em **Usar o celular como controle** e aponte a câmera do celular para o QR code. Os dois precisam estar no mesmo Wi-Fi.

## Como é feito

O jogo é um único arquivo, `index.html`, com motor WebGL2 próprio e som gerado no navegador. O `controle.html` é a página que abre no celular; a conexão usa [PeerJS](https://peerjs.com) (WebRTC). O progresso fica salvo no aparelho de cada jogador.
