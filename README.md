# Simulador de Empilhadeira 3D

Jogo 3D de empilhadeira que roda direto no navegador, no celular e no computador. Pegue pallets e bobinas no galpão, feche as carretas antes de o tempo acabar e desbloqueie as fases.

**Jogar:** https://wilrehder.github.io/forklift-Simulator/

## Modos

- **Tranquilo**: ordens sem pressa, para treinar
- **Turno**: quatro fases contra o relógio, com recompensas
- **Ranqueada**: três vidas, sem relógio, multiplicador e dificuldade que sobe com os pontos

## Fases do Turno

1. **Pallets**: 5 pallets com o garfo, com a rota sempre ligada
2. **Bobinas**: 6 bobinas com o clamp
3. **Carga mista**: duas vagas com prazo, piso molhado e pedidos urgentes
4. **Dia difícil**: ruas bloqueadas, apagão e pilha alta

Quem fecha a fase 4 libera o modo Sem fim.

## Controles no computador

| Tecla | Ação |
|---|---|
| WASD ou setas | Dirigir |
| R e F | Subir e baixar o garfo |
| E | Aceitar pedido urgente |
| G | Mostrar a rota |
| 1 e 2 | Ver só as cargas de uma carreta |
| H | Buzina |
| Esc | Pausa |

No celular, o volante e os pedais aparecem na tela.

### Missões da Ranqueada

A cada 2 ou 3 carretas, o líder da expedição oferece duas missões e você escolhe uma: **Inventário** (ler etiquetas com o coletor, no tempo do laser) ou **Descarga** (guardar no estoque o que chegou).

### Celular como controle

No PC, clique em **Usar o celular como controle** e aponte a câmera do celular para o QR code. Os dois precisam estar no mesmo Wi-Fi.

## Como é feito

O jogo é um único arquivo, `index.html`, com motor WebGL2 próprio e som gerado no navegador. O `controle.html` é a página que abre no celular; a conexão usa [PeerJS](https://peerjs.com) (WebRTC). O progresso fica salvo no aparelho de cada jogador.
