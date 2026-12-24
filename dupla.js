/* ===== MODO DUPLA =====
   Dois jogadores no mesmo galpão: um PC com tela dividida e dois celulares de controle (co-op), ou cada um na sua tela (online).
   Usa o motor do index.html (malhas, sombras, som, volante). Ninguém tem função fixa: estoque -> caminhão, encaixando e subindo o garfo (ou abraçando com o clamp) e baixando para soltar.
   No online, quem cria a sala decide cargas, pontos e tempo; cada aparelho move a própria máquina, então ela responde na hora. */
(()=>{
const VER=3,X0=500,MX=15,ZE=-9.2,ZD=5.5,LZC=1.1,CL=5.2;
/* ===== Números para ajustar =====
   tempo: segundos da partida; abre: quando cada vaga começa a receber caminhão; prazo: segundos por caminhão, base + por carga
   (encurta até o fim, conforme aperta); folga: segundos entre um caminhão e outro; aviso: segundos finais em que o caminhão avisa que vai sair;
   troca: segundos na oficina; sobe: velocidade do garfo; carga: pontos por carga; cheia: por carga quando fecha; gorjeta: pelo tempo que sobrou; perde: caminhão que vai embora incompleto */
const N={tempo:240,abre:[0,6,35],base:32,porCarga:8,aperta:.3,folga:.6,aviso:12,troca:.9,sobe:2.7,carga:50,cheia:60,gorjeta:120,perde:100,combo:4,estrelas:[2500,6000,10000],vmax:6.8,vcar:6.2,extra:2.2};
const TIPOS=[0,1,4,5],EST8=[0,4,1,5,5,1,4,0].map((t,i)=>({t,x:-12.25+i*3.5,z:ZE})),DOCA=[-9,0,9],PIL=[[-4.6,-1.4],[4.6,-1.4]],OFC=[[-12.8,-1.4],[12.8,-1.4]];
const COR=[[0xff8412,'laranja','#ff8412'],[0x2f7de0,'azul','#2f7de0']],CT=[[.05,.62,1],[1,.2,.62],[.1,.85,.4]],CTH=['#0d9ff0','#f0359c','#18a558'],CTX=[0x0d9ff0,0xf0359c,0x18a558];
const FRASES=['Pega bobina!','Pega pallet!','Ajuda nesse caminhão!'];
const ale=n=>Math.random()*n|0,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).slice(0,16);

/* ===== Estado ===== */
let modo='',eu=0,fase='',J=[],G=null,tela='',acum=0,rodada=0,evN=0,evV=0,evs=[],pausado='',cont=0,contU=0,anteT=0,cams=[null,null],dicas=[],prontos=[false,false],nomes=['Jogador 1','Jogador 2'],sombra=null,tEnv=0;
const manda=()=>modo!=='conv';                       // só o convidado não decide nada
const novoJ=i=>({i,eq:i,tc:0,tp:0,of:0,av:0,x:i?3:-3,z:2.4,h:PI,fh:.055,lto:null,ld:0,lp:0,enc:null,v:0,s:0,sl:0,dr:0,kx:0,kz:0,kh:0,car:null,ult:null,rod:0,ba:0,vol:0,alvo:null,est:{c:0,t:0,b:0,h:0},fz:{e:0,c:0},ac:0});
const novaC=()=>({s:'off',q:[],d:0,D:1,o:30,w:0});
let slA=[];
function zera(){J=[novoJ(0),novoJ(1)];G={t:N.tempo,p:0,cb:1,ch:0,pe:0,e:EST8.map((_,i)=>({n:i%3===1?2:1,w:0})),c:DOCA.map(novaC)};G.c.forEach((c,k)=>c.w=k*.5);slA=DOCA.map(()=>[]);evs=[];cams=[null,null];dicas=[];pausado=''}
function monta1(c){const g=1-G.t/N.tempo,n=g<.12?2:g<.4?2+ale(2):g<.7?3+ale(2):3+ale(3),pre=TIPOS[ale(4)];c.q=Array.from({length:n},()=>({t:Math.random()<.35?pre:TIPOS[ale(4)],ok:0}));c.D=c.d=(N.base+N.porCarga*n)*(1-N.aperta*g);c.s='vem';c.o=24}
const ev=(k,j,o)=>{const e={i:++evN,k,j,...o};evs.push(e);if(evs.length>14)evs.shift();toca(e)};

/* ===== Regras: só no aparelho que manda ===== */
const frente=(p,d=LZC)=>[p.x+sin(p.h)*d,p.z+cos(p.h)*d];
const falta=(t,i)=>{const c=G.c[i];return c.s==='on'?c.q.filter(q=>!q.ok&&q.t===t).length:0};
const alguem=t=>DOCA.reduce((s,_,i)=>s+falta(t,i),0);
/* quantas cargas deste tipo ainda precisam sair do estoque */
const buscar=t=>alguem(t)-J.filter(p=>p.car&&p.car.t===t).length;
const serve2=(p,t)=>(t>3?1:0)===p.eq,topo=i=>(G.e[i].n-1)*PH;
/* tipos que faltam: [com o equipamento da máquina, com o outro] */
function opcoes(p){const n=[0,0];for(const t of TIPOS)if(buscar(t)>0)n[serve2(p,t)?0:1]++;return n}
const precisa=p=>{if(p.car||p.enc)return false;const n=opcoes(p);return!n[0]&&n[1]>0};
function oficina(p,dt){const d=OFC.some(o=>hypot(p.x-o[0],p.z-o[1])<1.35);p.av-=dt;if(!d){p.of=p.tp=0;if(p.tc>0)p.tc=0;return}
 if(p.tc>0){const a=p.tc;p.tc-=dt;if(a>N.troca/2&&p.tc<=N.troca/2){p.eq=1-p.eq;p.est.t++;ev('troca',p.i,{n:p.eq})}if(p.tc<=0){p.tc=0;p.of=1}return}
 if(p.of||abs(p.v)>1.3){p.tp=0;return}if((p.tp+=dt)>.16){if(p.car){if(p.av<=0){p.av=1.8;ev('nao',p.i,{m:'Solte a carga antes de trocar'})}}else{p.tc=N.troca;p.tp=0;ev('chave',p.i)}}}
/* quem manda confere a altura do garfo: subiu encaixado, pegou; baixou no caminhão, soltou */
function mexe(p){
 if(p.tc>0)return;
 if(!p.car){const m=p.enc;if(m&&G.e[m.k]?.n&&p.fh>m.y+.055+.22){const e=G.e[m.k],t=EST8[m.k].t;if(abs(topo(m.k)-m.y)>.1||!serve2(p,t))return;e.n--;if(!e.n)e.w=1.1;p.car={t};p.ult=m.k;p.enc=null;p.fz.e++;ev('pega',p.i)}
  else if(!m&&p.av<=0&&p.l>0)EST8.forEach((v,i)=>{if(p.av<=0&&G.e[i].n&&!serve2(p,v.t)&&hypot(v.x-p.x,v.z-p.z)<2.3&&abs(wrap(Math.atan2(v.x-p.x,v.z-p.z)-p.h))<.5){p.av=2;ev('nao',p.i,{m:v.t>3?'Bobina é com clamp':'Pallet é com garfo'})}});
  return}
 const a=sobre(p);
 if(a&&p.fh<a.y+.11){if(a.d!==undefined){const c=G.c[a.d],q=c.q.find(q=>!q.ok&&q.t===p.car.t);if(!q)return;q.ok=1;p.car=null;p.est.c++;p.fz.c++;G.p+=N.carga*G.cb;ev('carrega',p.i,{d:a.d,n:N.carga*G.cb});if(c.q.every(q=>q.ok))fecha(a.d)}
  else{G.e[a.k].n++;p.car=null;ev('volta',p.i)}return}
 if(!a&&p.l<0&&p.fh<.5&&p.av<=0){const[fx,fz]=frente(p),k=DOCA.findIndex(x=>abs(fx-x)<1.4&&fz>ZD-1.2);if(k>=0){p.av=1.6;ev('nao',p.i,{m:G.c[k].s!=='on'?'Espere o caminhão':falta(p.car.t,k)?'Encoste mais um pouco':'Este caminhão não pediu isso'})}}}
/* onde a carga da máquina pode ser solta agora */
function sobre(p){if(!p.car)return null;const[fx,fz]=frente(p),k=DOCA.findIndex(x=>abs(fx-x)<.85);
 if(k>=0&&fz>ZD+.12&&cos(p.h)>.8&&falta(p.car.t,k))return{d:k,y:0};
 if(!alguem(p.car.t)&&cos(p.h)<-.8){const i=EST8.findIndex((v,i)=>v.t===p.car.t&&G.e[i].n<2&&hypot(fx-v.x,fz-v.z)<.35);if(i>=0)return{k:i,y:G.e[i].n*PH}}return null}
function fecha(k){const c=G.c[k],n=c.q.length,g=round((N.cheia*n+N.gorjeta*c.d/c.D)/10)*10*G.cb;G.p+=g;G.ch++;c.s='sai';c.w=.45;ev('cheia',-1,{d:k,n:g});G.cb=min(N.combo,G.cb+1)}
function regras(dt){
 G.t=max(0,G.t-dt);G.e.forEach(e=>{if(!e.n&&(e.w-=dt)<=0)e.n=1+ale(2)});
 G.c.forEach((c,k)=>{if(c.s==='off'){if(G.t>N.tempo-N.abre[k])return;if((c.w-=dt)<=0&&G.t>10)monta1(c)}
  else if(c.s==='vem'){c.o=max(0,c.o-max(1.4,c.o*3)*dt);if(c.o<.03){c.o=0;c.s='on';ev('chega',-1,{d:k})}}
  else if(c.s==='on'){const a=c.d;c.d-=dt;if(a>N.aviso&&c.d<=N.aviso)ev('aviso',-1,{d:k});if(c.d<=0){G.p=max(0,G.p-N.perde);G.pe++;G.cb=1;c.s='sai';c.w=.15;ev('perdeu',-1,{d:k,n:-N.perde})}}
  else if((c.w-=dt)<0){c.o+=(2+c.o*2.6)*dt;if(c.o>24){Object.assign(c,novaC());c.w=N.folga}}});
 for(const p of J){oficina(p,dt);mexe(p)}
 if(G.t<=0){fase='fim';ev('fim',-1);mostraFim()}}

/* ===== Garfo: um toque muda um nível, segurar continua, e ele para sozinho na altura certa ===== */
const BX=.055,AL=.42;
function niv(p){if(p.car){const a=sobre(p),L=[AL,PH+AL];if(a)L.unshift(a.y+.05);return a&&a.y>1?[a.y+.05,PH+AL]:L}if(p.enc)return[p.enc.y+BX,p.enc.y+AL];return[BX,PH+BX]}
function garfo(p,l,dt){const L=niv(p);p.l=l;p.lh=l&&l===p.ld?(p.lh||0)+dt:0;if(l&&(l!==p.ld||p.lto===null&&p.lh>.33)){const c=L.filter(v=>l>0?v>p.fh+.04:v<p.fh-.04);if(c.length)p.lto=l>0?c[0]:c.at(-1)}p.ld=l;
 if(p.lto===null){const c=L.reduce((a,b)=>abs(b-p.fh)<abs(a-p.fh)?b:a);if(!p.car&&!p.enc&&abs(c-p.fh)>.01)p.lto=c;return}
 const d=p.lto-p.fh,m=N.sobe*(p.car?.9:1.1)*dt;if(abs(d)<=m){p.fh=p.lto;p.lto=null}else p.fh+=sign(d)*m;p.hyd=1}
/* o botão que falta apertar: 1 sobe, -1 baixa */
function pedeG(p){if(p.tc>0)return 0;if(p.car)return sobre(p)||p.fh>1&&!perto(p)?-1:0;if(p.enc)return 1;const m=p.alvo;if(m&&m.k!==undefined){const d=m.y+BX-p.fh;return abs(d)>.12?sign(d):0}return 0}
const perto=p=>p.z<ZE+2.4;

/* ===== Direção: a mesma sensação da Ranqueada, com curva mais fechada e sem mexer no garfo ===== */
function anda(p,jx,jy,jl,dt){
 const on=fase==='joga'&&!pausado;if(!on||p.tc>0)jx=jy=jl=0;garfo(p,jl,dt);
 const av=abs(p.v),m=p.alvo=on?mira(p):null,re=jy>.9&&abs(jx)<.6&&p.v>2.6&&!m;p.ac=clamp(p.ac+(re?dt:-dt*2.5),0,1);
 let vm=((p.car?N.vcar:N.vmax)+p.ac*N.extra)*(p.fh>1?.86:1),tv=jy*(jy<0?.78:1)*vm*(1-.22*abs(jx));if(p.enc)jx*=.15;
 // chegando no alvo: freia, aponta e espera o garfo ficar na altura certa
 if(m&&jy>.1){const alto=m.k!==undefined&&!p.car&&abs(m.y+BX-p.fh)>.14&&!p.enc,r=m.d-(alto?1.95:LZC);tv=min(tv,r<.02?0:.7+max(0,r)*3.6);if(abs(jx)<.75||jx*-m.a>0)p.h=wrap(p.h+clamp(m.a*(1-Math.exp(-6*dt)),-2.8*dt,2.8*dt));
  const th=m.d_,e=(m.x-p.x)*cos(th)-(m.z-p.z)*sin(th),q=clamp(e*(1-Math.exp(-3.2*min(1,p.v)*dt)),-1.5*dt,1.5*dt);if(m.d<2.6){p.x+=cos(th)*q;p.z-=sin(th)*q;p.h=wrap(p.h+wrap(th-p.h)*(1-Math.exp(-5*min(1,p.v)*dt)))}}
 if(jy>.1&&precisa(p)&&!p.of){const d=min(...OFC.map(o=>hypot(p.x-o[0],p.z-o[1])));if(d<3.4)tv=min(tv,d<.95?0:.7+(d-.9)*2.6)}
 const ac=(jy*p.v<0?19:abs(tv)<av?(jy?11:8):p.v<2?14:9)*dt;p.v+=clamp(tv-p.v,-ac,ac);
 const gr=-jx*(.4+.6*abs(jx))*lerp(2.85,2,clamp((av-1)/4,0,1))*(1+.5*p.dr);
 p.s=damp(p.s,clamp(Math.atan(gr*1.35/max(av,.55)),-1.2,1.2),12,dt);
 const quer=on&&!m&&(p.dr>.3?av>1.5&&abs(jx)>.25:p.v>3.6&&abs(jx)>.86);p.dr=damp(p.dr,quer?1:0,quer?9:7,dt);if(p.dr<.02)p.dr=0;
 const w=p.v*tan(p.s)/1.35;p.sl=p.dr?clamp(damp(p.sl+w*dt*p.dr,0,2.6,dt),-.9,.9):damp(p.sl,0,16,dt);
 p.h=wrap(p.h+(w+p.kh)*dt);p.x+=(sin(p.h-p.sl)*p.v+p.kx)*dt;p.z+=(cos(p.h-p.sl)*p.v+p.kz)*dt;p.kx=damp(p.kx,0,6,dt);p.kz=damp(p.kz,0,6,dt);p.kh=damp(p.kh,0,6,dt);
 p.rod+=p.v*dt;p.vol=lerp(p.vol,jx,1-Math.exp(-14*dt));p.ba-=dt;encaixa(p);bate(p)}
/* o garfo está dentro do pallet, ou os braços já envolveram a bobina */
function encaixa(p){if(p.car){p.enc=null;return}if(p.enc){const v=EST8[p.enc.k];if(!G.e[p.enc.k].n||hypot(v.x-p.x,v.z-p.z)>LZC+.3)p.enc=null;return}
 EST8.forEach((v,i)=>{if(p.enc||!G.e[i].n||!serve2(p,v.t))return;const d=hypot(v.x-p.x,v.z-p.z),a=wrap(Math.atan2(v.x-p.x,v.z-p.z)-p.h);if(d<LZC+.13&&abs(a)<.3&&abs(topo(i)+BX-p.fh)<.16){p.enc={k:i,y:topo(i)};p.v*=.3;if(meu(p.i))soa(p.eq?'set':'pick')}})}
function mira(p){let b=null;const t=(x,z,th,o)=>{const d=hypot(x-p.x,z-p.z),a=wrap(Math.atan2(x-p.x,z-p.z)-p.h);if(d>3.9||abs(a)>.75||abs(wrap(th-p.h))>1)return;const n=d+abs(a)*2;if(!b||n<b.n)b={n,d,a,x,z,d_:th,...o}};
 if(p.ult!==null&&hypot(EST8[p.ult].x-p.x,EST8[p.ult].z-p.z)>3)p.ult=null;
 if(!p.car)EST8.forEach((v,i)=>G.e[i].n&&serve2(p,v.t)&&t(v.x,v.z,PI,{k:i,y:topo(i)}));
 else{DOCA.forEach((x,k)=>falta(p.car.t,k)&&t(x,ZD+.62,0,{dk:k}));if(!alguem(p.car.t))EST8.forEach((v,i)=>v.t===p.car.t&&G.e[i].n<2&&i!==p.ult&&t(v.x,v.z,PI,{k:i,y:G.e[i].n*PH}))}
 return b}
const bolas=p=>{const s=sin(p.h),c=cos(p.h),o=[[p.x-s*.25,p.z-c*.25,.62],[p.x-s*1.2,p.z-c*1.2,.62]];if(p.car)o.push([p.x+s*LZC,p.z+c*LZC,.5]);return o};
function bate(p){let hit=0;const empurra=(nx,nz,d)=>{p.x+=nx*d;p.z+=nz*d;const vn=(sin(p.h-p.sl)*nx+cos(p.h-p.sl)*nz)*p.v;if(vn<0){hit=max(hit,-vn);p.v*=1-min(.9,abs(vn/(abs(p.v)||1)))*.75}};
 for(let v=0;v<2;v++)for(const[i,b]of bolas(p).entries()){const[x,z,r]=bolas(p)[i];
  if(x<-MX+r)empurra(1,0,-MX+r-x);if(x>MX-r)empurra(-1,0,x-MX+r);
  if(i<2){if(z<ZE+1.25+r-.62)empurra(0,1,ZE+1.25+r-.62-z);if(z>ZD-.02-r)empurra(0,-1,z-ZD+.02+r)}
  else{const em=DOCA.some((q,k)=>G.c[k].s==='on'&&abs(x-q)<1.1);if(!em&&z>ZD-.1-r)empurra(0,-1,z-ZD+.1+r);if(z<ZE+1&&p.ult===null&&!(p.alvo&&p.alvo.k!==undefined))empurra(0,1,min(.05,ZE+1-z))}
  for(const[ox,oz,or]of PIL.map(q=>[...q,.42])){const d=hypot(x-ox,z-oz)||.01,m=r+or-d;if(m>0)empurra((x-ox)/d,(z-oz)/d,m)}}
 // ponta do garfo: não atravessa carga do outro equipamento nem pilha em outra altura
 if(!p.car&&!p.enc){const[x,z]=frente(p,1.5);EST8.forEach((v,i)=>{if(!G.e[i].n||serve2(p,v.t)&&abs(topo(i)+BX-p.fh)<.2)return;const y=topo(i);if(p.fh>y+PH-.1)return;const d=hypot(x-v.x,z-v.z)||.01;if(d<.62)empurra((x-v.x)/d,(z-v.z)/d,.62-d)})}
 if(hit>2.6&&p.ba<=0){p.ba=.5;soa('bump',hit*.35,p.i);if(meu(p.i))p.tr=.16}}
/* trombada entre as duas máquinas: empurra, gira um pouco e ninguém perde a carga */
function tromba(a,b,soA){for(const A of bolas(a))for(const B of bolas(b)){const d=hypot(A[0]-B[0],A[1]-B[1])||.01,m=A[2]+B[2]-d;if(m<=0)continue;const nx=(A[0]-B[0])/d,nz=(A[1]-B[1])/d,q=soA?1:.5;
  const rv=(sin(a.h)*a.v-sin(b.h)*b.v)*nx+(cos(a.h)*a.v-cos(b.h)*b.v)*nz;a.x+=nx*m*q;a.z+=nz*m*q;if(!soA){b.x-=nx*m*q;b.z-=nz*m*q}
  if(rv<-1.6&&(a.ba<=0||b.ba<=0)){const f=min(5,-rv)*.8,g=(Math.random()-.5)*2.6;a.kx+=nx*f;a.kz+=nz*f;a.kh+=g;a.v*=.35;a.ba=b.ba=.7;a.tr=.2;if(!soA){b.kx-=nx*f;b.kz-=nz*f;b.kh-=g;b.v*=.35;b.tr=.2}if(manda()){a.est.b++;b.est.b++;ev('tromba',a.i)}else soa('bump',1.5,a.i)}
  return}}

/* ===== Sons e avisos ===== */
const meu=i=>modo==='coop'||i===eu;
const soa=(k,v=1)=>{try{sfx(k,v)}catch(e){}};
function avisa(t,c='',j=-1){const e=document.createElement('div');e.textContent=t;e.className=c;const b=$(j>=0&&modo==='coop'?'duM'+j:'duM');while(b.children.length>1)b.firstChild.remove();b.append(e);setTimeout(()=>e.remove(),1900)}
function toca(e){const M=e.j>=0&&meu(e.j);
 if(e.k==='pega'&&M)soa('pick');else if(e.k==='volta'&&M)soa('set');
 else if(e.k==='carrega'){if(M)avisa('+'+e.n,'ok',e.j);soa('ok')}
 else if(e.k==='cheia'){soa('win');avisa(`Caminhão ${e.d+1} cheio! +${e.n}`,'ok')}
 else if(e.k==='perdeu'){soa('crash');avisa(`Caminhão ${e.d+1} foi embora! ${e.n}`,'no')}
 else if(e.k==='chega'){soa('alerta')}
 else if(e.k==='aviso'){soa('horn');avisa(`Caminhão ${e.d+1} vai sair!`,'f')}
 else if(e.k==='tromba'){soa('bump',1.8);treme2(e.j,90);treme2(1-e.j,90)}
 else if(e.k==='nao'&&M){avisa(e.m,'no',e.j);soa('erro')}
 else if(e.k==='chave'){if(M)soa('chave')}
 else if(e.k==='troca'){if(M){avisa(EQ[e.n]+' instalado','ok',e.j);soa('ok')}}
 else if(e.k==='horn'){soa('horn')}
 else if(e.k==='fala'){soa('chama');avisa((M?'Você':nomes[e.j])+': '+FRASES[e.n],'f')}
 else if(e.k==='fim')soa('win')}
function buz(i){if(manda()){J[i]&&J[i].est.h++;ev('horn',i)}else{soa('horn');rede({e:'horn'})}}
function fala(n){if(manda())ev('fala',eu,{n});else rede({e:'fala',n})}

/* ===== Comandos ===== */
const tecla=(a,b)=>(key[a]?1:0)-(key[b]?1:0);
function comando(i){let x=0,y=0,l=0;
 if(modo==='coop'){const c=CEL[i];x=c.x;y=c.y;l=c.l||c.lp;c.lp=0;if(i===0){x+=tecla('d','a');y+=tecla('w','s');l+=tecla('r','f')}else{x+=tecla('arrowright','arrowleft');y+=tecla('arrowup','arrowdown');l+=tecla('o','l')}}
 else{x=inp.x+rem.x+tecla('d','a')+tecla('arrowright','arrowleft');y=inp.y+rem.y+tecla('w','s')+tecla('arrowup','arrowdown');l=(inp.l||rem.l||inp.lp||0)+tecla('r','f');inp.lp=0}
 if(DU.robo&&DU.robo[i])return DU.robo[i](J[i],G);
 return[clamp(x,-1,1),clamp(y,-1,1),clamp(l,-1,1)]}

/* ===== Celulares de controle (co-op): um QR code para cada jogador ===== */
const CEL=[0,1].map(i=>({i,p:null,c:null,on:false,cod:'',x:0,y:0,l:0,lp:0,n:0,t:0,u:'',h:0,er:''}));
async function abreCel(s){if(s.p&&!s.p.destroyed)return;s.er='';try{await carregaP()}catch(e){s.er='net';return pinta()}if(modo!=='coop'||s.p&&!s.p.destroyed)return;
 const cod=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join(''),p=s.p=new Peer('simemp-'+cod),tm=setTimeout(()=>{if(s.p===p&&!p.open){s.er='net';pinta()}},12000);
 p.on('open',()=>{clearTimeout(tm);if(s.p===p){s.cod=cod;s.er='';pinta()}});
 p.on('disconnected',()=>setTimeout(()=>{if(s.p===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2000));
 p.on('error',()=>{if(s.p===p&&!s.on&&!p.open){clearTimeout(tm);s.er='net';pinta()}});
 p.on('connection',c=>{c.on('open',()=>{const v=s.c;s.c=c;if(v&&v!==c){try{v.send({fora:2})}catch(e){}setTimeout(()=>v.close(),400)}Object.assign(s,{on:true,n:0,u:'',t:performance.now(),x:0,y:0});soa('ok');if(pausado==='cel'+s.i)pausa('');pinta()});
  c.on('data',d=>{if(s.c===c&&d)leCel(s,d)});c.on('close',()=>{if(s.c===c)caiCel(s)})})}
function caiCel(s){if(!s.on)return;Object.assign(s,{on:false,c:null,x:0,y:0});if(fase==='joga'||fase==='conta')pausa('cel'+s.i);pinta()}
function leCel(s,d){s.t=performance.now();if(d.e){if(d.e==='horn')buz(s.i);else if(d.e==='pausa')pausa(pausado?'':'menu');else if(d.e==='sai')s.x=s.y=s.l=0;else if(d.e==='go')botaoCel(s);return}
 if(!(d.n>s.n))return;s.n=d.n;s.x=clamp(+d.x||0,-1,1);s.y=clamp(+d.y||0,-1,1);s.l=clamp(+d.l||0,-1,1);if(s.l)s.lp=s.l}
function botaoCel(s){if(tela==='coop'){if(CEL.every(c=>c.on))comeca()}else if(tela==='pausa')pausa('');else if(tela==='fim')comeca()}
function treme2(i,v){if(modo==='coop'){const c=CEL[i];if(c?.on)try{c.c.send({b:v})}catch(e){}}else if(i===eu)try{treme(v);navigator.vibrate?.(v)}catch(e){}}
setInterval(()=>{if(modo!=='coop')return;const n=performance.now();for(const s of CEL){if(!s.on)continue;if(n-s.t>450)s.x=s.y=s.l=0;if(n-s.t>4500){const c=s.c;caiCel(s);try{c.close()}catch(e){}continue}
 const m=tela==='coop'?['Você é o Jogador '+(s.i+1),'Sua máquina é a '+COR[s.i][1]+'. '+(CEL.every(c=>c.on)?'Os dois estão prontos!':'Esperando o outro jogador ler o QR code.'),CEL.every(c=>c.on)?'Começar':'Esperando']:tela==='pausa'?['Pausa','Olhe para a tela do jogo.','Continuar']:tela==='fim'?['Fim da partida',G.p+' pontos da dupla.','Jogar de novo']:0,
  o={g:J[s.i]?(J[s.i].fh>.75?2:1):1,s:J[s.i]&&fase==='joga'?pedeG(J[s.i]):0,r:0,a:'',m,p:0,l:0,du:s.i+1},j=JSON.stringify(o);if(j!==s.u||n-s.h>1000){s.u=j;s.h=n;try{s.c.send(o)}catch(e){}}}},100);

/* ===== Sala online ===== */
const ALF='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let sP=null,sC=null,sala='',sErr='',vivo=0,ouvi=-1,tentou=0,queda=0,ordemS=0,remoto=null;
const rede=o=>{if(sC?.open)try{sC.send(o)}catch(e){}};
const linkSala=()=>(/^(localhost|127\.0\.0\.1|wilrehder\.github\.io)$/.test(location.hostname)?location.href.split('#')[0]:SITE)+'#sala='+sala;
const NET=()=>/^(localhost|127\.0\.0\.1|wilrehder\.github\.io)$/.test(location.hostname)?'Não consegui preparar a sala. Confira a internet; rede de empresa ou VPN pode bloquear.':'A dupla funciona no link do site: wilrehder.github.io/forklift-Simulator';
async function criaSala(){modo='anf';eu=0;rodada=0;fase='';sErr='';sala='';prontos=[false,false];nomes=[save.jog?.nome||'Jogador 1','Jogador 2'];vai('sala');try{await carregaP()}catch(e){sErr=NET();return pinta()}if(modo!=='anf')return;
 const cod=[...crypto.getRandomValues(new Uint8Array(4))].map(v=>ALF[v%31]).join(''),p=sP=new Peer('simdup-'+cod.toLowerCase()),tm=setTimeout(()=>{if(sP===p&&!p.open){sErr=NET();pinta()}},12000);
 p.on('open',()=>{clearTimeout(tm);if(sP===p){sala=cod;pinta()}});
 p.on('disconnected',()=>setTimeout(()=>{if(sP===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2000));
 p.on('error',e=>{if(sP!==p)return;if(e.type==='unavailable-id'&&!sala){clearTimeout(tm);p.destroy();return criaSala()}if(!sala){clearTimeout(tm);sErr=NET();pinta()}});
 p.on('connection',c=>c.on('open',()=>{
  if(sC?.open&&sC.peer!==c.peer&&performance.now()-vivo<4000){c.send({k:'cheia'});return setTimeout(()=>c.close(),500)}
  if(c.metadata?.v!==VER){c.send({k:'ver'});return setTimeout(()=>c.close(),500)}
  const v=sC;sC=c;if(v&&v!==c)try{v.close()}catch(e){}ouvi=-1;vivo=performance.now();nomes[1]=esc(c.metadata?.nome||'Jogador 2')||'Jogador 2';queda=0;soa('ok');if(pausado==='rede')pausa('');estado(1);pinta();
  c.on('data',d=>{if(sC===c&&d)ouveC(d)});c.on('close',()=>{if(sC===c)caiu()})}))}
async function entraSala(cod){cod=String(cod).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);if(cod.length<4){sErr='O código tem 4 letras ou números.';return pinta()}
 modo='conv';eu=1;rodada=0;sala=cod;sErr='';tentou=0;prontos=[false,false];nomes=['Jogador 1',save.jog?.nome||'Jogador 2'];zera();fase='';vai('sala');ligaC()}
async function ligaC(){try{sP?.destroy()}catch(e){}sP=sC=null;try{await carregaP()}catch(e){sErr=NET();return pinta()}if(modo!=='conv')return;
 const p=sP=new Peer(),meuP=()=>sP===p&&modo==='conv',tm=setTimeout(()=>meuP()&&!sC?.open&&denovo(),12000);
 p.on('error',e=>{if(!meuP()||sC?.open)return;clearTimeout(tm);if(e.type==='peer-unavailable'&&!fase){sErr='Não achei a sala '+sala+'. Confira o código e se a sala ainda está aberta.';sP=null;p.destroy();return pinta()}denovo()});
 p.on('open',()=>{if(!meuP())return;const c=p.connect('simdup-'+sala.toLowerCase(),{serialization:'json',reliable:false,metadata:{v:VER,nome:save.jog?.nome||''}});
  c.on('open',()=>{if(!meuP())return;clearTimeout(tm);sC=c;vivo=performance.now();ordemS=0;tentou=0;queda=0;sErr='';if(pausado==='rede')pausado='';soa('ok');pinta()});
  c.on('data',d=>{if(sC===c&&d)ouveA(d)});c.on('close',()=>{if(sC===c)caiu()})})}
function denovo(){sC=null;if(modo!=='conv')return;if(++tentou>6){if(!fase){sErr='Não consegui ligar os dois aparelhos. Tentem no mesmo Wi-Fi: 4G ou rede de empresa pode bloquear.';try{sP?.destroy()}catch(e){}sP=null}return pinta()}pinta();setTimeout(()=>modo==='conv'&&!sC?.open&&ligaC(),1300)}
function caiu(){sC=null;prontos[1-eu]=false;if(fase==='joga'||fase==='conta'){queda=performance.now();if(manda())pausa('rede');else{pausado='rede';vai('pausa')}}if(modo==='conv'){tentou=0;denovo()}pinta()}
/* o que o convidado manda: a própria máquina e os botões */
function ouveC(d){vivo=performance.now();if(d.e){if(d.e==='horn')buz(1);else if(d.e==='fala')ev('fala',1,{n:clamp(d.n|0,0,2)});else if(d.e==='pronto'){prontos[1]=!!d.v;pinta();juntos()}else if(d.e==='pausa')pausa(pausado?'':'menu');else if(d.e==='tchau')caiu();return}
 if(!(d.i>ouvi))return;ouvi=d.i;if(d.r!==rodada||!J[1])return;const p=J[1],f=v=>Number.isFinite(+v)?+v:0;remoto={x:clamp(f(d.x),-MX,MX),z:clamp(f(d.z),ZE,ZD),h:f(d.h),v:clamp(f(d.v),-12,12),s:clamp(f(d.s),-1.3,1.3),sl:f(d.sl),vol:f(d.w),fh:clamp(f(d.fh),0,3),t:performance.now()};p.l=f(d.l);p.enc=Array.isArray(d.en)&&EST8[d.en[0]]?{k:d.en[0],y:f(d.en[1])}:null;p.dr=+d.dr||0}
/* o que quem criou a sala manda: tudo o que os dois precisam ver */
function estado(ja){const n=performance.now();if(!sC?.open||!ja&&n-tEnv<48)return;tEnv=n;const r=(v,k=100)=>round(v*k)/k;
 rede({k:'s',i:++ordemS,f:fase,r:rodada,pz:pausado,ct:cont,pr:prontos,nm:nomes,t:r(G?.t||0),p:G?.p,cb:G?.cb,ch:G?.ch,pe:G?.pe,ee:G?.e.map(e=>e.n),c:G?.c.map(c=>[c.s,c.q.map(q=>[q.t,q.ok]),r(c.d),r(c.D),r(c.o)]),j:J.map(p=>[r(p.x),r(p.z),r(p.h,1000),r(p.v),r(p.s),r(p.sl),r(p.vol),p.car?p.car.t+1:0,p.est,p.fz,p.ult,r(p.dr),p.eq,r(p.tc),p.of,r(p.fh),p.enc?1:0]),e:evs.slice(-10)})}
function ouveA(d){vivo=performance.now();if(d.k==='cheia'||d.k==='ver'){sErr=d.k==='cheia'?'Essa sala já tem dois jogadores.':'Os dois aparelhos estão com versões diferentes. Feche e abra o jogo nos dois.';const p=sP;sP=sC=null;setTimeout(()=>p?.destroy(),300);return pinta()}
 if(d.k==='tchau'){sErr='Seu colega fechou a sala.';sC=null;try{sP?.destroy()}catch(e){}sP=null;fase='';vai('sala');return}
 if(d.k!=='s'||!(d.i>ordemS))return;ordemS=d.i;
 if(d.r!==rodada){rodada=d.r;zera();evV=0;evV=d.e.length?d.e[0].i-1:0;acorda2()}
 const f0=fase,pz0=pausado,pr0=''+prontos+nomes;fase=d.f;pausado=d.pz;cont=d.ct;prontos=d.pr;nomes=d.nm;
 Object.assign(G,{t:d.t,p:d.p||0,cb:d.cb||1,ch:d.ch||0,pe:d.pe||0});if(d.ee)G.e=d.ee.map(n=>({n,w:0}));if(d.c)G.c=d.c.map(c=>({s:c[0],q:c[1].map(q=>({t:q[0],ok:q[1]})),d:c[2],D:c[3],o:c[4]}));
 d.j.forEach((v,i)=>{const p=J[i];if(!p)return;{const c=v[7]?{t:v[7]-1}:null;if(c&&!p.car&&i===eu)p.enc=null;p.car=c}p.est=v[8];p.fz=v[9];if(i!==eu||v[10]!==null)p.ult=v[10];p.eq=v[12];p.tc=v[13];p.of=v[14];if(i===0){remoto={x:v[0],z:v[1],h:v[2],v:v[3],s:v[4],sl:v[5],vol:v[6],fh:v[15],t:performance.now()};p.enc=v[16]?p.enc||{k:0,y:0}:null;p.dr=v[11]}});
 for(const e of d.e)if(e.i>evV){evV=e.i;toca(e)}
 if(f0!==fase||pz0!==pausado){if(fase==='fim')mostraFim();else if(pausado)vai('pausa');else if(fase==='joga'||fase==='conta')vai('')}else if(pr0!==''+prontos+nomes)pinta()}
/* a máquina do colega: anda pela última velocidade conhecida e corrige sem tranco */
function segue(p,dt){const r=remoto;if(!r)return;const a=min(.25,(performance.now()-r.t)/1000),w=r.v*tan(r.s)/1.35,h=r.h+w*a,x=r.x+sin(r.h+w*a/2-r.sl)*r.v*a,z=r.z+cos(r.h+w*a/2-r.sl)*r.v*a;
 if(hypot(x-p.x,z-p.z)>4){p.x=x;p.z=z;p.h=h}else{p.x=damp(p.x,x,16,dt);p.z=damp(p.z,z,16,dt);p.h=wrap(p.h+wrap(h-p.h)*(1-Math.exp(-16*dt)))}p.v=r.v;p.s=damp(p.s,r.s,14,dt);p.sl=r.sl;p.vol=damp(p.vol,r.vol,14,dt);p.fh=damp(p.fh,r.fh,22,dt);p.rod+=p.v*dt;p.ba-=dt}
setInterval(()=>{if(modo!=='anf'&&modo!=='conv')return;const n=performance.now();if(sC?.open){if(modo==='anf')estado(n-tEnv>400);else if(document.hidden||!DU.on||fase!=='joga')rede({i:0});if(n-vivo>5000){const c=sC;caiu();try{c.close()}catch(e){}}}if(pausado==='rede')pinta()},300);
document.addEventListener('visibilitychange',()=>{if(!DU.on||fase!=='joga'||!document.hidden)return;if(manda())pausa(pausado||'menu');else rede({e:'pausa'})});
addEventListener('pagehide',()=>{if(modo==='anf')rede({k:'tchau'});else if(modo==='conv')rede({e:'tchau'})});

/* ===== Partida ===== */
function juntos(){if(modo==='anf'&&prontos[0]&&prontos[1]&&sC?.open)comeca()}
function comeca(){if(!manda()||fase==='conta')return;audio();zera();rodada=rodada%9999+1;prontos=[false,false];remoto=null;G.c[0].w=0;fase='conta';cont=3;contU=0;acorda2();vai('');estado(1)}
function acorda2(){DU.on=true;remoto=null;st='dupla';F=J[eu];document.body.classList.add('du');document.body.classList.toggle('duo',modo!=='coop');menu(false);$('top').hidden=true;$('duH').hidden=false;$('duH').className=modo==='coop'?'co':'';try{arranca()}catch(e){}wake()}
let wl=null;async function wake(){try{if(!wl||wl.released)wl=await navigator.wakeLock?.request('screen')}catch(e){}}
function pausa(q){if(!manda()){rede({e:'pausa'});return}if(fase!=='joga'&&fase!=='conta')return;pausado=q;vai(q?'pausa':'');estado(1)}
function sai(){if(modo==='anf')rede({k:'tchau'});else if(modo==='conv')rede({e:'tchau'});const p=sP,c=[...CEL];sP=sC=null;setTimeout(()=>{try{p?.destroy()}catch(e){}},300);for(const s of c){if(s.c)try{s.c.send({fora:1})}catch(e){}const q=s.p;Object.assign(s,{p:null,c:null,on:false,cod:'',x:0,y:0,er:''});setTimeout(()=>{try{q?.destroy()}catch(e){}},300)}
 modo='';fase='';pausado='';sErr='';sala='';const j=DU.on;DU.on=false;document.body.classList.remove('du','duo');$('duH').hidden=true;$('du').hidden=true;tela='';if(j){load(sel);st='menu';trZ=0;docks();camP=null;inicio();menu(true)}if(/^#sala=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
function passo(dt){
 if(fase==='conta'&&manda()&&!pausado){contU+=dt;if(contU>=.8){contU=0;cont--;if(cont<=0){fase='joga';ev('chega',-1,{d:0})}else soa('tique')}}
 for(const p of J){const loc=modo==='coop'||p.i===eu;if(loc){const[x,y,l]=comando(p.i);p.jy=y;anda(p,x,y,l||0,dt)}else segue(p,dt)}
 if(modo==='coop')tromba(J[0],J[1]);else tromba(J[eu],J[1-eu],1);
 if(fase==='joga'&&!pausado){if(manda())regras(dt);else{G.t=max(0,G.t-dt);for(const c of G.c)if(c.s==='on')c.d-=dt}
  const s=Math.ceil(G.t);if(s!==anteT){if(s<=10&&s>0)soa('tique');if(s===60&&anteT===61)avisa('Último minuto!','f');anteT=s}}}
function quadro(now,dt){
 acum+=dt;let n=0;while(acum>1/60&&n++<6){passo(1/60);acum-=1/60}if(n>=6)acum=0;
 if(modo==='anf')estado();else if(modo==='conv'&&now-tEnv>45){tEnv=now;const p=J[eu],r=(v,k=1000)=>round(v*k)/k;rede({i:++ouvi,r:rodada,x:r(p.x),z:r(p.z),h:r(p.h),v:r(p.v),s:r(p.s),sl:r(p.sl),w:r(p.vol,100),dr:r(p.dr,100),fh:r(p.fh),l:p.l,en:p.enc?[p.enc.k,p.enc.y]:0})}
 const m=J[eu];F=m;canta=max(J[0].dr,J[1].dr)*.7;acelr=max(...J.map(p=>abs(p.jy||0)));bomba=max(...J.map(p=>p.lto!==null&&p.fh>.06?.6:0));
 pinta3(now,dt);painel2()}

/* ===== Galpão da dupla ===== */
const sem=s=>()=>(s=s*16807%2147483647)/2147483647;
const galpao=new Mesh(b=>{const R=sem(11),q=(x0,z0,x1,z1,c,m,y=0)=>b.poly([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],[0,y-1,0],hex(c),m),Y=0xe0b81a,W=0xe8e6df,PA=0xc4b89f;
 q(-120,-120,120,120,0x6b6b6f,1,GR);q(-MX-.3,-13,MX+.3,ZD,0x77726b,1);
 b.box(0,GR/2,ZD+.02,MX*2+.6,-GR,.1,0x9b958a,{m:10});b.box(0,-.05,ZD,MX*2+.6,.12,.14,Y);b.box(0,.006,ZD-.3,MX*2,.012,.4,Y,{m:9});
 b.box(0,1.7,-13,MX*2+.9,3.4,.3,PA,{m:10});b.box(0,3.45,-13,MX*2+1,.12,.42,0x4a4f52);for(const e of[-1,1]){b.box(e*(MX+.15),.55,(ZD-13)/2,.3,1.1,ZD+13,PA,{m:10});b.box(e*(MX+.15),1.13,(ZD-13)/2,.42,.08,ZD+13.1,0x4a4f52)}
 for(const x of[-8,8]){b.box(x,2.5,-12.8,4.8,1.45,.08,0xffffff);b.arte(x,2.5,-12.75,4.6,4.6*.266,'placa',0)}b.box(0,2.5,-12.8,4.4,1.2,.08,0x24282b);b.sign(0,2.5,-12.75,4.2,1.05,138,0);
 // estoque: pilhas de trás e vagas
 EST8.forEach((v,i)=>{const x=v.x;for(const e of[-1,1])b.box(x+e*.85,.008,ZE+.05,.1,.012,2,Y,{m:9});b.box(x,.008,ZE+1.02,1.8,.012,.1,Y,{m:9});let y=0;for(let k=0;k<2;k++){if(v.t>3){const kf=v.t===5;b.rolo(x,y+.006,ZE-1.35,.55,1.12,kf?'kraft':'branca',R()*6,20);b.tubo(x,y+1.1,ZE-1.35,.551,.026,kf?0xa3774b:0xe6e6e2,1,20)}else camada(b,x,y,ZE-1.35,.98,'cx'+v.t,0);y+=1.14}
  for(const dx of[-1.2,1.2]){if(v.t>3){b.rolo(x+dx*.98,.006,ZE-2.4,.55,1.12,v.t===5?'kraft':'branca',R()*6,14);b.tubo(x+dx*.98,1.1,ZE-2.4,.551,.026,0xd6cfc0,1,14)}else camada(b,x+dx*.98,0,ZE-2.4,.98,'cx'+v.t,0)}});
 for(const[x,z]of PIL){b.box(x,1.1,z,.55,2.2,.55,0xa89d88,{m:10});for(let j=0;j<4;j++)b.box(x,.15+j*.3,z,.58,.15,.58,j%2?0x1d1f20:Y);b.box(x,2.25,z,.6,.1,.6,0xb0382c)}
 // oficinas, uma de cada lado
 for(const[x,z]of OFC){const l=sign(x);b.box(x,.006,z,3,.012,3,0x59646c);for(const e of[-1,1]){b.box(x+e*1.5,.01,z,.12,.012,3.1,0xff6a13);b.box(x,.01,z+e*1.5,3.1,.012,.12,0xff6a13)}b.sign(x,.015,z,1.7,1.7,130,0,1);
  b.box(l*14.72,.5,z,.5,1,2.2,0xc4281e,{b:.02});b.box(l*14.72,1.03,z,.56,.06,2.3,0x8a6a45);b.box(l*14.95,1.75,z,.08,1.3,2.4,0xff6a13);b.sign(l*14.9,1.75,z,1.15,1.15,130,-l*PI/2)}
 // docas
 DOCA.forEach((x,i)=>{b.sign(x,.013,ZD-2.6,1.8,1.8,i<2?133+i:122,0,1,PI);const c=CTX[i];for(const e of[-1,1])b.box(x+e*1.35,.008,ZD-1.2,.16,.012,2,c,{m:9});b.box(x,.009,ZD-.1,2.8,.014,.2,c,{m:9});for(const e of[-1,1])b.box(x+e*1.5,.45,ZD-.12,.16,.9,.16,c)});
 for(const[a,c]of[[-14.8,-10.7],[-7.3,-1.7],[1.7,7.3],[10.7,14.8]]){for(const y of[.5,.95])b.box((a+c)/2,y,ZD-.2,c-a,.08,.08,Y);for(let i=0;i<=3;i++)b.box(a+(c-a)*i/3,.48,ZD-.2,.09,.96,.09,Y)}
 for(let i=0;i<12;i++)b.box(-55+i*10,GR+.01,ZD+15,4.5,.012,.18,W,{m:9});
 for(let i=0;i<16;i++){const x=-60+i*8+R()*3,z=ZD+27+R()*12,u=2+R()*1.6;b.cyl(x,GR+1.5,z,.22,3,1,0x6b4b35,{n:7});for(let k=0;k<3;k++)b.sph(x+(R()-.5)*u,GR+3+u*.5+R()*u*.6,z+(R()-.5)*u,u*.72,[0x4f7f3c,0x5d8f41,0x44713a][k],{n:9,k:6})}});
/* carreta aberta em cima, para ver a carga; comprimento em z e cabine em +z */
const carreta=[0,1,2].map(k=>new Mesh(b=>{const L=CL,W=2.5,f=-GR,c=CTX[k];b.box(0,f-.08,0,W,.16,L,0x2f3a44);for(let i=0;i<8;i++)b.box(-1.03+i*.294,f+.001,0,.27,.012,L-.1,i%2?0xb98a58:0xa97c4d);for(const x of[-.45,.45])b.box(x,f-.32,.6,.14,.34,L-1,0x23292e);
 b.box(0,f+1.05,L/2-.05,W,2.1,.1,0xe4e6e6);for(const e of[-1,1])b.box(e*W/2,f-.06,0,.06,.14,L,c);
 const roda=(x,z)=>{b.cyl(x*.98,.5,z,.5,.34,0,0x1c1f21,{n:18});b.cyl(x*1.16,.5,z,.27,.04,0,0xc9ced0,{n:12})};for(const x of[-1,1]){for(const z of[-1.7,-.6,3.4,5.1])roda(x,z);b.box(x*.9,f-.17,-L/2-.03,.4,.14,.05,0xff3020,{m:2})}
 const z0=L/2+.3;b.box(0,.85,z0+.6,1,.3,3.4,0x23292e);b.pri([[z0+.7,.75],[z0+3,.75],[z0+3.05,1.9],[z0+2.75,3.2],[z0+2.4,3.5],[z0+.7,3.5]],0,2.35,c);b.pri([[z0+3.07,1.95],[z0+2.8,3.1],[z0+2.76,3.1],[z0+3,1.95]],0,2.05,0x1f2c36,{m:4});for(const x of[-1,1]){b.pri([[z0+1.6,2],[z0+2.85,2],[z0+2.6,3],[z0+1.6,3]],x*1.18,.03,0x1f2c36,{m:4});b.box(x*.85,1.1,z0+3.06,.45,.25,.05,0xfff6dc,{m:2})}b.box(0,.6,z0+3,2.4,.35,.2,0x3a4248)}));
const sirM=new Mesh(b=>{b.cyl(0,.14,0,.16,.28,1,0xffffff,{n:14,m:2,r2:.12})});
const seta2=new Mesh(b=>b.poly([[0,0,.42],[.34,0,-.2],[0,0,-.04],[-.34,0,-.2]],[0,-1,0],hex(0xffffff),2));

/* ===== Desenho: uma sombra para o galpão todo e uma vista por jogador ===== */
const GX=T(X0,0,0),esM=(x,y,z,k)=>[k,0,0,0,0,k,0,0,0,0,k,0,x,y,z,1];
let L2=[];const poe=(m,M,tint,pin)=>L2.push([m,mul(GX,M),tint||0,pin]);
function maquina(p,now){const B=mul(T(p.x,sin(now*.075)*.0035+.0035,p.z),mul(RY(p.h),RZm(-p.dr*p.vol*.05))),pin=hex(COR[p.i][0]),pf=(m,M)=>poe(m,M,[9,0,0,0],pin);pf(flBody,B);pf(flTeto,B);
 giro=p.vol*420;op.tw=-p.vol*.1;op.ya=p.v<-.3?-1.5:-p.vol*.62;op.ln=0;op.pt=0;op.fd=.04;op.ac=abs(p.jy||0)*.6;op.br=0;op.gl=sign(p.v)*.3;op.hy=op.mh=0;operador(B,now,pf,false);
 for(const s of[-1,1]){pf(flWF,mul(B,mul(T(s*.46,.34,0),RX(p.rod/.34))));pf(flWR,mul(B,mul(T(s*.42,.27,-1.35),mul(RY(-p.s),RX(p.rod/.27)))))}
 const c=p.car,fh=p.fh;p.ab=damp(p.ab??1,c||p.enc?0:1,16,.016);pf(flMast,B);pf(flMast2,mul(B,T(0,max(0,fh-1),0)));const MF=mul(B,T(0,fh+(p.tc>0?sin(p.tc/N.troca*PI)*.35:0),0));
 if(p.eq){pf(flCl,MF);for(const[m,s]of[[flCE,1],[flCD,-1]])pf(m,mul(MF,mul(T(s*.36,.5,.55),RY(s*p.ab*.24))))}else pf(flFork,MF);
 if(c)poe(palM[c.t],mul(B,T(0,fh-.05,LZC)))}
const vagaC=(i,k,o)=>[DOCA[k]+(i%2?.6:-.6),ZD+.1+CL-.75-(i>>1)*1.22+o];
function monta(now){L2=[];poe(galpao,I4());for(const[x,z]of OFC){const l=sign(x);poe(flFork,mul(T(l*14.45,.1,z-1.6),RY(PI)));poe(flCl,mul(T(l*14.45,.1,z+1.6),RY(0)));for(const[m,s]of[[flCE,1],[flCD,-1]])poe(m,mul(mul(T(l*14.45,.1,z+1.6),RY(0)),T(s*.36,.5,.55)))}EST8.forEach((v,i)=>{for(let k=0;k<G.e[i].n;k++)poe(palM[v.t],T(v.x,k*PH,v.z))});
 G.c.forEach((c,k)=>{if(c.s==='off'){slA[k]=[];return}const z=ZD+.1+CL/2+c.o,L=slA[k];poe(carreta[k],T(DOCA[k],GR,z));
  if(c.s==='on'&&c.d<N.aviso||c.s==='sai'){const on=now%360<180;for(const e of[-1,1])poe(sirM,T(DOCA[k]+e*1.05,2.2,ZD+CL+c.o),(e>0)===on?[1,.12,.05,3]:[.25,.05,.03,3])}
  let n=0;c.q.forEach((q,i)=>{if(!q.ok){L[i]=null;return}L[i]=damp(L[i]??0,1,9,.016);const[x,zz]=vagaC(n++,k,c.o);poe(palM[q.t],T(lerp(DOCA[k],x,L[i]),.01,lerp(ZD+.65+c.o,zz,L[i])))})});
 for(const p of J)maquina(p,now);return L2.length}
/* marcas de cada vista: o que falta buscar, o que está pronto para carregar e setas em volta da máquina */
function marcas(p,yaw,now){const b=.1*sin(now/260),al=(x,y,z,m,c,k=1)=>{const d=hypot(x-p.x,z-p.z),e=k*clamp(d/14,.8,1.5);poe(m,mul(T(x,y+.95*e+b,z),mul(RY(yaw+PI),esM(0,0,0,e))),[...c,2.95])},M=t=>marM[t>3?1:0],alvos=[],
  corD=k=>{const c=G.c[k];return c.d<N.aviso&&now%400<200?[1,.12,.05]:CT[k]},urg=t=>DOCA.map((_,k)=>k).filter(k=>falta(t,k)).sort((a,b)=>G.c[a].d-G.c[b].d)[0];
 if(fase==='joga'){if(!p.car){
   for(const t of TIPOS){if(buscar(t)<=0)continue;const m=serve2(p,t),i=EST8.map((v,i)=>[i,hypot(v.x-p.x,v.z-p.z)]).filter(([i])=>EST8[i].t===t&&G.e[i].n).sort((a,b)=>a[1]-b[1])[0];if(!i)continue;const v=EST8[i[0]],y=G.e[i[0]].n*PH,c=m?corD(urg(t)):[.5,.55,.6];if(!(p.enc&&p.enc.k===i[0]))al(v.x,y,v.z,M(t),c,m?1.1:.7);if(m)alvos.push([v.x,v.z,c])}
   if(precisa(p)&&!(p.tc>0)){const o=[...OFC].sort((a,b)=>hypot(a[0]-p.x,a[1]-p.z)-hypot(b[0]-p.x,b[1]-p.z))[0],L=[1,.42,.08];al(o[0],.4,o[1],arrowM,L,1.2);alvos.push([o[0],o[1],L])}}
  else if(alguem(p.car.t))DOCA.forEach((x,k)=>{if(!falta(p.car.t,k))return;const c=corD(k),a=sobre(p);poe(palM[p.car.t],T(x,.02,ZD+.65),a&&a.d===k?[.1,.95,.4,2.6]:[...c,2.4+.12*sin(now/200)]);al(x,1.3,ZD+.6,M(p.car.t),c,1.35);alvos.push([x,ZD,c])});
  else{const i=EST8.map((v,i)=>[i,hypot(v.x-p.x,v.z-p.z)]).filter(([i])=>EST8[i].t===p.car.t&&G.e[i].n<2).sort((a,b)=>a[1]-b[1])[0];if(i){const v=EST8[i[0]];al(v.x,G.e[i[0]].n*PH+.4,v.z,arrowM,[1,1,1]);alvos.push([v.x,v.z,[1,1,1]])}}}
 for(const[x,z,c]of alvos){const d=hypot(x-p.x,z-p.z);if(d<3.4)continue;const a=Math.atan2(x-p.x,z-p.z);poe(seta2,mul(T(p.x-sin(p.h)*.35+sin(a)*1.9,.04,p.z-cos(p.h)*.35+cos(a)*1.9),RY(a)),[...c,2.95])}}
function olho2(p,asp,dt){const alto=asp<.8,D=alto?12.2:asp<1.3?12:11,Y=alto?12.6:asp<1.3?10.8:9.6,C=cams[p.i]||(cams[p.i]={h:p.h,x:p.x,z:p.z,k:1});C.h+=wrap(p.h-p.sl*.6-C.h)*(1-Math.exp(-3.4*dt));C.k=damp(C.k,1+min(1,abs(p.v)/8)*.12,2,dt);C.x=damp(C.x,p.x+sin(C.h)*2.6,12,dt);C.z=damp(C.z,p.z+cos(C.h)*2.6,12,dt);p.tr=damp(p.tr||0,0,8,dt);const s=p.tr*.7;
 return{e:[C.x-sin(C.h)*D*C.k+(Math.random()-.5)*s,Y*C.k+(Math.random()-.5)*s,C.z-cos(C.h)*D*C.k],t:[C.x,.5,C.z],fov:(alto?60:52)*PI/180,off:alto?.12:.04}}
function pinta3(now,dt){size();const nS=monta(now),base=L2,LV0=look(LD,[0,0,0]),cl=tp(LV0,[X0,0,-1]),R=20.5;
 const S=mul([1/R,0,0,0,0,1/R,0,0,0,0,-1/45,0,-cl[0]/R,-cl[1]/R,cl[2]/45,1],LV0);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,smF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(dep.p);gl.uniformMatrix4fv(dep.u.S,false,S);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
 for(const[m,M]of base){gl.uniformMatrix4fv(dep.u.M,false,M);gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const lado=W>=H,vs=modo==='coop'?lado?[[J[0],0,0,W>>1,H],[J[1],W>>1,0,W-(W>>1),H]]:[[J[0],0,H>>1,W,H-(H>>1)],[J[1],0,0,W,H>>1]]:[[J[eu],0,0,W,H]];
 for(const[p,vx,vy,vw,vh]of vs){gl.viewport(vx,vy,vw,vh);const asp=vw/vh,{e:e0,t:t0,fov,off}=olho2(p,asp,dt),e=[e0[0]+X0,e0[1],e0[2]],t=[t0[0]+X0,t0[1],t0[2]],V=look(e,t),k=1/tan(fov/2),n=.2,fr=160,P=[k/asp,0,0,0,0,k,0,0,0,-off,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0],VP=mul(P,V);
  etiq(p.i,VP,vx,vy,vw,vh);L2=base.slice(0,nS);marcas(p,Math.atan2(t[0]-e[0],t[2]-e[2]),now);
  gl.useProgram(main.p);const u=main.u;gl.uniformMatrix4fv(u.VP,false,VP);gl.uniformMatrix4fv(u.S,false,S);gl.uniform3fv(u.E,e);gl.uniform3fv(u.L,LD);gl.uniform1i(u.sm,0);gl.uniform1i(u.at,1);gl.uniform1i(u.ar,2);gl.uniform1f(u.esc,0);gl.uniform1f(u.noi,0);gl.uniform1f(u.eco,lvq);gl.uniform4f(u.luz,0,0,0,1);
  const h=[p.x+X0,1.1,p.z],hq=i=>VP[i]*h[0]+VP[4+i]*h[1]+VP[8+i]*h[2]+VP[12+i],hw=hq(3);gl.uniform4f(u.hole,vx+(hq(0)/hw*.5+.5)*vw,vy+(hq(1)/hw*.5+.5)*vh,k*vh/2*2.6/hw,hypot(e[0]-h[0],e[1]-1.1,e[2]-h[2])-1.7);
  gl.uniform3fv(u.pint,hex(COR[0][0]));L2.forEach(([m,M,ti,pin],i)=>{if(i===nS){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);gl.uniform4f(u.hole,0,0,0,0)}if(pin)gl.uniform3fv(u.pint,pin);gl.uniform4fv(u.tint,ti||[0,0,0,0]);gl.uniformMatrix4fv(u.M,false,M);gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,m.n)});
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.useProgram(skp.p);gl.uniform1f(skp.u.noi,0);gl.uniform3f(skp.u.X,V[0],V[4],V[8]);gl.uniform3f(skp.u.Y,V[1],V[5],V[9]);gl.uniform3f(skp.u.Z,V[2],V[6],V[10]);gl.uniform3fv(skp.u.L,LD);gl.uniform3f(skp.u.k,asp/k,1/k,off);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(emptyV);gl.drawArrays(gl.TRIANGLES,0,3)}}

/* ===== Telas e painel ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
body.du #top,body.du #bd,body.du #cv,body.du #pop,body.du #evb,body.du #glow{display:none!important}body.du:not(.duo) #ctl{display:none!important}
#du{position:fixed;inset:0;z-index:4;background:#0f171ed0;display:flex;overflow:auto;padding:calc(16px + var(--st)) calc(16px + var(--sr)) calc(16px + var(--sb)) calc(16px + var(--sl));touch-action:pan-y}#du *{touch-action:pan-y}#du button,#du input{touch-action:manipulation}
#du>div{margin:auto;width:100%;max-width:440px;background:var(--paper);border-radius:20px;padding:20px}#du>div.lg{max-width:760px}#du h2{font-size:36px;line-height:1.05;margin:0 0 6px}#du p{margin:0 0 14px}
#du .op{display:block;width:100%;text-align:left;padding:14px 16px;margin-bottom:10px;border-radius:15px;background:#eef2f5;font:400 15px/1.35 Saira,sans-serif}#du .op b{display:block;font-size:26px;line-height:1.1;margin-bottom:2px}#du .op:active{background:var(--blue);color:#fff}
#du .go{width:100%;min-height:56px;border-radius:14px;background:var(--or);color:#1b1206;font-size:25px;box-shadow:0 4px 0 #b84500}#du .go:active{transform:translateY(3px);box-shadow:0 1px 0 #b84500}#du .go.ok{background:var(--ok);color:#fff;box-shadow:0 4px 0 #0b6b3a}#du .go:disabled{background:#d5dce1;color:#59646c;box-shadow:none}
#du .qs{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}#du .q{border-radius:16px;background:#eef2f5;border-top:9px solid var(--c);padding:12px;text-align:center}#du .q b{display:block;font-size:24px;line-height:1.15}#du .q .c{aspect-ratio:1;max-width:240px;margin:8px auto;display:grid;place-items:center;background:#fff;border-radius:10px;font:700 25px/1.15 "Saira Condensed",sans-serif}#du .q .c svg{width:100%;height:100%;display:block}#du .q .c.on{background:var(--ok);color:#fff}
#du .sl{display:flex;gap:16px;align-items:center;margin-bottom:14px}#du .sl .c{width:150px;height:150px;flex:none;border-radius:10px;background:#eef2f5;display:grid;place-items:center;text-align:center;font-size:14px}#du .sl .c svg{width:100%;height:100%}#du .cd{font:700 60px/1 "Saira Condensed",sans-serif;letter-spacing:.06em;font-variant-numeric:tabular-nums}
#du .js{display:grid;gap:7px;margin-bottom:14px}#du .js div{display:flex;align-items:center;gap:10px;min-height:48px;padding:5px 14px;border-radius:12px;background:#eef2f5;border-left:9px solid var(--c)}#du .js b{flex:1;font-size:21px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#du .js .s{color:#0f7a43;font-weight:600}
#du .en{display:flex;gap:8px;margin-bottom:12px}#du input{flex:1;height:56px;border:2px solid #b9c3ca;border-radius:13px;text-align:center;font:700 31px "Saira Condensed",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ink);background:#fff;-webkit-user-select:text;user-select:text}#du input:focus{outline:none;border-color:var(--blue)}#du .en button{padding:0 20px;border-radius:13px;background:var(--blue);color:#fff;font-size:22px}
#du .er{color:#b3231b;font-weight:600}#du table{width:100%;border-collapse:collapse;margin:0 0 14px;font-size:16px}#du td,#du th{padding:7px 8px;text-align:center;border-bottom:1px solid #d9e0e5}#du td:first-child{text-align:left}#du th{font:700 19px "Saira Condensed",sans-serif;border-bottom:5px solid var(--c)}#du .st svg{width:56px;height:56px}#du .pt{margin:2px 0 8px}
@media(max-width:560px){#du .qs{gap:8px}#du .q{padding:8px}#du .q b{font-size:20px}#du .sl .c{width:124px;height:124px}#du .cd{font-size:50px}}@media(max-height:480px){#du>div{padding:14px 18px;max-width:640px}#du h2{font-size:28px}#du p{margin-bottom:8px}#du .q .c{max-width:150px}#du .sl .c{width:112px;height:112px}}
#duH{position:fixed;inset:0;pointer-events:none;z-index:1}#duT{position:absolute;left:calc(10px + var(--sl));right:calc(10px + var(--sr));top:calc(8px + var(--st));display:flex;gap:7px;justify-content:center;align-items:flex-start}
#duR{display:flex;align-items:center;gap:9px;height:54px;padding:0 11px;border-radius:14px;background:var(--ink);color:#fff;font:700 27px/1 "Saira Condensed",sans-serif;font-variant-numeric:tabular-nums;order:2;flex:none}#duR span{display:grid;font-size:20px;text-align:right;gap:1px}#duR em{font-style:normal;font-size:14px;color:#ffd23d}#duR.f b{color:#ff8d7d}
.duC{flex:1 1 0;max-width:210px;min-width:0;height:54px;border-radius:14px;background:#ffffffeb;border-left:6px solid var(--c);display:flex;align-items:center;gap:4px;padding:0 6px 5px 5px;position:relative;overflow:hidden;font:600 12px/1.1 Saira,sans-serif}#duR{order:0!important}.duC{order:2}#duB{order:3}.duC i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--ok);transform-origin:left}.duC i.m{background:#e06a00}.duC i.r{background:#c8261c}.duC.r{animation:pul2 .5s infinite alternate}
.duC s{flex:0 1 40px;height:40px;min-width:0;border-radius:8px;background:#cfd9e0 center/cover no-repeat;position:relative;text-decoration:none}.duC s b,.duG s b{position:absolute;right:-1px;bottom:-1px;min-width:17px;height:17px;border-radius:6px;background:var(--ink);color:#fff;font:700 14px/17px "Saira Condensed",sans-serif;text-align:center}
.duG{position:absolute;left:0;top:0;border-radius:12px;background:#ffffffeb;border:3px solid var(--c);padding:4px 5px 9px;display:flex;gap:4px;align-items:center;overflow:hidden;will-change:transform;font:700 22px/1 "Saira Condensed",sans-serif;white-space:nowrap}.duG s{width:32px;height:32px;border-radius:7px;background:#cfd9e0 center/cover no-repeat;position:relative;text-decoration:none}.duG i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--ok);transform-origin:left}.duG i.m{background:#e06a00}.duG i.r{background:#ffd23d}
.duG.r{background:#c8261c;border-color:#fff;color:#fff;box-shadow:0 0 0 3px #c8261c}.duG.r em{font-style:normal;font-size:27px;padding:0 3px;animation:pul2 .4s infinite alternate}.duG.l{padding:7px 10px 11px}.duC s.k:after{content:"";position:absolute;inset:0;border-radius:8px;background:#138a4ed9 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.500l4 4 8-9'/%3E%3C/svg%3E") center/70% no-repeat}
#duB{order:4;flex:none;width:44px;height:44px;margin-top:5px;border-radius:12px;background:#ffffffeb;display:grid;place-items:center;padding:0;pointer-events:auto}#duB svg{width:24px;fill:none;stroke:var(--ink);stroke-width:2.6;stroke-linecap:round}
.duA{position:absolute;left:0;right:0;top:25%;display:grid;justify-items:center;gap:3px}.duA div{font:700 33px/1.05 "Saira Condensed",sans-serif;color:#fff;-webkit-text-stroke:5px #1b2530;paint-order:stroke fill;text-align:center;padding:0 10px;animation:sobe 1.9s both}.duA .ok{color:#7dff9b}.duA .no{color:#ff8d7d}.duA .f{color:#ffd23d}
.duD{position:absolute;left:0;right:0;top:calc(72px + var(--st));display:grid;justify-items:center;font-weight:600;font-size:15px}.duD span{background:var(--ink);color:#fff;border-radius:11px;padding:5px 13px;border-bottom:4px solid var(--c);text-align:center;margin:0 10px}.duD span:empty{display:none}
#duH.co.la .v0{right:50%}#duH.co.la .v1{left:50%}#duH.co:not(.la) .v1.duD{top:calc(50% + 10px)}#duH.co:not(.la) .v1.duA{top:68%}#duH.co:not(.la) .v0.duA{top:20%}#duL{position:absolute;background:var(--ink);display:none}#duH.co #duL{display:block;left:0;right:0;top:50%;height:6px;margin-top:-3px}#duH.co.la #duL{left:50%;right:auto;top:0;bottom:0;height:auto;width:6px;margin:0 0 0 -3px}
#duN{position:absolute;inset:0;display:grid;place-items:center;font:700 150px/1 "Saira Condensed",sans-serif;color:#fff;-webkit-text-stroke:12px #1b2530;paint-order:stroke fill}#duF{position:absolute;right:calc(10px + var(--sr));top:calc(112px + var(--st));display:grid;gap:6px;justify-items:end}#duF button{pointer-events:auto;min-height:44px;padding:0 14px;border-radius:12px;background:#ffd23d;font-size:17px}#duH.co #duF{display:none}
@media(max-width:480px){#duT{flex-wrap:wrap}#duR{order:0;flex:1 0 calc(100% - 60px);justify-content:space-between;height:46px}#duR span{display:flex;align-items:baseline;gap:9px;font-size:27px}#duR em{font-size:17px}#duB{order:1;margin:1px 0 0}.duC{order:2!important;flex:1 1 28%;max-width:none;border-left-width:5px;height:50px}.duD{top:calc(118px + var(--st))}#duF{top:calc(158px + var(--st))}}@media(max-height:480px){#duT{top:calc(5px + var(--st))}.duD{top:calc(64px + var(--st));font-size:13.5px}#duF{top:calc(66px + var(--st))}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="duH" hidden><div id="duE"></div><div id="duL"></div><div id="duT"><div class="duC" id="duC0" style="--c:${CTH[0]}"></div><div id="duR"><b id="duS"></b><span><b id="duP"></b><em id="duX"></em></span></div><div class="duC" id="duC1" style="--c:${CTH[1]}"></div><div class="duC" id="duC2" style="--c:${CTH[2]}"></div><button id="duB" aria-label="Pausar"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button></div>
<div class="duD v0" style="--c:${COR[0][2]}"><span id="duD0"></span></div><div class="duD v1" style="--c:${COR[1][2]}"><span id="duD1"></span></div><div class="duA" id="duM" aria-live="polite"></div><div class="duA v0" id="duM0"></div><div class="duA v1" id="duM1"></div><div id="duN" hidden></div><div id="duF"><button id="duFb">Falar</button><div id="duFo" style="display:grid;gap:6px" hidden></div></div></div><div id="du" role="dialog" aria-label="Modo dupla" hidden><div></div></div>`);
FRASES.forEach((f,i)=>{const b=document.createElement('button');b.textContent=f;b.onclick=()=>{fala(i);$('duFo').hidden=true};$('duFo').append(b)});$('duFb').onclick=()=>$('duFo').hidden=!$('duFo').hidden;$('duB').onclick=()=>pausa('menu');
addEventListener('keydown',e=>{if(!DU.on||e.repeat||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(/^arrow| /.test(k))e.preventDefault();if(k==='escape'||k==='p')pausa(pausado?'':'menu');if(fase==='joga'){if(k==='h'||k===' ')buz(eu);if(k==='enter'&&modo==='coop')buz(1);if(modo!=='coop'&&'123'.includes(k))fala(k-1)}});
$('zona').addEventListener('pointerup',()=>{if(DU.on&&modo!=='coop'&&volT&&performance.now()-volT<220&&!inp.x)rodaBuz()},true);let ubz=0;const rodaBuz=()=>{const n=performance.now();if(n-ubz>250){ubz=n;buz(eu)}};
const muda=(e,k,f)=>{if(e.k_!==k){e.k_=k;f(e)}};
/* o que falta em cada caminhão, junto por tipo */
const lista=c=>{const n={};for(const q of c.q)if(!q.ok)n[q.t]=(n[q.t]||0)+1;return Object.entries(n).map(([t,n])=>`<s style="background-image:url(${FOTO[t]})" role="img" aria-label="${n} ${PROD[t]}">${n>1?`<b>${n}</b>`:''}</s>`).join('')};
/* etiqueta em cima de cada caminhão: o que falta e quanto tempo tem. Perto de sair, fica vermelha, conta os segundos e gruda na borda se o caminhão estiver fora da tela */
const ET=[0,1].map(()=>DOCA.map((_,k)=>{const e=document.createElement('div');e.className='duG';e.hidden=true;e.style.setProperty('--c',CTH[k]);$('duE').append(e);return e}));
function etiq(j,VP,vx,vy,vw,vh){const q=innerWidth/W,X0v=vx*q,Y0v=(H-vy-vh)*q,Wv=vw*q,Hv=vh*q,alto=Y0v<5?(innerWidth<=480?124:72):12;
 DOCA.forEach((x,k)=>{const e=ET[j][k],c=G.c[k],on=fase==='joga'&&!pausado,r=c.s==='on'&&c.d<N.aviso,sai=c.s==='sai',ok=sai&&c.q.every(q=>q.ok);if(!on||c.s!=='on'&&!sai){e.hidden=true;return}
  const p=[x+X0,2.7,ZD+1.6+min(c.o,5)],v=i=>VP[i]*p[0]+VP[4+i]*p[1]+VP[8+i]*p[2]+VP[12+i],w=v(3),k1=max(.01,abs(w));let sx=(v(0)/k1*.5+.5)*Wv,sy=(.5-v(1)/k1*.5)*Hv;if(w<0){sx=Wv-sx;sy=Hv}
  const fora=w<0||sx<10||sx>Wv-10||sy<0||sy>Hv-10;if(fora&&!r){e.hidden=true;return}e.hidden=false;
  muda(e,c.s+(r?Math.ceil(c.d):'')+JSON.stringify(c.q),()=>e.innerHTML=sai?ok?'Completo!':'Foi embora!':(r?`<em>${Math.ceil(c.d)}</em>`:'')+(r&&fora?'':'')+lista(c)+'<i></i>');
  const i=e.querySelector('i');if(i){const f=clamp(c.d/c.D,0,1);i.style.transform=`scaleX(${f.toFixed(3)})`;i.className=r?'r':f<.5?'m':''}e.className='duG'+(r||sai&&!ok?' r':'')+(sai?' l':'');
  const ew=e.offsetWidth||90,eh=44;e.style.transform=`translate(${(X0v+clamp(sx-ew/2,6,Wv-ew-6)).toFixed(1)}px,${(Y0v+clamp(sy-eh,alto,Hv*(modo==='coop'?.9:.6)-eh)).toFixed(1)}px)`})}
function dica(p){if(fase!=='joga')return'';if(p.tc>0)return'Trocando';const g=pedeG(p);
 if(precisa(p))return p.eq?'Agora só tem pallet: troque para garfo na oficina':'Agora só tem bobina: troque para clamp na oficina';
 if(!p.car){if(p.enc)return p.fz.e<4?p.eq?'Abraçou! Suba para prender':'Encaixou! Suba o garfo':'';if(g&&p.alvo&&p.alvo.d<2.8)return(g>0?'Suba':'Baixe')+' o garfo até o nível '+(p.alvo.y>1?2:1);return p.fz.e<2?p.eq?'Você está de clamp: abrace uma bobina marcada':'Você está de garfo: encaixe num pallet marcado':''}
 if(!alguem(p.car.t))return'Ninguém quer isso agora: espere ou devolva ao estoque';if(sobre(p))return p.fz.c<4?'Baixe para soltar':'';return p.fz.c<2?'Leve a um caminhão que pediu e encoste':''}
function painel2(){const la=innerWidth>=innerHeight;$('duH').classList.toggle('la',la);set('duS',fmt(Math.ceil(G.t)));set('duP',mil(G.p));set('duX','combo x'+G.cb);$('duR').className=G.t<=20&&fase==='joga'?'f':'';
 G.c.forEach((c,k)=>{const b=$('duC'+k),on=c.s==='on',r=on?clamp(c.d/c.D,0,1):1,u=on&&c.d<N.aviso;muda(b,JSON.stringify([c.s,c.q]),()=>{b.innerHTML=c.s==='off'||c.s==='vem'?`<span>${G.t>N.tempo-N.abre[k]?'Vaga '+(k+1)+' abre já já':'Chegando'}</span>`:c.s==='sai'?`<span>${c.q.every(q=>q.ok)?'Completo!':'Foi embora'}</span>`:lista(c)+'<i></i>'});
  const i=b.querySelector('i');if(i){i.style.transform=`scaleX(${r.toFixed(3)})`;const kc=u?'r':r<.5?'m':'';if(i.className!==kc)i.className=kc}const kc='duC'+(u?' r':'');if(b.className!==kc)b.className=kc});
 for(const i of[0,1]){const v=modo==='coop'?dica(J[i]):i===eu?dica(J[i]):'';set('duD'+i,v)}
 if(modo!=='coop'){const p=J[eu],g=fase==='joga'?pedeG(p):0;set('gn',p.fh>.75?'2':'1');$('gu').className=(g>0?'on ':'')+(p.l>0?'p':'');$('gd').className=(g<0?'on ':'')+(p.l<0?'p':'')}
 const n=$('duN');n.hidden=fase!=='conta'||!!pausado;if(!n.hidden&&n.textContent!==String(cont))n.textContent=cont;$('vg').setAttribute('transform',`rotate(${(volA*140).toFixed(0)})`)}

function vai(t){tela=t;pinta()}
const jog=(i,s)=>`<div style="--c:${COR[i][2]}"><b>${esc(nomes[i])}</b><span class="${s==='Pronto'?'s':''}">${s}</span></div>`;
function pinta(){const D=$('du'),B=D.firstElementChild;D.hidden=!tela;if(!tela){D.u='';return}let h='';
 if(tela==='inicio')h=`<h2>Jogar em dupla</h2><p>Vocês dois no mesmo galpão: buscar no estoque e encher os caminhões antes que eles saiam. Garfo pega pallet, clamp abraça bobina, e a oficina troca na hora.</p><button class="op" data-a="coop"><b>Dupla co-op</b>Os dois no mesmo lugar. Uma tela dividida no PC ou na TV e cada celular vira um controle.</button><button class="op" data-a="online"><b>Dupla online</b>Cada um na sua tela, perto ou longe. Entre por QR code, código ou link.</button><button class="bs" data-a="sai">Voltar</button>`;
 else if(tela==='coop'){const t=CEL.every(c=>c.on);h=`<h2>Dupla co-op</h2><p>No app do jogo, toque em <b>Usar como controle</b> e leia o seu QR code. Também funciona pela câmera do celular. ${toque()&&min(innerWidth,innerHeight)<600?'<span class="er">Melhor abrir esta tela no PC ou na TV.</span>':'Deixem os celulares no mesmo Wi-Fi do PC.'}</p><div class="qs">${CEL.map((c,i)=>`<div class="q" style="--c:${COR[i][2]}"><b>Jogador ${i+1}</b><div class="c ${c.on?'on':''}">${c.on?'Conectado':c.er?'Sem conexão':c.cod?qr((/^(localhost|127\.0\.0\.1|wilrehder\.github\.io)$/.test(location.hostname)?new URL('controle.html',location.href).href.split('#')[0]:SITE+'controle.html')+'#'+c.cod):'Preparando'}</div>${c.on?'Máquina '+COR[i][1]:i?'Teclado: setas, O sobe e L desce':'Teclado: WASD, R sobe e F desce'}${!c.on&&c.cod?`<br>Código: <strong>${c.cod}</strong>`:''}</div>`).join('')}</div>${CEL.some(c=>c.er)?`<p class="er">${NET()} No teclado já dá para jogar.</p>`:''}<button class="go ${t?'ok':''}" data-a="comeca">${t?'Começar':CEL.some(c=>c.on)?'Começar, um no teclado':'Começar no teclado'}</button><button class="bs" data-a="sai">Voltar</button>`}
 else if(tela==='online')h=`<h2>Dupla online</h2><p>Um cria a sala e chama o outro.</p><button class="go" data-a="cria" style="margin-bottom:20px">Criar sala</button><p style="margin-bottom:6px;font-weight:600">Recebeu um código?</p><div class="en"><input id="duI" maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Código da sala" placeholder="K7P4"><button data-a="entra">Entrar</button></div>${sErr?`<p class="er" role="alert">${sErr}</p>`:''}<button class="bs" data-a="sai">Voltar</button>`;
 else if(tela==='sala'){const li=!!sC?.open;h=`<h2>${li?'Sala '+sala:modo==='anf'?'Chame sua dupla':'Entrando na sala '+sala}</h2>`;
  if(sErr)h+=`<p class="er" role="alert">${sErr}</p><button class="go" data-a="online">Tentar de novo</button>`;
  else if(!li&&modo==='anf')h+=sala?`<div class="sl"><div class="c">${qr(linkSala())}</div><div>Código<div class="cd">${sala}</div>De perto, leia o QR code. De longe, mande o convite.</div></div><button class="go" data-a="convida">Mandar convite</button><p id="duK" style="margin:10px 0 0;text-align:center" role="status">Esperando alguém entrar</p>`:'<p>Preparando a sala.</p>';
  else if(!li)h+=`<p>${tentou?'Ainda tentando ligar os dois aparelhos.':'Procurando a sala.'}</p>`;
  else h+=`<div class="js">${jog(0,prontos[0]?'Pronto':'Esperando')}${jog(1,prontos[1]?'Pronto':'Esperando')}</div><button class="go ${prontos[eu]?'ok':''}" data-a="pronto">${prontos[eu]?'Pronto! Esperando o outro':'Estou pronto'}</button>`;h+='<button class="bs" data-a="sai">Sair</button>'}
 else if(tela==='pausa'){const r=pausado==='rede',c=pausado.startsWith('cel')?+pausado[3]:-1,s=r?max(0,20-(performance.now()-queda)/1000|0):0;
  h=`<h2>${r?'A conexão caiu':c>=0?'Celular do Jogador '+(c+1)+' caiu':'Pausa'}</h2><p>${r?s?`Esperando ${esc(nomes[1-eu])} voltar: ${s} s. A partida continua de onde parou.`:`${esc(nomes[1-eu])} ainda não voltou. ${modo==='anf'?'Sala '+sala+'.':''}`:c>=0?'Volte para a página do controle nesse celular. O jogo está esperando.':'O tempo está parado para os dois.'}</p>${r?'':`<button class="go" data-a="volta">${c>=0?'Continuar no teclado':'Continuar'}</button>`}<button class="bs" data-a="sai">Sair da partida</button>`}
 else if(tela==='fim'){const n=N.estrelas.filter(v=>G.p>=v).length,k=modo==='conv'?'conv':'',rec=(save.du|0)<G.p;if(D.fimR!==rodada){D.fimR=rodada;D.rec=rec;if(rec){save.du=G.p;grava()}}
  const l=(t,c)=>`<tr><td>${t}</td>${J.map(p=>`<td>${p.est[c]}</td>`).join('')}</tr>`;h=`<h2>${['Foi quase','Boa, dupla!','Dupla afiada!','Dupla perfeita!'][n]}</h2>${stars(n)}<div class="pt">${mil(G.p)}<small>pontos</small></div><p>${D.rec?'Novo recorde de vocês! ':''}${G.ch} ${G.ch===1?'caminhão cheio':'caminhões cheios'}, ${G.pe} ${G.pe===1?'perdido':'perdidos'}.${n<3?` Próxima estrela com ${mil(N.estrelas[n])}.`:''}</p><table><tr><td></td>${J.map((p,i)=>`<th style="--c:${COR[i][2]}">${esc(nomes[i])}</th>`).join('')}</tr>${l('Carregou','c')}${l('Trocou equipamento','t')}${l('Buzinou','h')}${l('Trombadas','b')}</table>${modo==='coop'?'<button class="go" data-a="comeca">Jogar de novo</button>':`<button class="go ${prontos[eu]?'ok':''}" data-a="pronto">${prontos[eu]?'Pronto! Esperando o outro':prontos[1-eu]?'Jogar de novo, seu colega quer':'Jogar de novo'}</button>`}<button class="bs" data-a="sai">Sair</button>`}
 if(D.u===h)return;const v=$('duI')?.value;D.u=h;B.className=tela==='coop'?'lg':'';B.innerHTML=h;if(v&&$('duI'))$('duI').value=v}
function mostraFim(){prontos=[false,false];vai('fim');estado(1)}
$('du').addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;audio();
 if(a==='sai')sai();else if(a==='coop'){modo='coop';eu=0;nomes=['Jogador 1','Jogador 2'];vai('coop');CEL.forEach(abreCel)}else if(a==='online'){const p=sP;sP=sC=null;try{p?.destroy()}catch(x){}if(modo)sErr='';modo='';if(DU.on)sai();vai('online')}
 else if(a==='cria')criaSala();else if(a==='entra')entraSala($('duI').value);else if(a==='comeca')comeca();else if(a==='volta')pausa('');
 else if(a==='pronto'){prontos[eu]=!prontos[eu];if(manda()){estado(1);juntos()}else rede({e:'pronto',v:prontos[eu]});if(tela)pinta()}
 else if(a==='convida'){const t='Bora jogar empilhadeira em dupla? Entra na minha sala, código '+sala+':',u=linkSala();const cp=()=>navigator.clipboard?.writeText(t+' '+u).then(()=>{$('duK').textContent='Convite copiado. Cole no WhatsApp.'},()=>{$('duK').textContent='Mande este código: '+sala});navigator.share?navigator.share({text:t,url:u}).catch(x=>{if(x.name!=='AbortError')cp()}):cp()}});
$('du').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='duI')entraSala(e.target.value)});
const abre=()=>{audio();sErr='';zera();vai('inicio')};
DU={on:false,quadro,abre,get v(){return{modo,fase,J,G,tela,pausado,sala,CEL,nomes,prontos,rodada,EST8,DOCA,OFC,serve2,quer:precisa,pedeG,sobre,ZD,ZE,alguem,buscar,falta,remoto,sErr}},entraSala,criaSala,N,comeca};
$('bD').onclick=abre;$('bD').hidden=mode!=='new'||st==='order';
/* link do convite: já abre na sala. O toque em "Estou pronto" libera o som */
const conv=()=>{const m=location.hash.match(/^#sala=([A-Za-z0-9]{4})$/);if(m&&!modo)entraSala(m[1])};conv();addEventListener('hashchange',conv);
})();
