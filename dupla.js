/* ===== MODO DUPLA =====
   Dois jogadores no galpão da Ranqueada: um PC com tela dividida e dois celulares de controle (co-op), cada um na sua tela (online) ou o computador na outra máquina (pc).
   A máquina de cada jogador roda no próprio motor do index.html (step, draw, scene): a cada passo, bota() coloca no lugar as variáveis
   daquele jogador e tira() guarda de volta. Só as regras são daqui: duas carretas ao mesmo tempo, com prazo, pontos da dupla e relógio.
   No online, quem cria a sala decide carretas, pontos e tempo; cada aparelho roda a própria máquina, então ela responde na hora. */
(()=>{
const VER=8;
/* ===== Números para ajustar =====
   tempo: segundos da partida; prazo de cada carreta: base + porCarga por carga (encurta até o fim, conforme aperta); segunda: segundos de jogo até a 2ª carreta aparecer junto (antes disso é uma por vez); folga: segundos entre uma e outra;
   calma: segundos do começo em que quase não há pressão, para aprender; pulv: quando chega a carga pulverizada; montou: pontos por entregar ela;
   aviso: segundos finais em que a carreta avisa que vai sair; carga: pontos por carga; cheia: por carga quando fecha; gorjeta: pelo tempo que sobrou;
   direto: a mais por carga que vai da esteira direto para a carreta; especial: quando entram as pequenas, gigantes e frágeis;
   esteira: segundos de jogo até a produção ligar; cap: quantas cargas cabem; ritmo: segundos entre uma carga e outra, no começo e no fim;
   guarda: pontos por carga guardada; encheu: pontos perdidos quando a esteira enche;
   perde: carreta que vai embora incompleta; combo: multiplicador máximo; fundo: até que fileira da rua as cargas aparecem, no começo e no fim */
const N={tempo:360,segunda:300,calma:110,base:55,porCarga:22,aperta:.4,folga:.8,aviso:15,carga:100,direto:60,especial:95,cheia:80,gorjeta:200,perde:150,combo:5,fundo:[4,8],esteira:115,cap:5,ritmo:[21,9],guarda:70,pulv:205,montou:400,encheu:200,estrelas:[2000,5000,9000]};
const COR=[[0xff8412,'laranja','#ff8412'],[0x2f7de0,'azul','#2f7de0']],CTH=['#0873b5','#c41a79'];
const FRASES=['Pega bobina!','Pega pallet!','Ajuda nessa carreta!'];
const ale=n=>Math.random()*n|0,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).slice(0,16);

/* ===== Estado ===== */
let modo='',eu=0,fase2='',J=[],G=null,tela='',acum=0,rodada=0,evN=0,evV=0,evs=[],pausado='',cont=0,contU=0,anteT=0,prontos=[false,false],nomes=['Jogador 1','Jogador 2'],tEnv=0;
let vez=-1,orf=[],P0=[],mundoR=-1,eqAnt=0,camAnt=0;   // vez: de quem são as variáveis do motor agora
const manda=()=>modo!=='conv',local=i=>modo==='coop'||modo==='pc'||i===eu,eMeu=i=>modo==='coop'||i===eu;
/* tudo o que o motor guarda sobre uma máquina */
function tira(){const c=J[vez];if(!c)return;Object.assign(c,{F,car,cur,aim,near,stN,latch,dr,drT,drP,drQ,drU,drC,drH,drX,drZ,volt,fina,finaT,tIt,jT,acelr,canta,tb,peT,bomba,bombaT,posD,mira,kBr,eq,troca,trocaP,ofiT,abre,lDir,lT,lF0,lTo,lFloor,inst,reU,reD,reP,reA,reK,reC,reT,hitT,shake,msg,msgT,orb,orbV,wob,wobV,sway,skL,quedas,fum,dmg,time,dk,gps,gpsU,sug,vgE,empA,travaL,camP,camT,camH,camZ,camY,giro,giroV,Sg,entr});Object.assign(c.op,op);vez=-1}
function bota(i){if(vez===i)return;tira();const c=J[i];({F,car,cur,aim,near,stN,latch,dr,drT,drP,drQ,drU,drC,drH,drX,drZ,volt,fina,finaT,tIt,jT,acelr,canta,tb,peT,bomba,bombaT,posD,mira,kBr,eq,troca,trocaP,ofiT,abre,lDir,lT,lF0,lTo,lFloor,inst,reU,reD,reP,reA,reK,reC,reT,hitT,shake,msg,msgT,orb,orbV,wob,wobV,sway,skL,quedas,fum,dmg,time,dk,gps,gpsU,sug,vgE,empA,travaL,camP,camT,camH,camZ,camY,giro,giroV,Sg,entr}=c);Object.assign(op,c.op);volA=c.volA;vez=i;
 // cada um só enxerga como pedido o que o outro não está carregando; e o outro é um obstáculo
 const o=J[1-i];if(car&&car.k!==dk){dk=car.k;vgE=null}order=ativas2().filter(p=>p!==o.car);nivR=0;dyn=[...G.dyn,corpo(o),...J.filter(c=>c.pe).map(c=>solid(c.pe.x,.9,c.pe.z,.6,1.8,.6,{free:1})),...(G.pv.f&&G.pv.f<4?[solid(MO.x,.4,MO.z,1.15,.8,1.15,{free:1})]:[])];
 // com duas carretas, a rota pedida leva à carga da que sai primeiro
 if(!car&&TR.length){const k=prim();if(k>=0&&!(sug&&sug.k===k&&order.includes(sug)&&serve(sug)))sug=order.filter(p=>!p.on&&p.k===k&&serve(p)).sort((a,b)=>hypot(a.x-F.x,a.z-F.z)-hypot(b.x-F.x,b.z-F.z))[0]||sug}
 // o que o computador já foi buscar não é a sugestão para você, se houver outra
 if(modo==='pc'&&!i&&!car&&B?.t&&sug===B.t)sug=order.filter(p=>!p.on&&p!==B.t&&serve(p)).sort((a,b)=>hypot(a.x-F.x,a.z-F.z)-hypot(b.x-F.x,b.z-F.z))[0]||sug}
const como=(i,f)=>{const v=vez;bota(i);const s0=st;st='play';try{return f()}finally{st=s0==='play'?'dupla':s0;tira();if(v>=0)bota(v)}};
const corpo=c=>{const[x,z]=wld(c.F,0,-.72);return solid(x,1.05,z,1.08,2.1,2.36,{free:1,h:c.F.h,col:1})};
const ativas2=()=>TR.flatMap(t=>t.s==='out'?[]:t.o).concat(orf,(G?.be||[]).filter(p=>p.c===5),(G?.pv?.src||[]).filter(p=>p&&p.c===5));
const refaz=()=>{const v=vez;tira();docks();G.dyn=[...dyn,...SOL];if(v>=0)bota(v)};

/* galpão novo: o mesmo da Ranqueada, sem as missões e os níveis */
function galpao(){load(0);rk=1;fc=-1;turno=1;nf=9;ph=9;at=serie=0;nivR=0;NV={};rm=1;pts=limpo=0;vidas=3;acabou=0;ivT=1e9;cor=rival=null;estoque(0);for(const p of order)p.c=0;for(const p of pals)p.t0=p.t;order=[];cur=null;
 fase={nc:0,q:[],um:0,n:'Dupla',pz:1,it:1e9,ev:[]};bo.v=RQ.vel;TR=[semVaga(),semVaga()];repo=[];orf=[];skN=0;msgT=0;entr=0;gps=gpsU=0;sug=null;drQ=drC=0;drU=null;time=0;vgE=null;cam=0;st='dupla';P0=pals}
function zera(){vez=-1;B=novoB();galpao();G={t:N.tempo,p:0,cb:1,ch:0,pe:0,w:[0,1],dyn:[]};evs=[];pausado='';
 J=[0,1].map(i=>({i,op:{...op,gear:0},volA:0,est:{c:0,g:0,t:0,b:0,h:0},g:{t:'',k:'',g:0},ds:0,drop:null,jy:0,ant:null}));
 for(const i of[0,1]){vez=i;F={x:i?-1.2:-5.6,z:20.6,h:PI,v:0,s:0,fh:.055,roll:0,pit:0,sl:0,d:0};eq=0;abre=1;camP=null;skL={};quedas=[];fum=[];near=[];stN=[];giro=giroV=0;Sg=null;gps=0;tira()}
 poeBe();poePv();docks();G.dyn=[...dyn,...SOL]}
const ev2=(k,j,o)=>{const e={i:++evN,k,j,...o};evs.push(e);if(evs.length>14)evs.shift();toca(e)};

/* ===== Esteira da produção: encostada no lado esquerdo do pátio. Liga no meio da partida. A carga sai da parede, anda até a ponta e espera =====
   As cargas dela são dez a mais no fim da lista, iguais nos dois aparelhos: c 0 guardada fora do mapa, 5 para buscar, 6 já no quadro */
const EX=-26.9,EZ=15.9,EP=1.6,QV=SEP.map((s,i)=>({x:s.x+.35+i*.25,z:24.5,y:0,th:0,of:1,f:1,ap:[s.x+.35+i*.25,20.2],a:'Quadro'}));
const SOL=[solid(EX-.86,.3,19.2,.2,.6,8.6,{free:1}),solid(EX,.2,23.36,1.7,.4,.16,{free:1}),solid(EX,1.5,14.6,2.6,3,1.3,{free:1})];
const zE=i=>EZ+(N.cap-1-i)*EP+.35;
function poeBe(){G.be=[];for(let i=0;i<10;i++){const p={x:999,y:0,z:0,h:0,th:-PI/2,t:i%2?4:0,t0:i%2?4:0,bob:i%2,c:0,k:0,on:0,rua:-9,pos:1,niv:1,of:1,ap:[0,0],a:'Esteira',be:1,sp:[]};p.fx={a:p.a,bob:p.bob,th:p.th,rua:-9,pos:1,niv:1};G.be.push(p);pals.push(p)}P0=pals;G.fl=[];G.pe2=3;G.on2=0;G.trv=0;G.q=['']}
const some=p=>Object.assign(p,p.fx,{x:999,y:0,z:0,h:0,c:0,on:0,sp:[],alvo:null,qd:0});
/* da esteira direto para a carreta, se ela pede esse produto: uma vaga de cada lado */
const direto=p=>{if(p.pv2||!p.be)return[];const o=[];TR.forEach((t,k)=>{if(t.s!=='on'||falta(t,p.t,p)<1)return;const f=slotsDe(k);for(const s of[-1,1]){const v=f.filter(q=>q[2]===s).sort((a,b)=>abs(a[1]-p.z)-abs(b[1]-p.z))[0];if(v)o.push({x:v[0],z:v[1],y:0,th:-s*PI/2,of:1,f:1,tr:k,ap:[TX[k]+s*4.8,v[1]],a:'Vaga '+(k+1)})}});return o};
const slotsDe=k=>{const o=[];for(const s of[-1,1])for(let j=0;j<4;j++)o.push([TX[k]+s*.66,ZC-3.45+j*2.3,s]);return o.filter(s=>!TR[k].o.some(p=>p.on&&hypot(p.x-s[0],p.z-s[1])<1.15))};
const quadros=fora=>QV.filter(v=>!G.be.some(p=>p!==fora&&(p.c===6||p.c===5&&!segura(p))&&hypot(p.x-v.x,p.z-v.z)<1));
/* igual nos dois aparelhos: onde dá para guardar e por que lado se pega */
function passoBe(){const q=quadros();for(const p of G.be){if(p.c!==5)continue;p.sp=segura(p)?[...q,...direto(p)]:q;p.k=0;if(p.x<EX+.6){p.th=-PI/2;p.ap=[EX+4.2,p.z]}else if(!segura(p)){const c=J.reduce((a,b)=>hypot(a.F.x-p.x,a.F.z-p.z)<hypot(b.F.x-p.x,b.F.z-p.z)?a:b),a=Math.atan2(p.x-c.F.x,p.z-c.F.z);if(hypot(p.x-c.F.x,p.z-c.F.z)>2.6)p.th=p.bob?a:p.h+round((a-p.h)/(PI/2))*PI/2;p.ap=[p.x-sin(p.th)*3.6,p.z-cos(p.th)*3.6]}}}
function esteira(dt){if(!G.on2){if(N.tempo-G.t>=N.esteira){G.on2=1;ev2('liga',-1)}else return}
 G.fl=G.fl.filter(p=>p.c===5&&!segura(p)&&p.x<EX+.3);
 // anda até a ponta, mas espera se alguém estiver encaixando nela
 G.fl.forEach((p,i)=>{const z=zE(i);if(p.z<z&&!J.some(c=>!c.car&&hypot(c.F.x+sin(c.F.h)*1.1-p.x,c.F.z+cos(c.F.h)*1.1-p.z)<1.7&&abs(wrap(c.F.h+PI/2))<.6))p.z=min(z,i?G.fl[i-1].z-EP*.98:z,p.z+1.5*dt)});
 for(const p of G.be){if(p.c===6&&(p.qd-=dt)<=0)some(p);if(p.c===5&&!segura(p)&&p.x>900)some(p)}
 if(G.trv>0){if((G.trv-=dt)<=0)ev2('volta',-1);return}
 if((G.pe2-=dt)>0||G.t<6)return;const u=clamp((N.tempo-N.esteira-G.t)/(N.tempo-N.esteira),0,1);G.pe2=lerp(...N.ritmo,u);
 if(G.fl.length>=N.cap){G.p=max(0,G.p-N.encheu);G.cb=1;G.trv=9;for(const p of G.fl)if(!J.some(c=>hypot(c.F.x-p.x,c.F.z-p.z)<2))some(p);ev2('encheu',-1,{n:-N.encheu});return}
 const b=Math.random()<.5?1:0,p=G.be.find(p=>!p.c&&p.bob===b)||G.be.find(p=>!p.c);if(!p)return;Object.assign(p,{x:EX,y:0,z:min(EZ-.9,(G.fl.at(-1)?.z??99)-EP),h:0,c:5,on:0,t:p.bob?4+ale(2):ale(4),th:-PI/2});G.fl.push(p);if(G.fl.length===N.cap)ev2('cheia2',-1)}

/* ===== Carga pulverizada: dois produtos no mesmo pallet =====
   f 0 nada; 1 trazer os dois pallets fechados; 2 bater o pallet, caixa por caixa, a pé; 3 estrechar, andando em volta; 4 levar para a carreta.
   Quem manda decide tudo; a posição de quem está a pé vem do aparelho dele */
const MO={x:-10.7,z:19.6},SL=[-13.5,-7.9].map(x=>({x,z:19.6,y:0,th:PI,of:1,f:1,ap:[x,23.6],a:'Montagem'})),NC=8,VT=3,PAR=[[0,1],[0,2],[1,2]],NOMC=['A4','Carta','A3'];
function poePv(){const p={x:999,y:0,z:0,h:0,th:PI,t:13,t0:13,bob:0,c:0,k:0,on:0,rua:-9,pos:1,niv:1,of:1,ap:[MO.x,23.6],a:'Misto',be:1,pv2:1,sp:[]};p.fx={a:p.a,bob:0,th:PI,rua:-9,pos:1,niv:1};pals.push(p);P0=pals;G.pv={f:0,par:1,quer:[5,3],tem:[0,0],al:[],vt:0,filme:-1,src:[null,null],p,feito:0,q:3}}
const alvoPv=p=>G.pv.src.indexOf(p);
function comecaPv(){const V=G.pv,par=ale(3),L=[],topo={},trav={};for(const p of pals)if(p.c)trav[p.rua*20+p.pos]=1;for(const p of pals)if(!p.c&&p.rua>=3){const k=p.rua*20+p.pos;if(!trav[k]&&(!topo[k]||topo[k].niv<p.niv))topo[k]=p}
 for(const t of PAR[par]){const p=Object.values(topo).filter(p=>p.t===t&&p.niv<=2&&!L.includes(p)).sort((a,b)=>a.pos-b.pos+(a.rua-b.rua)*2)[0];if(!p)return;L.push(p)}
 const a=3+ale(3);Object.assign(V,{f:1,par,quer:[a,NC-a],tem:[0,0],al:[],vt:0,filme:-1,src:L,feito:1,q:3});for(const p of L){p.c=5;p.k=0;p.on=0;p.sp=[]}V.p.t=V.p.t0=13+par;ev2('pulv',-1);refaz()}
function passoPv(){const V=G.pv;V.src.forEach((p,i)=>{if(p&&p.c===5){p.sp=[SL[i]];p.k=0}})}
/* rótulo do botão de ação de cada jogador; vazio quando não há o que fazer */
function acaoDe(i){const V=G?.pv,c=J[i];if(!V||fase2!=='joga'||pausado)return'';const e=c.pe;
 if(!e)return V.f&&V.f<4&&!J[1-i].pe&&!c.car&&abs(c.F.v)<.5&&c.F.fh<.6&&hypot(c.F.x-MO.x,c.F.z-MO.z)<6.8?'Descer':'';
 const n=o=>hypot(e.x-o.x,e.z-o.z),s=[0,1].find(k=>V.src[k]&&V.src[k].c===6&&n(SL[k])<1.75);
 if(e.cx>=0)return n(MO)<2.15?'Pôr no pallet':s===e.cx?'Devolver':'';if(V.filme===i)return V.vt>=1?'Cortar o filme':'';
 if(V.f===2&&s!==undefined)return'Pegar caixa';if(V.f===3&&n(MO)<2.15)return'Pegar o filme';return hypot(e.x-c.F.x+sin(c.F.h)*.7,e.z-c.F.z+cos(c.F.h)*.7)<2.3?'Subir':''}
function acao(i){if(!manda())return rede({e:'acao'});const V=G?.pv,c=J[i],a=V&&acaoDe(i),e=c?.pe;if(!a)return;
 if(a==='Descer'){const[x,z]=lugar(c);c.F.v=0;c.pe={x,z,h:c.F.h,v:0,a:0,cx:-1,vx:0,vz:0};ev2('desceu',i)}
 else if(a==='Subir'){c.pe=null;c.camP=null;ev2('subiu',i)}
 else if(a==='Pegar caixa'){e.cx=[0,1].find(k=>V.src[k]?.c===6&&hypot(e.x-SL[k].x,e.z-SL[k].z)<1.75);ev2('caixa',i)}
 else if(a==='Devolver'){e.cx=-1;ev2('caixa',i)}
 else if(a==='Pôr no pallet'){if(V.tem[e.cx]>=V.quer[e.cx]){G.p=max(0,G.p-20);ev2('nao',i,{m:'Já tem '+NOMC[PAR[V.par][e.cx]]+' suficiente. Devolva'});return}V.tem[e.cx]++;V.al.push(e.cx);e.cx=-1;ev2('caixa',i);if(V.al.length>=NC){V.f=3;V.vt=0;ev2('batido',i)}}
 else if(a==='Pegar o filme'){V.filme=i;V.vt=0;V.an=Math.atan2(e.x-MO.x,e.z-MO.z);V.rs=0;ev2('caixa',i)}
 else if(a==='Cortar o filme')prontoPv(i)}
/* um lugar livre ao lado da máquina para descer */
const lugar=c=>{for(const[a,b]of[[1.15,-.6],[-1.15,-.6],[1.3,.4],[-1.3,.4],[0,-2.4]]){const p=wld(c.F,a,b);if(livreP(...p))return p}return wld(c.F,1.2,-.6)};
const livreP=(x,z)=>naPlat(x,z)&&!noVao(x,z)&&![...statics,...G.dyn,...J.map(corpo),...pals.filter(p=>p.y<1.6&&p.x<900&&abs(p.x-x)<2&&abs(p.z-z)<2).map(pbox),...(G.pv.f>1&&G.pv.f<4||G.pv.f===1?[solid(MO.x,.4,MO.z,1.15,.8,1.15,{free:1})]:[])].some(o=>o.y0<1.6&&abs(o.cx-x)<o.hx+o.hz+1&&abs(o.cz-z)<o.hx+o.hz+1&&sat({cx:x,cz:z,hx:.24,hz:.24,h:0},o)>0);
function andaPe(c,dt){const e=c.pe,[x,y]=fase2==='joga'&&!pausado?comando(c.i):[0,0],l=hypot(x,y),k=l>1?1/l:1,vm=e.cx>=0?2.7:3.3;e.vx=damp(e.vx,x*k*vm,14,dt);e.vz=damp(e.vz,-y*k*vm,14,dt);const nx=e.x+e.vx*dt,nz=e.z+e.vz*dt,p0=livreP(e.x,e.z);
 if(livreP(nx,nz)||!p0){e.x=nx;e.z=nz}else if(livreP(nx,e.z))e.x=nx;else if(livreP(e.x,nz))e.z=nz;const v=hypot(e.vx,e.vz);if(v>.25)e.h=wrap(e.h+wrap(Math.atan2(e.vx,e.vz)-e.h)*(1-Math.exp(-14*dt)));e.v=clamp(v/2.6,0,1);e.a+=v*dt*3.1;c.F.v=0;c.canta=c.dr=0;c.jy=0}
/* filme: conta as voltas; muito colado no pallet e correndo, rasga */
function passoFilme(dt){const V=G.pv;if(!V.f){if(!V.feito&&N.tempo-G.t>=N.pulv)comecaPv();return}
 if(V.f===1&&V.src.every(p=>p.c===6)){V.f=2;ev2('monta',-1)}
 if(V.f===3&&V.filme>=0){const e=J[V.filme].pe;if(!e){V.filme=-1;return}const r=hypot(e.x-MO.x,e.z-MO.z),a=Math.atan2(e.x-MO.x,e.z-MO.z),d=wrap(a-V.an);if(r<3.2){if(!V.sen&&abs(d)>.02)V.sen=sign(d);V.vt=max(0,V.vt+d*(V.sen||1)/(2*PI));if(V.vt<.02)V.sen=0;
   const w=abs(d)/dt;V.wm=damp(V.wm||0,w,6,dt);V.rs=V.wm>2.75?V.rs+dt:0;if(V.rs>.55){V.rs=-1;V.vt=max(0,V.vt-.6);ev2('rasgou',V.filme)}}V.an=a;if(V.vt>=VT)prontoPv(V.filme)}}
function prontoPv(i){const V=G.pv,p=V.p;V.q=min(VT,V.vt);V.filme=-1;V.f=4;Object.assign(p,{x:MO.x,y:0,z:MO.z,h:0,c:1,on:0,th:PI,alvo:null,zc:undefined,desm:0});const k=TR.findIndex(t=>t.s==='on'&&t.d>12);if(k>=0){p.k=k;TR[k].o.push(p);mais1(TR[k],p.t);TR[k].d+=45;TR[k].D=max(TR[k].D,TR[k].d)}else{p.k=0;orf.push(p)}
 for(const s of V.src)if(s&&s.c===6)guarda(s,1);ev2('estrechou',i,{q:round(V.q*10)/10});refaz()}
/* pallet frouxo desmonta na curva: volta para a montagem com metade das caixas */
function desmonta(){const V=G.pv,p=V.p;for(const t of TR){if(t.o.includes(p))t.q=t.q.map(l=>l[0]===p.t?[l[0],l[1]-1]:l).filter(l=>l[1]>0);t.o=t.o.filter(q=>q!==p)}orf=orf.filter(q=>q!==p);some(p);const n=NC>>1;V.f=2;V.vt=0;V.sen=0;V.al=[];V.tem=[0,0];for(let i=0;i<n;i++){const k=V.tem[0]<V.quer[0]&&(i%2===0||V.tem[1]>=V.quer[1])?0:1;V.tem[k]++;V.al.push(k)}for(const[i,s]of V.src.entries())if(s&&!segura(s)){repo=repo.filter(q=>q!==s);Object.assign(s,{x:SL[i].x,z:SL[i].z,y:0,h:0,c:6,on:0})}ev2('desmontou',-1);refaz()}
function sacode(c,dt){const p=c.car;if(p?.t===9&&!p.qb&&c.dr>.6&&abs(c.F.sl)>.2){p.qb=1;if(eMeu(c.i))avisa('O drift estragou a carga frágil','no',c.i)}if(!p?.pv2){return}const q=G.pv.q;if(q>=VT)return;const lat=abs(c.F.v*c.F.v*tan(c.F.s)/1.35);p.desm=max(0,(p.desm||0)+(max(0,lat-(2+q*2.4))*.16+max(0,abs(c.F.sl)-.12)*1.2-.12)*dt);c.wob=clamp(c.wob+sin(performance.now()*.02)*p.desm*.03,-.24,.24);if(p.desm>.45&&(c.avD||0)<performance.now()){c.avD=performance.now()+1500;if(eMeu(c.i))avisa('O pallet está abrindo! Devagar','no',c.i)}
 if(p.desm>=1){p.desm=0;como(c.i,()=>derruba(1))}}

/* ===== Regras: só no aparelho que manda ===== */
/* o pedido é por produto (t.q: [produto, quantas]). Um lote é liberado no estoque (c 1), sempre com sobra, e qualquer carga dele serve.
   Quando a quantidade fecha, contando o que está nos garfos, o que sobrou do lote volta a ser estoque comum */
const NOMP=['A4','Carta','A3','Resma','Branca','Kraft','Pallet P','Bobina G','Pallet G','Frágil','Bobina P'],nomeP=t=>NOMP[t]||'Misto',ehB=t=>t===4||t===5||t===7||t===10;
const feitas2=(t,k)=>t.o.filter(p=>p.on&&p.t===k).length,naMao=(t,k,fora)=>{const i=TR.indexOf(t);let n=0;for(const c of J)for(const p of[c.car,c.car?.em])if(p&&p!==fora&&p.c===1&&p.k===i&&p.t===k&&!p.on)n++;return n};
const falta=(t,k,fora)=>{const l=(t.q||[]).find(l=>l[0]===k);return l?l[1]-feitas2(t,k)-naMao(t,k,fora):0},restam=t=>(t.q||[]).reduce((a,l)=>a+max(0,l[1]-feitas2(t,l[0])),0),pronta=t=>!restam(t)&&t.o.every(p=>!p.on||!p.alvo);
const mais1=(t,k)=>{const l=t.q.find(l=>l[0]===k);if(l)l[1]++;else t.q.push([k,1])};
const topos=()=>{const trav={},topo={};for(const p of pals)if(p.c)trav[p.rua*20+p.pos]=1;for(const p of pals)if(!p.c&&!p.be){const k=p.rua*20+p.pos;if(!trav[k]&&(!topo[k]||topo[k].niv<p.niv))topo[k]=p}return Object.values(topo).filter(p=>p.t===p.t0&&J.every(c=>hypot(p.x-c.F.x,p.z-c.F.z)>4))};
/* solta uma carga do lote: volta a ser estoque, no lugar dela */
function devolve(p){if(p.be)return some(p);if(p.sb){p.sb.em=null;p.sb=null}if(p.em){p.em.sb=null;p.em=null}const c=end(p.rua,p.pos,p.niv);p.qb=0;if(p.t!==p.t0||hypot(p.x-c.x,p.z-c.z)>.1||abs(p.y-c.y)>.05)guarda(p,0);else{p.c=0;p.on=0}}
/* libera n cargas do produto k para a carreta i */
function libera(i,k,n){const t=TR[i],dc=N.tempo-G.t,g=clamp((dc-N.calma)/(N.tempo-N.calma),0,1),L=topos(),b=ehB(k)?1:0,o=[];
 const tira=f=>{const c=L.filter(p=>!p.c&&f(p));const p=c[ale(c.length)];if(p){p.c=1;o.push(p)}return p},perto=p=>(p.pos-1>>1)<lerp(...N.fundo,g),bx=p=>p.niv<=(g<.35?2:3);
 if(k===6||k===10){while(o.length<n){const ok=p=>p.bob===b&&p.niv<3,a=tira(p=>ok(p)&&perto(p)&&L.some(q=>q!==p&&!q.c&&ok(q)&&q.rua===p.rua&&abs(q.pos-p.pos)<=6))||tira(ok);if(!a)break;if(o.length<n)tira(q=>ok(q)&&q.rua===a.rua&&abs(q.pos-a.pos)<=6)}for(const p of o)p.t=k}
 else if(k===7||k===8){while(o.length<n&&(tira(p=>p.bob===b&&p.niv===1&&perto(p))||tira(p=>p.bob===b&&p.niv===1)));for(const p of o)p.t=k}
 else if(k===9){while(o.length<n&&(tira(p=>!p.bob&&perto(p)&&bx(p))||tira(p=>!p.bob)));for(const p of o)p.t=k}
 else{const R={};while(o.length<n){const q=f=>tira(p=>p.t===k&&f(p));const p=q(p=>perto(p)&&bx(p)&&!R[p.rua])||q(p=>bx(p)&&!R[p.rua])||q(p=>perto(p)&&bx(p))||q(()=>1);if(!p)break;R[p.rua]=1}}
 for(const p of o){Object.assign(p,{k:i,on:0,urg:0,qb:0,alvo:null,zc:undefined});t.o.push(p)}return o.length}
/* mantém o lote de cada carreta do tamanho certo */
function lotes(){TR.forEach((t,i)=>{if(t.s!=='in'&&t.s!=='on')return;for(const[k]of t.q){if(k>12)continue;const f=falta(t,k),L=t.o.filter(p=>p.t===k&&!p.on&&!segura(p)&&!p.be);if(f<=0){if(L.length){for(const p of L)devolve(p);t.o=t.o.filter(p=>!L.includes(p))}}else if(L.length<f)libera(i,k,f-L.length)}})}
function pedeCarreta(i){const dc=N.tempo-G.t,g=clamp((dc-N.calma)/(N.tempo-N.calma),0,1),n=dc<N.calma?4:g<.4?4+ale(2):5+ale(2),o=orf.splice(0),q=[],t=TR[i]={s:'in',z:34,v:0,o,q,d:1,D:1,ch:[],vg:[0,8],pg:1,tipo:0,ok:0},outra=TR[1-i].q||[],tot=()=>q.reduce((a,l)=>a+l[1],0);
 for(const p of o){p.k=i;p.on=0;mais1(t,p.t)}
 // especiais: em sorteio, sem repetir até todas terem saído
 const esp=dc<N.especial?0:g>.5&&Math.random()<.6?2:1;for(let e=0;e<esp&&tot()<n;e++){if(!G.saco?.length)G.saco=sortear([[6,2],[10,2],[7,1],[8,1],[9,1]],5);const[k,m]=G.saco.pop();if(!q.some(l=>l[0]===k))q.push([k,m])}
 // comuns: pallet e bobina, sem repetir o produto da outra carreta
 const cm=sortear([0,1,2,3],4).concat(sortear([4,5],2)).filter(k=>!outra.some(l=>l[0]===k)),P=cm.filter(k=>k<4),B2=cm.filter(k=>k>3);let v=Math.random()<.6?0:1;while(tot()<n&&(P.length||B2.length)){const L=v&&B2.length||!P.length?B2:P,k=L.shift();q.push([k,min(n-tot(),2)]);v=1-v}
 for(const l of q){const ja=o.filter(p=>p.t===l[0]).length;if(l[0]>12)continue;const s=l[0]>5?0:l[1]>1?3:2;const m=l[1]-ja;if(m>0){const c=libera(i,l[0],m+s);if(c<m)l[1]=ja+c}}t.q=q.filter(l=>l[1]>0);
 const m=t.q.reduce((a,l)=>a+l[1],0),D=(N.base+N.porCarga*m)*(dc<N.calma?1.25:1-N.aperta*g);t.d=t.D=D}
const segura=p=>J.find(c=>c.car&&(c.car===p||c.car.em===p)),livre2=i=>J.every(c=>abs(c.F.x-TX[i])>3.35||c.F.z<ZI-2.2);
function saiCarreta(i,ok){const t=TR[i];t.s='out';t.v=0;t.ok=ok;const u=TR[1-i],viva=u.s==='on'||u.s==='in';for(const p of t.o)if(!p.on){if(segura(p)||p.pv2){p.k=1-i;if(viva){u.o.push(p);mais1(u,p.t)}else orf.push(p)}else devolve(p)}
 t.o=t.o.filter(p=>p.on);for(const p of t.o){p.alvo=null;p.zc=p.z}
 for(const p of pals)if(p.c&&!p.on&&!segura(p)&&p.k!==i&&!p.be&&p.x<900&&naCarreta(p.x,p.z,i))devolve(p);
 if(ok){const n=t.o.length,g=round((N.cheia*n+N.gorjeta*max(0,t.d)/t.D)/10)*10*G.cb;G.p+=g;G.ch++;ev2('cheia',-1,{d:i,n:g});G.cb=min(N.combo,G.cb+1)}else{G.p=max(0,G.p-N.perde);G.pe++;G.cb=1;ev2('perdeu',-1,{d:i,n:-N.perde})}refaz()}
/* a carreta anda igual nos dois aparelhos */
function andaCarreta(t,i,dt){if(t.s==='in'){t.z=max(0,t.z-clamp(t.z*1.6,.05,14)*dt);if(t.z<.02&&manda()){t.z=0;t.s='on';refaz();ev2('chega',-1,{d:i})}}else if(t.s==='out'){t.v=min(12,t.v+4*dt);t.z+=t.v*dt;for(const p of t.o)p.z=(p.zc??p.z)+t.z}}
const maxC=()=>N.tempo-G.t<N.segunda?1:2;
function regras(dt){esteira(dt);passoFilme(dt);const m0=maxC();G.t=max(0,G.t-dt);rm=1;const mx=maxC();if(mx>m0)ev2('duas',-1);let na=TR.filter(t=>t.s==='in'||t.s==='on').length;
 TR.forEach((t,i)=>{if(t.s==='off'){if((G.w[i]-=dt)<=0&&G.t>14&&na<mx){na++;pedeCarreta(i)}return}andaCarreta(t,i,dt);
  if(t.s==='on'){const a=t.d;t.d-=dt;if(a>N.aviso&&t.d<=N.aviso)ev2('aviso',-1,{d:i});if(livre2(i)||t.d<-5){if(pronta(t))saiCarreta(i,1);else if(t.d<=0)saiCarreta(i,0)}else if(t.d<=0&&a>0)ev2('saia',-1,{d:i})}
  else if(t.s==='out'&&t.z>30){for(const p of t.o){if(p.be){if(p.pv2)G.pv.f=0;some(p)}else guarda(p,1)}TR[i]=semVaga();G.w[i]=2.5}});
 // o estoque se repõe longe dos dois
 repo=repo.filter(p=>{if(segura(p))return 1;const c=end(p.rua,p.pos,p.niv);if(J.some(j=>hypot(c.x-j.F.x,c.z-j.F.z)<7||p.x<900&&hypot(p.x-j.F.x,p.z-j.F.z)<4))return 1;Object.assign(p,c,{h:0,c:0,on:0,t:p.t0,alvo:null,zc:undefined,sb:null,em:null,qb:0});return 0});
 if((G.lt=(G.lt||0)-dt)<=0){G.lt=.15;lotes()}
 if(G.t<=0){fase2='fim';ev2('fim',-1);mostraFim()}}

/* ===== O que muda no motor enquanto a dupla joga ===== */
const orig={};
const troco={
 passoTurno(dt){gps=max(0,gps-dt);if(car)gps=min(gps,8)},perdeVida(){},
 // a pé: câmera parada de frente para a parede, então o direcional vale para a tela
 camera(dt){const c=J[vez],e=c?.pe;if(!e)return orig.camera(dt);const v=VW?VW[2]/VW[3]:innerWidth/innerHeight,al=v<.8,X=e.x*.65+MO.x*.35,z=e.z*.65+MO.z*.35,E=[X,al?10.4:8.4,z+(al?9.2:8.4)],A=[X,.7,z-.4];camP=camP?camP.map((q,i)=>damp(q,E[i],7,dt)):E;camT=camT&&camP?camT.map((q,i)=>damp(q,A[i],7,dt)):A;return{e:camP,t:camT,fov:(al?54:44)*PI/180,off:al?.12:.02}},
 rotaT(){if(car&&car.c===5){const q=car.sp||[];return q.length?q.map(s=>rota(s)).sort((a,b)=>a.d-b.d)[0]:null}return orig.rotaT()},
 largouD(p){const s=(p.sp||[]).find(s=>hypot(p.x-s.x,p.z-s.z)<.75);cur=null;if(!s&&!p.be){Object.assign(p,end(p.rua,p.pos,p.niv),{h:0});if(eMeu(vez))say('Leve os pallets para a montagem',2.2);if(!manda())largou('c',p);return}if(s?.tr!=null){Object.assign(p,{c:1,k:s.tr,y:0,sp:[],direto:1});dk=s.tr;if(manda()){if(!TR[s.tr].o.includes(p))TR[s.tr].o.push(p)}return entregaR(p)}if(!s){if(eMeu(vez))say('Guarde num quadro ou leve à carreta que pede',2.2);if(!manda())largou('s',p);return}
  Object.assign(p,{x:s.x,z:s.z,y:0,h:round(p.h/(PI/2))*PI/2,c:6,qd:7,sp:[]});if(!p.be){if(manda())ev2('trouxe',vez);else largou('g',p);return}if(manda()){G.p+=N.guarda;J[vez].est.g++;ev2('guardou',vez,{n:N.guarda})}else{largou('g',p);sfx('ok')}},
 // batida: só o tranco do motor; se foi no colega, conta como trombada
 batR(v,t){const o=J[1-vez],c=J[vez];if(car?.t===9&&!car.qb){car.qb=1;if(eMeu(vez))avisa('A carga frágil estragou','no',vez)}if(o.pe&&hypot(o.pe.x-F.x,o.pe.z-F.z)<3.3){if(manda()){G.p=max(0,G.p-100);ev2('pedestre',vez)}else rede({e:'pedestre'});return}const n=hypot(o.F.x-F.x,o.F.z-F.z)<3.9;if(!n)return;const agora=performance.now();if(agora-(G.tb||0)<900)return;G.tb=agora;if(local(o.i)){o.F.v*=.35;o.shake=.22}if(manda()){c.est.b++;o.est.b++;ev2('tromba',c.i)}else{rede({e:'tromba'});sfx('bump',2)}},
 sfx(k,v){if(euIA(vez)){const d=hypot(J[0].F.x-F.x,J[0].F.z-F.z);if(d>11)return;v=(v??1)*(1-d/14)}orig.sfx(k,v)},treme(v){if(!euIA(vez))orig.treme(v)},
 pop(n,t){if(euIA(vez))return;avisa((n?(n<0?'−':'+')+abs(n)+' ':'')+t,n<0?'no':n?'ok':'',vez)},
 ponto(n,t,k){if(k!=='m')return;n=min(30,max(10,round(n/50)*10));if(manda())G.p+=n;else rede({e:'pt',n});if(eMeu(vez))avisa('+'+n+' '+t,'ok',vez)},
 entregaR(p){p.por=vez;vgE=null;tIt=0;entr++;if(p.pv2&&manda()){G.p+=N.montou;ev2('entregouPv',vez,{n:N.montou})}drQ=drC=0;drU=null;p.alvo=vagas().sort((a,b)=>hypot(a[0]-p.x,a[1]-p.z)-hypot(b[0]-p.x,b[1]-p.z))[0];const g=[p,p.em].filter(Boolean);for(const q of g)q.on=1;if(manda()){const b=g.length>1?200:p.qb?50:VAL[p.t]||N.carga,n=(b+(p.direto?N.direto:0))*G.cb;G.p+=n;for(const q of g)q.por=vez;J[vez].est.c+=g.length;ev2('carrega',vez,{d:p.k,n,m:g.length>1?'Dois de uma vez':p.direto?'Direto da esteira':p.t===9?p.qb?'Frágil estragada':'Frágil inteira':p.t>5&&p.t<11?nomeP(p.t):''})}else{largou('e',p);sfx('ok')}p.direto=0;
  if(!restam(TR[p.k]))say('Última carga! Dê ré para liberar a carreta',2.4)},
 settle(p){if(p.c===5)return largouD(p);const na=naCarreta(p.x,p.z,p.k)&&TR[p.k].s==='on';orig.settle(p);if(!na&&!manda())largou('s',p)},
 derruba(l){const p=car?.em||car;const s=p&&alvoPv(p)>=0;orig.derruba(l);if(s)p.c=5;if(p?.pv2){if(manda())desmonta();else some(p)}else if(p?.be)some(p);if(p?.be)say(p.pv2?'Desmontou! Bata o pallet de novo':'A carga caiu',2.5);else if(p){p.sb=null;p.qb=0;say(p.c===1?'Caiu! Pegue outra '+(p.t>5?'':'de ')+nomeP(p.t):'A carga caiu',2.5)}if(p&&!manda())largou('c',p)}};
function largou(k,p){const c=J[eu],r=v=>round(v*100)/100;c.drop=[++c.ds,k,P0.indexOf(p),r(p.x),r(p.y),r(p.z),r(p.h),p.qb|0];p.meu=performance.now()+700}
const instala=()=>{if(orig.on)return;orig.on=1;for(const k in troco)orig[k]={sfx,treme,passoTurno,perdeVida,rotaT,largouD,batR,pop,ponto,entregaR,settle,derruba,camera}[k];({sfx,treme,passoTurno,perdeVida,rotaT,largouD,batR,pop,ponto,entregaR,settle,derruba,camera}=troco)},
 desinstala=()=>{if(!orig.on)return;orig.on=0;({sfx,treme,passoTurno,perdeVida,rotaT,largouD,batR,pop,ponto,entregaR,settle,derruba,camera}=orig)};

/* um passo do motor para um jogador, só com os comandos dele */
const TK=['w','a','s','d','r','f','arrowup','arrowdown','arrowleft','arrowright'];
function anda1(i,dt){const c=J[i],on=fase2==='joga'&&!pausado,[x,y,l]=on?comando(i):[0,0,0],k0={},i0={...inp},r0={...rem},e0=c.eq;for(const k of TK){k0[k]=key[k];key[k]=0}Object.assign(rem,{x:0,y:0,l:0});Object.assign(inp,{x,y,l,lp:0});
 c.jy=y;c.ld=l;c.volA=lerp(c.volA,x,1-Math.exp(-dt*26));bota(i);c.ant={x:F.x,z:F.z,h:F.h,fh:F.fh};const s0=st;st='play';const v=F.v;step(dt);F.d=(F.d||0)+v/60;st=s0;tira();
 Object.assign(key,k0);Object.assign(inp,i0);Object.assign(rem,r0);if(e0!==c.eq){if(manda())c.est.t++;else rede({e:'troca'})}}
/* a máquina do outro aparelho: anda pela última velocidade conhecida e corrige sem tranco; fumaça e marca de pneu saem daqui */
function segue(c,dt){const r=remoto,f=c.F;c.ant=null;if(!r)return;const a=min(.25,(performance.now()-r.t)/1000),w=r.v*tan(r.s)/1.35,h=r.h+w*a,x=r.x+sin(r.h+w*a/2-r.sl)*r.v*a,z=r.z+cos(r.h+w*a/2-r.sl)*r.v*a;
 if(hypot(x-f.x,z-f.z)>4){f.x=x;f.z=z;f.h=h}else{f.x=damp(f.x,x,16,dt);f.z=damp(f.z,z,16,dt);f.h=wrap(f.h+wrap(h-f.h)*(1-Math.exp(-16*dt)))}f.v=r.v;f.s=damp(f.s,r.s,14,dt);f.sl=r.sl;f.fh=damp(f.fh,r.fh,24,dt);f.d=(f.d||0)+f.v*dt;
 c.eq=r.eq;c.abre=damp(c.abre,r.ab,18,dt);c.kBr=1;c.troca=r.tc;c.volA=damp(c.volA,r.w,14,dt);c.giro=c.volA*540;c.dr=r.dr;c.jy=r.jy;Object.assign(c.op,{ac:abs(r.jy)*.6,gl:r.jy*.42,ya:r.v<-.3?-1.5:-c.volA*.62,tw:r.v<-.3?-.42:-c.volA*.1,fd:.05});
 const e=abs(f.sl)*abs(f.v)*c.dr;c.canta=damp(c.canta||0,min(1,e/2.2),16,dt);if(e>.7){bota(c.i);for(const s of[-1,1]){risca(s+1,wld(F,s*.42,-1.35),.09);if(e>1)risca(s+2,wld(F,s*.46,0),.1);if(e>1.3&&Math.random()<.3){const q=wld(F,s*.42,-1.4);fum.push({x:q[0],y:.12,z:q[1],l:.7,r:.12+Math.random()*.1})}}tira()}else c.skL={};
 for(const q of c.fum){q.l-=dt;q.y+=dt*.5;q.r+=dt*.55}c.fum=c.fum.filter(q=>q.l>0);
 const p=c.car;if(p){const[px,pz]=wld(f,0,LZ(p));Object.assign(p,{x:px,z:pz,h:f.h,y:max(0,f.fh-.13)})}}

/* ===== Sons e avisos ===== */
const soa=(k,v=1)=>{try{sfx(k,v)}catch(e){}};
function avisa(t,c='',j=-1){const e=document.createElement('div');e.textContent=t;e.className=c;const b=$(j>=0&&modo==='coop'?'duM'+j:'duM');while(b.children.length>1)b.firstChild.remove();b.append(e);setTimeout(()=>e.remove(),1900)}
function toca(e){const M=e.j>=0&&eMeu(e.j);
 if(e.k==='carrega'){if(M)avisa('+'+e.n+(e.m?' '+e.m:G.cb>1?' x'+G.cb:''),'ok',e.j);soa('ok')}
 else if(e.k==='cheia'){soa('win');avisa(`Carreta ${e.d+1} cheia! +${e.n}`,'ok')}
 else if(e.k==='perdeu'){soa('crash');avisa(`Carreta ${e.d+1} foi embora! ${e.n}`,'no')}
 else if(e.k==='chega')soa('alerta')
 else if(e.k==='aviso'){soa('horn');avisa(`Carreta ${e.d+1} vai sair!`,'f')}
 else if(e.k==='saia'){soa('horn');avisa('Saiam da carreta!','no')}
 else if(e.k==='pulv'){soa('sirene');const V=G.pv;avisa('Pulverizada! Tragam os 2 pallets marcados','f')}
 else if(e.k==='trouxe'){soa('set')}
 else if(e.k==='monta'){soa('alerta');avisa('Agora um desce e bate o pallet','f')}
 else if(e.k==='desceu'||e.k==='subiu'){soa('marcha');const c=J[e.j];if(c)c.camP=null}
 else if(e.k==='caixa'){if(M)soa('set')}
 else if(e.k==='batido'){soa('ok');avisa('Pallet batido! Agora passe o filme em volta','ok')}
 else if(e.k==='rasgou'){soa('crash');avisa('O filme rasgou! Afaste um pouco do pallet','no',e.j)}
 else if(e.k==='estrechou'){soa('win');avisa(e.q>=VT?'Estrechado no capricho! Levem para a carreta':'Filme com '+String(e.q).replace('.',',')+' voltas: cuidado na curva!',e.q>=VT?'ok':'no')}
 else if(e.k==='desmontou'){soa('crash');avisa('O pallet desmontou! Batam de novo','no')}
 else if(e.k==='entregouPv')avisa('Pulverizada entregue! +'+e.n,'ok')
 else if(e.k==='pedestre'){soa('horn');avisa('Cuidado com o pedestre! −100','no')}
 else if(e.k==='guardou'){if(M)avisa('+'+e.n+' Guardou','ok',e.j);soa('ok')}
 else if(e.k==='liga'){soa('sirene');avisa('A produção ligou! Guardem o que sair da esteira','f')}
 else if(e.k==='cheia2'){soa('alerta');avisa('A esteira está cheia!','no')}
 else if(e.k==='encheu'){soa('crash');avisa('A esteira travou! '+e.n,'no')}
 else if(e.k==='volta')soa('alerta')
 else if(e.k==='duas'){soa('sirene');avisa('Agora são duas carretas!','f')}
 else if(e.k==='tromba'){soa('bump',2);treme2(e.j,90);treme2(1-e.j,90);const c=J[1-e.j];if(c&&eMeu(c.i))avisa('Trombada!','no',c.i)}
 else if(e.k==='horn')soa('horn')
 else if(e.k==='fala'){soa('chama');avisa((M?'Você':nomes[e.j])+': '+FRASES[e.n],'f')}
 else if(e.k==='fim')soa('win')}
function buz(i){if(manda()){J[i]&&J[i].est.h++;ev2('horn',i)}else{soa('horn');rede({e:'horn'})}}
function fala(n){if(manda())ev2('fala',eu,{n});else rede({e:'fala',n})}

/* ===== Comandos ===== */
const tecla=(a,b)=>(key[a]?1:0)-(key[b]?1:0);
function comando(i){let x=0,y=0,l=0;if(euIA(i)&&!DU.robo?.[i])return como(i,()=>pensaB(J[i]));
 if(modo==='coop'){const c=CEL[i];x=c.x;y=c.y;l=c.l||c.lp;c.lp=0;if(i===0){x+=tecla('d','a');y+=tecla('w','s');l+=tecla('r','f')}else{x+=tecla('arrowright','arrowleft');y+=tecla('arrowup','arrowdown');l+=tecla('o','l')}}
 else{x=inp.x+rem.x+tecla('d','a')+tecla('arrowright','arrowleft');y=inp.y+rem.y+tecla('w','s')+tecla('arrowup','arrowdown');l=(inp.l||rem.l||inp.lp||0)+tecla('r','f');inp.lp=0}
 if(DU.robo&&DU.robo[i])return como(i,()=>DU.robo[i](J[i],G));
 return[clamp(x,-1,1),clamp(y,-1,1),clamp(l,-1,1)]}

/* ===== Colega do computador (modo 'pc') =====
   Dirige a máquina 1 só com os comandos que um jogador teria (volante, pedal e garfo), pelo mesmo motor. Roda a cada passo, no contexto da máquina dele.
   Escolhe a tarefa pelo caminho mais curto, evita o que você já está buscando, para quando você está na frente e obedece às ordens do botão Mandar */
const ORD=[['Pega bobina!','bob'],['Pega pallet!','pal'],['Cuida da esteira!','est'],['Bate o pallet!','pv']],RITMO=.86;
let B=null;const novoB=()=>({t:null,had:null,re:0,rx:0,par:0,trv:0,px:0,pz:0,esp:0,desv:0,nao:new Map,ord:'',ordT:0,mt:0,mP:0,pau:0,hx:0,hz:0,hm:0,n:0,pp:0,sd:0});
const euIA=i=>modo==='pc'&&i===1,falaB=t=>avisa(nomes[1]+': '+t,'f');
function manda1(k){const o=ORD[k];if(!B||!o||fase2!=='joga'||pausado)return;avisa('Você: '+o[0],'f');B.ord=o[1];B.ordT=45;B.nao.clear();if(!J[1].car)B.t=null;let r='Deixa comigo!';
 if(o[1]==='est'&&!G.on2){r='A esteira ainda está desligada';B.ord=''}if(o[1]==='pv'){if(G.pv.f===2||G.pv.f===3)B.mP=1;else{r=G.pv.f===1?'Assim que os dois pallets chegarem':'Ainda não tem pallet para bater';if(G.pv.f!==1)B.ord='';else B.ordT=120}}
 setTimeout(()=>modo==='pc'&&fase2==='joga'&&falaB(r),650)}
/* quanto custa cada tarefa para ele, em metros de caminho */
function custoB(p,c){const h=J[0],V=G.pv;let d=rota(p).d;const hd=hypot(h.F.x-p.x,h.F.z-p.z),md=hypot(F.x-p.x,F.z-p.z),q=h.aim?.p||h.cur||h.sug;
 if(!serve(p))d=rota(OFI).d+hypot(p.x-OFI.x,p.z-OFI.z)+22;
 if(!h.car&&!h.pe&&B.hm>0&&!!p.bob===!!h.eq){if(h.aim?.p===p)return 1e9;if(q===p)d+=hd<md?90:30;else if(hd<md-3&&hd<9)d+=35}
 if(p.rua>=0&&!h.pe&&ruaDe(h.F.x,h.F.z)===p.rua)d+=22;
 // o pedido é dos dois: se você já está indo buscar esse produto, ele prefere outro; e a última carga é sua, se você estiver indo
 if(p.c===1&&!p.pv2&&B.hm>0&&!h.car&&q&&q.c===1&&q.t===p.t&&q.k===p.k)d+=falta(TR[p.k],p.t)<2?60:14;
 if(p.pv2)d-=60;else if(p.be){const n=G.fl.length;if(p.x<EX+.6&&(p!==G.fl[0]||!quadros().length))return 1e9;d+=n<2?25:n<3?5:-22*(n-2);if(B.ord==='est')d-=150}else if(p.c===5)d-=45;else{const k=prim();if(k>=0&&p.k===k)d-=18;const t=TR[p.k];if(t.s==='on'&&t.d<25)d-=12}
 if(B.ord==='bob'&&p.bob||B.ord==='pal'&&!p.bob)d-=150;return d+(p===B.t?-8:0)}
function escolheB(c){const L=order.filter(p=>!p.on&&p!==J[0].car&&p.x<900&&!((B.nao.get(p)||0)>time)&&(p.c===5||p.pv2||TR[p.k]?.s==='on'||TR[p.k]?.s==='in'||orf.includes(p)));let m=null,k=1e8;for(const p of L){const d=custoB(p,c);if(d<k){k=d;m=p}}return m}
const paraB=(x,z)=>({x,z,of:1,ap:null});
/* caminho livre: grade de 60 cm sobre o galpão e o pátio. Só entra quando a rota do motor esbarra em algo (você, pallet no chão, montagem) */
const GC=.6,GX=-33,GZ=-14,GW=110,GH=98,gBase=new Uint8Array(GW*GH),gM=new Uint8Array(GW*GH),gC=new Float32Array(GW*GH),gP=new Int32Array(GW*GH);let gDe=null;
const celG=(x,z)=>{const i=round((x-GX)/GC),j=round((z-GZ)/GC);return i<1||j<1||i>GW-2||j>GH-2?-1:j*GW+i};
function pintaG(M,x,z,hx,hz,h,r,v){const R=hypot(hx,hz)+r,o={x,z,h};for(let j=max(1,Math.ceil((z-R-GZ)/GC));j<=min(GH-2,(z+R-GZ)/GC);j++)for(let i=max(1,Math.ceil((x-R-GX)/GC));i<=min(GW-2,(x+R-GX)/GC);i++){const[a,b]=loc(o,GX+i*GC,GZ+j*GC),d=hypot(max(0,abs(a)-hx),max(0,abs(b)-hz));if(d<r){const k=j*GW+i;if(M[k]<v)M[k]=v}}}
function grade(){if(gDe!==G.dyn){gDe=G.dyn;gBase.fill(0);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=GX+i*GC,z=GZ+j*GC;if(![[0,0],[.9,0],[-.9,0],[0,.9],[0,-.9]].every(([a,b])=>naPlat(x+a,z+b)&&!noVao(x+a,z+b)))gBase[j*GW+i]=2}
  for(const s of[...statics,...G.dyn])if(s.y0<1.9&&s.y1>.12){pintaG(gBase,s.cx,s.cz,s.hx,s.hz,s.h||0,1.5,1);pintaG(gBase,s.cx,s.cz,s.hx,s.hz,s.h||0,.9,2);pintaG(gBase,s.cx,s.cz,s.hx,s.hz,s.h||0,.35,3)}}
 gM.set(gBase);const h=J[0],c=corpo(h),bl=(x,z,a,b,h,r)=>{pintaG(gM,x,z,a,b,h,r+.8,1);pintaG(gM,x,z,a,b,h,r,2);pintaG(gM,x,z,a,b,h,.35,3)};bl(c.cx,c.cz,c.hx,c.hz,c.h,1.05);if(h.pe)bl(h.pe.x,h.pe.z,.3,.3,0,1.3);if(G.pv.f&&G.pv.f<4)bl(MO.x,MO.z,.6,.6,0,.8);
 for(const p of pals)if(p!==car&&p!==h.car&&p.y<1&&p.x<900&&p.z>ZP-1&&p.z<ZI)bl(p.x,p.z,.6,.6,p.h,.7)}
const livG=(x0,z0,x1,z1)=>{const l=hypot(x1-x0,z1-z0),n=Math.ceil(l/.35);for(let i=1;i<=n;i++){const k=celG(lerp(x0,x1,i/n),lerp(z0,z1,i/n));if((k<0||gM[k]>1)&&i/n*l>.8)return 0}return 1};
function acha(x0,z0,x1,z1){const a=celG(x0,z0),b=celG(x1,z1);if(a<0||b<0||gM[b]>1)return null;gC.fill(1e9);gC[a]=0;gP[a]=-1;const H=[[0,a]],bi=b%GW,bj=b/GW|0,D8=[[1,1],[-1,1],[GW,1],[-GW,1],[GW+1,1.42],[GW-1,1.42],[-GW+1,1.42],[-GW-1,1.42]];
 const poe1=e=>{let i=H.push(e)-1;while(i>0){const p=i-1>>1;if(H[p][0]<=e[0])break;H[i]=H[p];i=p}H[i]=e},tira1=()=>{const t=H[0],e=H.pop();if(H.length){let i=0;for(;;){let k=2*i+1;if(k>=H.length)break;if(k+1<H.length&&H[k+1][0]<H[k][0])k++;if(H[k][0]>=e[0])break;H[i]=H[k];i=k}H[i]=e}return t};
 while(H.length){const[f,k]=tira1();if(k===b)break;const ki=k%GW,kj=k/GW|0;if(f>gC[k]+hypot(ki-bi,kj-bj)+1e-3)continue;for(const[d,w]of D8){const m=k+d;if(gM[m]>2||gM[m]>1&&!(gM[k]>1&&hypot(ki*GC+GX-x0,kj*GC+GZ-z0)<2))continue;const g=gC[k]+w*(gM[m]===1?2.4:1);if(g<gC[m]-1e-6){gC[m]=g;gP[m]=k;poe1([g+hypot(m%GW-bi,(m/GW|0)-bj),m])}}}
 if(gC[b]>1e8)return null;const P=[];for(let k=b;k>=0;k=gP[k])P.push([GX+k%GW*GC,GZ+(k/GW|0)*GC]);P.reverse();P[P.length-1]=[x1,z1];const Q=[];let i=0;while(i<P.length-1){let j=min(P.length-1,i+14);while(j>i+1&&!(livG(...(i?P[i]:[x0,z0]),...P[j])&&P.slice(i,j).every(p=>gM[celG(...p)]!==1)))j--;Q.push(P[j]);i=j}return Q}
/* troca o começo da rota por um desvio quando ela passa por cima de alguma coisa */
function desvia(r){const q=r.q;if(!q.length||aim)return r;if(B.n%24===0||B.rq!==r.k){B.rq=r.k;grade();B.dv=null;let a=[F.x,F.z],i=0;for(;i<q.length-1||r.vai&&i<q.length;i++){if(!livG(...a,...q[i]))break;a=q[i];if(i>4){i=9;break}}
  if(i<q.length-1||r.vai&&i<q.length){for(let j=i;j<q.length-(r.vai?0:1);j++){const k=celG(q[j][0],q[j][1]);if(k<0||gM[k]>1)continue;const d=acha(F.x,F.z,q[j][0],q[j][1]);if(d){B.dv={d,j:q.length-j-1};break}if(j>i+1)break}B.sem=!B.dv}else B.sem=0}
 if(!B.dv)return r;const d=B.dv.d;while(d.length>1&&hypot(d[0][0]-F.x,d[0][1]-F.z)<1.5)d.shift();const Q=[...d,...q.slice(q.length-B.dv.j)];let l=0,a=[F.x,F.z];for(const b of Q){l+=hypot(b[0]-a[0],b[1]-a[1]);a=b}return{q:Q,d:l}}
/* você na frente (ou atrás, na ré): ele para e espera */
function livreB(y){const h=J[0],L=h.pe?[[h.pe.x,h.pe.z,.5],[...wld(h.F,0,-.72),1]]:[[...wld(h.F,0,-.72),1]],v=abs(F.v);for(const[x,z,r]of L){const[a,b]=loc(F,x,z);if(abs(a)>.6+r)continue;if(y>0&&b>0&&b<1.9+r+v*.55||y<0&&b<0&&b>-2.35-r-v*.5)return 0}return 1}
function pensaB(c){const h=J[0],D=1/60;B.n++;B.ordT-=D;if(B.ordT<=0)B.ord='';
 {const p=h.pe||h.F;if(hypot(p.x-B.hx,p.z-B.hz)>.6){B.hx=p.x;B.hz=p.z;B.hm=6}else B.hm-=D}
 if(c.pe)return peB(c,D);if(troca>0){B.par=B.trv=0;return[0,0,0]}
 if(B.had&&!car){B.had=null;B.t=null;B.re=F.z>ZP?150:70;B.rx=F.z>ZP?0:null;B.rm=F.z>ZI-1?3.4:F.z>ZP?2.4:1.2}else if(!B.had&&car){B.had=car;B.t=null;B.re=66;B.rx=null;B.rm=F.z>ZP?2.6:1.3}
 let g=pedeGarfo();const nf=car?null:near.find(p=>p!==B.t&&forkIn(p));
 // o garfo entrou num pallet que não é o da vez: sai de ré
 if(nf){g=0;if(B.re<=0&&(B.nf=(B.nf||0)+D)>.4){B.nf=0;B.re=80;B.rm=1.9;B.rx=0;B.ra=null}}else B.nf=0;
 // entalado há muito tempo: escorrega para o espaço livre mais perto
 if(B.fx){const a=B.fx[0]-F.x,b=B.fx[1]-F.z,l=hypot(a,b),k=min(l,1.1*D)||0;if(l<.05&&abs(wrap(B.fx[2]-F.h))<.05||(B.ut+=D)>5||hypot(B.fx[0]-h.F.x,B.fx[1]-h.F.z)<1.6)B.fx=null,B.ut=0;else{if(l>.001){F.x+=a/l*k;F.z+=b/l*k}F.h=wrap(F.h+clamp(wrap(B.fx[2]-F.h),-1.4*D,1.4*D));F.v=F.sl=0;B.par=B.trv=B.re=0;B.ra=null;return[0,0,0]}}
 if(hypot(F.x-(B.ux??99),F.z-(B.uz??99))>.8||g||!(car||B.t||B.mP)){B.ux=F.x;B.uz=F.z;B.ut=0}else if((B.ut+=D)>(livreB(1)&&livreB(-1)?4.5:8)&&!naRack(F.x,F.z)&&!near.some(p=>p===B.t&&forkIn(p))){grade();let m=null,k=12;const giraL=(i,j)=>{for(let b=-3;b<4;b++)for(let a=-3;a<4;a++)if(a*a+b*b<10){const c=celG(F.x+(i+a)*GC,F.z+(j+b)*GC);if(c<0||gM[c]>2)return 0}return 1};for(let j=-8;j<9;j++)for(let i=-8;i<9;i++){const c0=celG(F.x+i*GC,F.z+j*GC),d=hypot(i,j);if(c0>=0&&!gM[c0]&&d<k&&giraL(i,j)){k=d;m=[i,j]}}B.ut=0;if(m){const X=F.x+m[0]*GC,Z=F.z+m[1]*GC,t=B.dv?.d.find(q=>hypot(q[0]-X,q[1]-Z)>1.5);B.fx=[X,Z,t?Math.atan2(t[0]-X,t[1]-Z):F.h];B.nFx=(B.nFx||0)+1}}
 // ninguém desceu para bater o pallet: vai ele
 const V=G.pv;if((V.f===2||V.f===3)&&!h.pe){if((B.mt+=D)>(hypot(h.F.x-MO.x,h.F.z-MO.z)<7?16:7)&&!B.mP&&!car){B.mP=1;falaB('Eu bato o pallet!')}if(B.ord==='pv')B.mP=1}else{B.mt=0;B.mP=0}
 // para onde
 let r,al=null,fim=0;
 if(car){if(car.c===5){r=rotaT();if(!r)r=rota(al=paraB(-20,20.2))}
  else if(TR[dk].s!=='on')r=rota(al=paraB(TX[dk]+(TX[dk]>TX[1-dk]?4.6:-4.6),20.6));
  else{ // se você está de um lado da carreta, ele vai pelo outro
   if(!vgE||B.n%30===0&&!aim){const v=vagas(),lh=hypot(h.F.x-TX[dk],h.F.z-ZC)<9?sign(h.F.x-TX[dk]):0;if(lh&&v.some(s=>s[2]!==lh)){const e=v.filter(s=>s[2]!==lh).sort((a,b)=>abs(a[1]-F.z)-abs(b[1]-F.z))[0];if(!vgE||vgE[2]===lh)vgE=e}}r=rota()}}
 else if(B.mP){B.t=null;cur=null;al=paraB(MO.x,24.7);if(hypot(F.x-al.x,F.z-al.z)<1.3||acaoDe(1)==='Descer'&&hypot(F.x-MO.x,F.z-MO.z)<6.5&&F.z>22){if(F.fh>.5)return[0,0,-1];if(abs(F.v)<.4&&acaoDe(1)==='Descer'){B.pau=.5;acao(1)}return[0,F.v>.5?-.2:0,0]}r=rota(al)}
 else{if(B.t&&(B.t.on||!order.includes(B.t)||(B.nao.get(B.t)||0)>time))B.t=null;if(!B.t||B.n%45===0&&!(aim&&aim.rem<2.6)){const a=B.t;B.t=escolheB(c);if(B.t!==a&&B.t?.be&&!B.t.pv2&&(B.fE||0)<time){B.fE=time+40;falaB('Vou na esteira')}}cur=B.t;
  if(B.t)r=serve(B.t)?rota(B.t):rota(al=OFI);else{al=paraB(eq?9.2:-3.4,20.4);r=rota(al)}}
 if(al&&(al===OFI?hypot(F.x-OFI.x,F.z-OFI.z)<.9:hypot(F.x-al.x,F.z-al.z)<1.8)){B.par=B.trv=0;return[0,0,car?0:F.fh>.3?-1:0]}
 // encaixou: sobe
 const fk=!car&&near.find(p=>p===B.t&&!p.on&&serve(p)&&forkIn(p));if(fk&&loc(F,fk.x,fk.z)[1]<LZ(fk)+.12){B.trv=0;return[0,.2,1]}
 if(car&&naVaga()||car&&aim?.stk&&noTopo()){B.trv=0;return[0,0,-1]}
 // no pátio, chega sempre pela frente do quadro ou da carga
 {const s=car?car.c===5&&!al?r.q.length&&(car.sp||[]).find(s=>s.x===r.q.at(-1)[0]&&s.z===r.q.at(-1)[1]):null:B.t&&!al&&B.t.of?B.t:null;if(s&&!aim&&F.z>ZP){const[a,b]=loc({x:s.x,z:s.z,h:s.th},F.x,F.z),dir=abs(a)<.9&&b<-1.6&&abs(wrap(s.th-F.h))<.8,A=[s.x-sin(s.th)*4.1,s.z-cos(s.th)*4.1];r={q:dir?[[s.x,s.z]]:[A,[s.x,s.z]],d:dir?-b:hypot(A[0]-F.x,A[1]-F.z)+4.1}}}
 r.vai=!!al;r.k=al?al.x:car?-1:B.t?.a;r=desvia(r);
 const q=along(r.q,min(aim?1:2.4,r.d-.02));if(!q)return[0,0,g];const e=wrap(Math.atan2(q[0]-F.x,q[1]-F.z)-F.h),rack=naRack(F.x,F.z)||near.some(p=>p!==car&&forkIn(p)),sobe=car&&car.y>.6&&!naRack(car.x,car.z)?-1:0;
 // ré: depois de pegar ou largar, ou para se soltar
 if(B.re>0){if(!livreB(-1)){B.esp+=D;if(B.esp>1.6){B.re=0;B.esp=0}return[0,0,sobe]}B.re--;B.rm-=abs(F.v)*D;const solto=B.rm<=0&&!rack;if(B.ra!=null){const w=wrap(B.ra-F.h);if(abs(w)>.25){B.rm=1.5;return[rack?0:sign(w)*.9,-1,sobe]}if(solto)B.re=0;return[0,-1,sobe]}if(solto&&(B.rx===0||abs(e)<.35))B.re=0;let x=0;if(solto&&B.rx!==0){if(B.rx===null)B.rx=e>0?.9:-.9;x=B.rx}return[x,-1,sobe]}
 B.ra=null;
 // chegou torto: dá ré endireitando para o alvo e tenta de novo
 {const s=car?car.c===5?(car.sp||[]).slice().sort((a,b)=>hypot(a.x-F.x,a.z-F.z)-hypot(b.x-F.x,b.z-F.z))[0]:null:B.t&&serve(B.t)&&B.t.of?B.t:null;if(s&&!aim&&hypot(s.x-F.x,s.z-F.z)<2.5&&abs(wrap(s.th-F.h))>.5&&loc({x:s.x,z:s.z,h:s.th},F.x,F.z)[1]<-.8){if((B.tor=(B.tor||0)+D)>.5){B.tor=0;B.ra=s.th;B.re=170;return[0,0,g]}}else B.tor=0}
 // preso: mede de tempo em tempo se saiu do lugar
 if((B.trv+=D)>1.7){const d=hypot(F.x-B.px,F.z-B.pz);B.px=F.x;B.pz=F.z;B.trv=0;if(d<.22&&!g&&B.esp<=0){B.par++;B.re=60+ale(30);B.rm=B.par%2?1.6:.3;B.rx=B.par%2?0:Math.random()<.5?.9:-.9;if(B.par>=4){B.par=0;if(B.t){B.nao.set(B.t,time+14);B.t=null}vgE=null}}else if(d>1)B.par=0}
 if(!livreB(1)){if(al&&al!==OFI&&!B.mP)return[0,F.v>.8?-.3:0,g];B.esp+=D;B.trv=0;if(B.esp>2.4){B.esp=0;B.re=50;B.rm=1.6;B.rx=0;B.desv=80;B.sd=loc(F,h.F.x,h.F.z)[0]>0?-1:1;if(B.t&&!car&&++B.pp>2){B.pp=0;B.nao.set(B.t,time+7);B.t=null}}return[0,F.v>.8?-.3:0,g]}B.esp=max(0,B.esp-D*2);
 if(abs(e)>2&&abs(F.v)<2&&livreB(-1))return[e>0?.9:-.9,-.8,g||sobe];
 let x=clamp(-e*2.2,-1,1);if(B.desv>0){B.desv--;if(F.z>ZP&&!aim)x=clamp(x-B.sd*.6,-1,1)}
 return[x,aim?1:abs(e)>.9?.35:abs(e)>.4?.65:N.tempo-G.t<N.calma?.72:RITMO,g||sobe]}
/* a pé: pega a caixa que falta, leva, passa o filme e volta para a máquina */
function peB(c,D){const V=G.pv,e=c.pe,a=acaoDe(1),vai=(x,z,r=.32)=>{const dx=x-e.x,dz=z-e.z,l=hypot(dx,dz);if(l<r){B.trv=0;return null}
  if((B.trv+=D)>.8){if(hypot(e.x-B.px,e.z-B.pz)<.25)B.desv=32,B.sd=Math.random()<.5?-1:1;B.px=e.x;B.pz=e.z;B.trv=0}let u=dx/l,w=dz/l;if(B.desv>0){B.desv--;const t=u;u=u*.35-w*B.sd;w=w*.35+t*B.sd}return[u,-w,0]},faz=n=>{if(a===n){B.pau=.32+Math.random()*.2;acao(1)}return[0,0,0]};
 if((B.pau-=D)>0)return[0,0,0];const N0=(x,z)=>e.z<20.7&&abs(e.x-x)>.9?[e.x<MO.x?-11.9:-9.5,21.3]:[x,z];
 if(e.cx>=0){const ok=V.f===2&&V.tem[e.cx]<V.quer[e.cx];return ok?vai(e.cx?-9.7:-11.7,20.95)||faz('Pôr no pallet'):vai(SL[e.cx].x,21)||faz('Devolver')}
 if(V.f===2){const k=V.tem[0]<V.quer[0]&&V.src[0]?.c===6?0:1;return vai(...N0(SL[k].x+(k?-.5:.5),20.95))||faz('Pegar caixa')}
 if(V.f===3){if(V.filme!==1)return vai(...N0(MO.x,21.25))||faz('Pegar o filme');if(e.v<.1&&V.vt>.05){if((B.fp=(B.fp||0)+D)>4&&V.vt>=1.5){B.fp=0;acao(1)}}else B.fp=0;const x=e.x-MO.x,z=e.z-MO.z,r=hypot(x,z)||1,k=(1.62-r)*1.5,u=z/r+x/r*k,w=-x/r+z/r*k,l=hypot(u,w);return[u/l*.94,-w/l*.94,0]}
 if(a==='Subir')return faz('Subir');const X=c.F.x-sin(c.F.h)*.7,Z=c.F.z-cos(c.F.h)*.7,s=e.x<X?-1:1;return e.z<21.1&&abs(e.x-MO.x)<1.7?vai(MO.x+(e.x<MO.x?-2:2),21.4)||[0,-1,0]:vai(X+s*1.5,Z,.3)||faz('Subir')}

/* ===== Celulares de controle (co-op): um QR code para cada jogador ===== */
const CEL=[0,1].map(i=>({i,p:null,c:null,on:false,cod:'',x:0,y:0,l:0,lp:0,n:0,t:0,u:'',h:0,er:''}));
async function abreCel(s){if(s.p&&!s.p.destroyed)return;s.er='';try{await carregaP()}catch(e){s.er='net';return pinta()}if(modo!=='coop'||s.p&&!s.p.destroyed)return;
 const cod=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join(''),p=s.p=new Peer('simemp-'+cod),tm=setTimeout(()=>{if(s.p===p&&!p.open){s.er='net';pinta()}},12000);
 p.on('open',()=>{clearTimeout(tm);if(s.p===p){s.cod=cod;s.er='';pinta()}});
 p.on('disconnected',()=>setTimeout(()=>{if(s.p===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}},2000));
 p.on('error',()=>{if(s.p===p&&!s.on&&!p.open){clearTimeout(tm);s.er='net';pinta()}});
 p.on('connection',c=>{c.on('open',()=>{const v=s.c;s.c=c;if(v&&v!==c){try{v.send({fora:2})}catch(e){}setTimeout(()=>v.close(),400)}Object.assign(s,{on:true,n:0,u:'',t:performance.now(),x:0,y:0});soa('ok');if(pausado==='cel'+s.i)pausa('');pinta()});
  c.on('data',d=>{if(s.c===c&&d)leCel(s,d)});c.on('close',()=>{if(s.c===c)caiCel(s)})})}
function caiCel(s){if(!s.on)return;Object.assign(s,{on:false,c:null,x:0,y:0});if(fase2==='joga'||fase2==='conta')pausa('cel'+s.i);pinta()}
function leCel(s,d){s.t=performance.now();if(d.e){if(d.e==='horn')buz(s.i);else if(d.e==='ok')acao(s.i);else if(d.e==='pausa')pausa(pausado?'':'menu');else if(d.e==='sai')s.x=s.y=s.l=0;else if(d.e==='go')botaoCel(s);return}
 if(!(d.n>s.n))return;s.n=d.n;s.x=clamp(+d.x||0,-1,1);s.y=clamp(+d.y||0,-1,1);s.l=clamp(+d.l||0,-1,1);if(s.l)s.lp=s.l}
function botaoCel(s){if(tela==='coop'){if(CEL.every(c=>c.on))comeca()}else if(tela==='pausa')pausa('');else if(tela==='fim')comeca()}
function treme2(i,v){if(modo==='coop'){const c=CEL[i];if(c?.on)try{c.c.send({b:v})}catch(e){}}else if(i===eu)try{treme(v);navigator.vibrate?.(v)}catch(e){}}
setInterval(()=>{if(modo!=='coop')return;const n=performance.now();for(const s of CEL){if(!s.on)continue;if(n-s.t>450)s.x=s.y=s.l=0;if(n-s.t>4500){const c=s.c;caiCel(s);try{c.close()}catch(e){}continue}
 const m=tela==='coop'?['Você é o Jogador '+(s.i+1),'Sua máquina é a '+COR[s.i][1]+'. '+(CEL.every(c=>c.on)?'Os dois estão prontos!':'Esperando o outro jogador ler o QR code.'),CEL.every(c=>c.on)?'Começar':'Esperando']:tela==='pausa'?['Pausa','Olhe para a tela do jogo.','Continuar']:tela==='fim'?['Fim da partida',G.p+' pontos da dupla.','Jogar de novo']:0,
  o={g:J[s.i]?.nv||1,s:J[s.i]&&fase2==='joga'?J[s.i].g.g:0,r:0,a:J[s.i]&&G?acaoDe(s.i):'',pe:J[s.i]?.pe&&!m?1:0,m,p:0,l:0,du:s.i+1},j=JSON.stringify(o);if(j!==s.u||n-s.h>1000){s.u=j;s.h=n;try{s.c.send(o)}catch(e){}}}},100);

/* ===== Sala online ===== */
const ALF='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let sP=null,sC=null,sala='',sErr='',vivo=0,ouvi=-1,tentou=0,queda=0,ordemS=0,remoto=null;
const rede=o=>{if(sC?.open)try{sC.send(o)}catch(e){}};
const linkSala=()=>(/^(localhost|127\.0\.0\.1|wilrehder\.github\.io)$/.test(location.hostname)?location.href.split('#')[0]:SITE)+'#sala='+sala;
const NET=()=>/^(localhost|127\.0\.0\.1|wilrehder\.github\.io)$/.test(location.hostname)?'Não consegui preparar a sala. Confira a internet; rede de empresa ou VPN pode bloquear.':'A dupla funciona no link do site: wilrehder.github.io/forklift-Simulator';
async function criaSala(){modo='anf';eu=0;rodada=0;fase2='';sErr='';sala='';prontos=[false,false];nomes=[save.jog?.nome||'Jogador 1','Jogador 2'];vai('sala');try{await carregaP()}catch(e){sErr=NET();return pinta()}if(modo!=='anf')return;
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
 modo='conv';eu=1;rodada=0;mundoR=-1;sala=cod;sErr='';tentou=0;prontos=[false,false];nomes=['Jogador 1',save.jog?.nome||'Jogador 2'];G=null;fase2='';vai('sala');ligaC()}
async function ligaC(){try{sP?.destroy()}catch(e){}sP=sC=null;try{await carregaP()}catch(e){sErr=NET();return pinta()}if(modo!=='conv')return;
 const p=sP=new Peer(),meuP=()=>sP===p&&modo==='conv',tm=setTimeout(()=>meuP()&&!sC?.open&&denovo(),12000);
 p.on('error',e=>{if(!meuP()||sC?.open)return;clearTimeout(tm);if(e.type==='peer-unavailable'&&!fase2){sErr='Não achei a sala '+sala+'. Confira o código e se a sala ainda está aberta.';sP=null;p.destroy();return pinta()}denovo()});
 p.on('open',()=>{if(!meuP())return;const c=p.connect('simdup-'+sala.toLowerCase(),{serialization:'json',reliable:false,metadata:{v:VER,nome:save.jog?.nome||''}});
  c.on('open',()=>{if(!meuP())return;clearTimeout(tm);sC=c;vivo=performance.now();ordemS=0;tentou=0;queda=0;sErr='';if(pausado==='rede')pausado='';soa('ok');pinta()});
  c.on('data',d=>{if(sC===c&&d)ouveA(d)});c.on('close',()=>{if(sC===c)caiu()})})}
function denovo(){sC=null;if(modo!=='conv')return;if(++tentou>6){if(!fase2){sErr='Não consegui ligar os dois aparelhos. Tentem no mesmo Wi-Fi: 4G ou rede de empresa pode bloquear.';try{sP?.destroy()}catch(e){}sP=null}return pinta()}pinta();setTimeout(()=>modo==='conv'&&!sC?.open&&ligaC(),1300)}
function caiu(){sC=null;prontos[1-eu]=false;if(fase2==='joga'||fase2==='conta'){queda=performance.now();if(manda())pausa('rede');else{pausado='rede';vai('pausa')}}if(modo==='conv'){tentou=0;denovo()}pinta()}
/* o que o convidado manda: a própria máquina e os botões */
function ouveC(d){vivo=performance.now();if(d.e){if(d.e==='horn')buz(1);else if(d.e==='fala')ev2('fala',1,{n:clamp(d.n|0,0,2)});else if(d.e==='pronto'){prontos[1]=!!d.v;pinta();juntos()}else if(d.e==='pausa')pausa(pausado?'':'menu');else if(d.e==='tchau')caiu();
  else if(d.e==='mundo')mandaMundo();else if(d.e==='acao')acao(1);else if(d.e==='pedestre'&&G){G.p=max(0,G.p-100);ev2('pedestre',1)}else if(d.e==='pt'&&G)G.p+=clamp(d.n|0,0,30);else if(d.e==='troca'&&J[1])J[1].est.t++;else if(d.e==='tromba'&&J[1]){J[0].est.b++;J[1].est.b++;J[0].F.v*=.35;J[0].shake=.22;ev2('tromba',1)}return}
 if(!(d.i>ouvi))return;ouvi=d.i;if(d.r!==rodada||!J[1])return;leRemoto(1,d);const c=J[1],q=d.dp;
 if(Array.isArray(q)&&q[0]>c.ds){c.ds=q[0];const p=P0[q[2]];if(p&&segura(p)!==J[0]&&(p.c===1||p.c===5)&&!p.on){c.car=null;p.qb=q[7]?1:0;if(q[1]!=='e'&&p.sb){p.sb.em=null;p.sb=null}if(q[1]==='c')p.pv2?desmonta():p.be?some(p):Object.assign(p,end(p.rua,p.pos,p.niv),{h:0});else{Object.assign(p,{x:+q[3]||0,y:+q[4]||0,z:+q[5]||0,h:+q[6]||0});if(q[1]==='e'&&p.be&&p.c===5){const k=TR.findIndex((t,i)=>t.s==='on'&&naCarreta(p.x,p.z,i));if(k>=0){Object.assign(p,{c:1,k,y:0,sp:[],direto:1});TR[k].o.push(p)}}if(q[1]==='e'&&TR[p.k].s==='on'&&TR[p.k].o.includes(p)&&naCarreta(p.x,p.z,p.k))como(1,()=>{dk=p.k;p.y=0;entregaR(p)});else if(q[1]==='g'&&p.c===5)como(1,()=>{p.sp=[...quadros(p),...direto(p)];largouD(p)})}}}
 const p=d.cr>=0?P0[d.cr]:null;if(!p){const s=c.car;c.car=null;if(s&&!s.on&&d.ds===c.ds){if(s.be)s.y=0;else if(s.c===1)for(const q of[s,s.em])if(q){q.sb=q.em=null;Object.assign(q,end(q.rua,q.pos,q.niv),{h:0})}}}else if((p.c===1||p.c===5)&&!p.on&&segura(p)!==J[0]&&d.ds===c.ds){c.car=p;const e=d.em>=0?P0[d.em]:null;if(e&&e!==p&&e.t===p.t&&e.c===1&&!e.on&&segura(e)!==J[0]){p.em=e;e.sb=p}else if(!e&&p.em){p.em.sb=null;p.em=null}}}
/* a pose de uma máquina, que cada lado manda ao outro */
const pose=c=>{const r=(v,k=1000)=>round((v||0)*k)/k,f=c.F;return{x:r(f.x),z:r(f.z),h:r(f.h),v:r(f.v),s:r(f.s),sl:r(f.sl),fh:r(f.fh),eq:c.eq,ab:r(c.abre,100),tc:r(c.troca,100),w:r(c.volA,100),dr:r(c.dr,100),jy:r(c.jy,100),cr:c.car?P0.indexOf(c.car):-1,em:c.car?.em?P0.indexOf(c.car.em):-1,pe:c.pe?[r(c.pe.x,100),r(c.pe.z,100),r(c.pe.h,100),r(c.pe.v,100),c.pe.cx]:0}};
function leRemoto(i,d){const f=(v,a=1e4)=>clamp(Number.isFinite(+v)?+v:0,-a,a);remoto={x:f(d.x,400),z:f(d.z,400),h:f(d.h),v:f(d.v,14),s:f(d.s,1.3),sl:f(d.sl,2),fh:clamp(f(d.fh),0,4),eq:d.eq?1:0,ab:f(d.ab,1),tc:f(d.tc,2),w:f(d.w,1),dr:f(d.dr,1),jy:f(d.jy,1),t:performance.now()};const c=J[i],q=d.pe;if(manda()){if(c.pe&&Array.isArray(q))c.pe.r=[f(q[0],400),f(q[1],400),f(q[2]),f(q[3],1)]}else if(Array.isArray(q)){c.pe=c.pe||{x:q[0],z:q[1],h:q[2],v:0,a:0,cx:-1};c.pe.r=q;c.pe.cx=q[4]}else c.pe=null}
/* o estoque inteiro, uma vez por partida, para os dois galpões ficarem iguais */
const mandaMundo=()=>G&&rede({k:'m',r:rodada,l:P0.filter(p=>!p.be).map(p=>[p.rua,p.pos,p.niv,p.t0])});
/* o que quem criou a sala manda: carretas, cargas fora do lugar, pontos e a própria máquina */
function estado(ja){const n=performance.now();if(!sC?.open||!ja&&n-tEnv<48)return;tEnv=n;const r=(v,k=100)=>round((v||0)*k)/k;
 rede({k:'s',i:++ordemS,f:fase2,r:rodada,pz:pausado,ct:cont,pr:prontos,nm:nomes,...(G?{t:r(G.t),p:G.p,cb:G.cb,ch:G.ch,pe:G.pe,c:TR.map(t=>[t.s,r(t.z),r(t.v),r(t.d),r(t.D),t.ok|0,t.o.map(p=>P0.indexOf(p)),t.q||[]]),of:orf.map(p=>P0.indexOf(p)),l:P0.map((p,i)=>p.c?[i,p.c,p.k|0,p.on|0,r(p.x),r(p.y),r(p.zc??p.z),r(p.h),p.t,p.sb?P0.indexOf(p.sb):-1,p.qb|0]:0).filter(Boolean),j:pose(J[0]),es:J.map(c=>c.est),ak:J[1].ds,es2:[G.on2,G.fl.length,r(G.trv)],pv:[G.pv.f,G.pv.par,G.pv.quer,G.pv.tem,G.pv.al,r(G.pv.vt),G.pv.filme,G.pv.src.map(p=>P0.indexOf(p)),r(G.pv.q)],eu2:J[1].pe?[r(J[1].pe.x),r(J[1].pe.z),r(J[1].pe.h),J[1].pe.cx]:0}:{}),e:evs.slice(-10)})}
function ouveA(d){vivo=performance.now();if(d.k==='cheia'||d.k==='ver'){sErr=d.k==='cheia'?'Essa sala já tem dois jogadores.':'Os dois aparelhos estão com versões diferentes. Feche e abra o jogo nos dois.';const p=sP;sP=sC=null;setTimeout(()=>p?.destroy(),300);return pinta()}
 if(d.k==='tchau'){sErr='Seu colega fechou a sala.';sC=null;try{sP?.destroy()}catch(e){}sP=null;fase2='';vai('sala');return}
 if(d.k==='m'){if(d.r===rodada&&mundoR===rodada)return;rodada=d.r;zera();tira();pals=d.l.map(q=>({...end(q[0],q[1],q[2]),t:q[3],t0:q[3],c:0,h:0}));poeBe();poePv();mundoR=rodada;evV=evV0;ouvi=0;acorda2();return}
 if(d.k!=='s'||!(d.i>ordemS))return;ordemS=d.i;
 if(d.t!==undefined&&(d.r!==mundoR)){const n=performance.now();if(n-pedM>600){pedM=n;evV0=d.e.length?d.e.at(-1).i:0;rede({e:'mundo'})}return}
 const f0=fase2,pz0=pausado,pr0=''+prontos+nomes;fase2=d.f;pausado=d.pz;cont=d.ct;prontos=d.pr;nomes=d.nm;
 if(d.t!==undefined){Object.assign(G,{t:d.t,p:d.p,cb:d.cb,ch:d.ch,pe:d.pe});const c=J[1],n=performance.now(),vi=new Set();let muda=0;leRemoto(0,d.j);J[0].car=d.j.cr>=0?P0[d.j.cr]:null;d.es.forEach((e,i)=>J[i].est=e);if(c.drop&&d.ak>=c.drop[0])c.drop=null;
  for(const q of d.l){const p=P0[q[0]];if(!p)continue;vi.add(p);p.c=q[1];p.k=q[2];if(p===c.car||p===c.car?.em||p.meu>n)continue;p.t=q[8];p.qb=q[10];{const b=q[9]>=0?P0[q[9]]:null;if(p.sb&&p.sb!==b&&p.sb.em===p)p.sb.em=null;p.sb=b;if(b)b.em=p}p.on=q[3];if(p!==J[0].car){if(!p.alvo||!p.on){p.x=q[4];p.y=q[5];p.z=q[6]}p.zc=p.be?undefined:q[6];p.h=q[7]}}
  [G.on2,G.nf,G.trv]=d.es2;{const V=G.pv,q=d.pv,f0=V.f;Object.assign(V,{f:q[0],par:q[1],quer:q[2],tem:q[3],al:q[4],vt:q[5],filme:q[6],src:q[7].map(i=>P0[i]||null),q:q[8]});if(f0!==V.f)muda=1;if(V.f===4&&V.p.x<900)V.p.th=PI;const m=d.eu2;if(m){if(!c.pe){c.pe={x:m[0],z:m[1],h:m[2],v:0,a:0,vx:0,vz:0};c.camP=null}c.pe.cx=m[3]}else if(c.pe){c.pe=null;c.camP=null}}
  for(const p of P0)if(p.c&&!vi.has(p)&&!(p.meu>n)){if(p===c.car){c.car=null;if(p.c===1)avisa('Essa já foi completada','f')}if(p.sb){p.sb.em=null;p.sb=null}if(p.em){p.em.sb=null;p.em=null}if(p.be){some(p);continue}Object.assign(p,end(p.rua,p.pos,p.niv),{h:0,c:0,on:0,t:p.t0,alvo:null,zc:undefined})}
  // os dois pegaram a mesma carga ao mesmo tempo: fica com quem criou a sala
  if(c.car&&(c.car===J[0].car||c.car.on)){if((c.neg=(c.neg||0)+1)>8)c.car=null}else c.neg=0;
  orf=d.of.map(i=>P0[i]);d.c.forEach((q,i)=>{const t=TR[i],s0=t.s;Object.assign(t,{s:q[0],v:q[2],d:q[3],D:q[4],ok:q[5],o:q[6].map(i=>P0[i]),q:q[7],vg:[0,8],ch:t.ch||[],pg:1,tipo:0});t.z=abs(t.z-q[1])>1.5?q[1]:lerp(t.z,q[1],.3);if(q[0]==='on')t.z=0;if(s0!==t.s)muda=1});if(muda)refaz()}
 for(const e of d.e)if(e.i>evV){evV=e.i;if(G)toca(e)}
 if(f0!==fase2||pz0!==pausado){if(fase2==='fim')mostraFim();else if(pausado)vai('pausa');else if(fase2==='joga'||fase2==='conta')vai('')}else if(pr0!==''+prontos+nomes)pinta()}
let pedM=0,evV0=0;
setInterval(()=>{if(modo!=='anf'&&modo!=='conv')return;const n=performance.now();if(sC?.open){if(modo==='anf')estado(n-tEnv>400);else if(document.hidden||!DU.on||fase2!=='joga')rede({i:0});if(n-vivo>5000){const c=sC;caiu();try{c.close()}catch(e){}}}if(pausado==='rede')pinta()},300);
document.addEventListener('visibilitychange',()=>{if(!DU.on||fase2!=='joga'||!document.hidden)return;if(manda())pausa(pausado||'menu');else rede({e:'pausa'})});
addEventListener('pagehide',()=>{if(modo==='anf')rede({k:'tchau'});else if(modo==='conv')rede({e:'tchau'})});

/* ===== Partida ===== */
function juntos(){if(modo==='anf'&&prontos[0]&&prontos[1]&&sC?.open)comeca()}
function comeca(){if(!manda()||fase2==='conta')return;audio();zera();rodada=rodada%9999+1;mundoR=rodada;prontos=[false,false];ouvi=-1;fase2='conta';cont=3;contU=0;acorda2();vai('');mandaMundo();estado(1)}
function acorda2(){if(!DU.on){eqAnt=eq0;camAnt=cam;instala()}DU.on=true;remoto=null;st='dupla';cam=0;document.body.classList.add('du');document.body.classList.toggle('duo',modo!=='coop');menu(false);$('top').hidden=true;$('duH').hidden=false;$('duH').className=modo==='coop'?'co':modo==='pc'?'pc':'';$('duFb').textContent=modo==='pc'?'Mandar':'Falar';$('duFo').hidden=true;try{arranca()}catch(e){}wake()}
let wl=null;async function wake(){try{if(!wl||wl.released)wl=await navigator.wakeLock?.request('screen')}catch(e){}}
function pausa(q){if(!manda()){rede({e:'pausa'});return}if(fase2!=='joga'&&fase2!=='conta')return;pausado=q;vai(q?'pausa':'');estado(1)}
function sai(){if(modo==='anf')rede({k:'tchau'});else if(modo==='conv')rede({e:'tchau'});const p=sP,c=[...CEL];sP=sC=null;setTimeout(()=>{try{p?.destroy()}catch(e){}},300);for(const s of c){if(s.c)try{s.c.send({fora:1})}catch(e){}const q=s.p;Object.assign(s,{p:null,c:null,on:false,cod:'',x:0,y:0,er:''});setTimeout(()=>{try{q?.destroy()}catch(e){}},300)}
 modo='';fase2='';pausado='';sErr='';sala='';const j=DU.on;DU.on=false;document.body.classList.remove('du','duo','pe');controle(save.ctl?1:0);$('duH').hidden=true;$('du').hidden=true;tela='';if(j){vez=-1;desinstala();eq0=save.eq=eqAnt;grava();cam=camAnt;VW=null;DU.bd=null;load(sel);st='menu';trZ=0;docks();camP=null;inicio();menu(true)}if(/^#sala=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
const igual=()=>{const c=J[eu];if(c&&modo!=='coop')c.orb=orb};
function passo(dt){
 if(fase2==='conta'&&manda()&&!pausado){contU+=dt;if(contU>=.8){contU=0;cont--;if(cont<=0){fase2='joga';ev2('chega',-1,{d:0});if(modo==='pc')avisa('O computador é a máquina azul','f')}else soa('tique')}}
 if(pausado)return;
 passoBe();passoPv();for(const c of J)if(local(c.i)){if(c.pe)andaPe(c,dt);else{anda1(c.i,dt);sacode(c,dt)}}else{segue(c,dt);const e=c.pe;if(e?.r){const x0=e.x,z0=e.z;e.x=damp(e.x,e.r[0],14,dt);e.z=damp(e.z,e.r[1],14,dt);e.h=wrap(e.h+wrap(e.r[2]-e.h)*(1-Math.exp(-14*dt)));e.v=damp(e.v,e.r[3],10,dt);e.a+=hypot(e.x-x0,e.z-z0)*3.1}}
 if(fase2==='joga'){if(manda())regras(dt);else{G.t=max(0,G.t-dt);TR.forEach((t,i)=>{andaCarreta(t,i,dt);if(t.s==='on')t.d-=dt})}
  const s=Math.ceil(G.t);if(s!==anteT){if(s<=10&&s>0)soa('tique');if(s===60&&anteT===61)avisa('Último minuto!','f');anteT=s}}}
function quadro(now,dt){if(!G||!J[1])return;igual();
 acum+=dt;let n=0;while(acum>1/60&&n++<6){passo(1/60);acum-=1/60}if(n>=6)acum=0;
 if(modo==='anf')estado();else if(modo==='conv'&&now-tEnv>45){tEnv=now;const c=J[eu];rede({i:++ouvi,r:rodada,...pose(c),ds:c.ds,dp:c.drop||0})}
 desenha2(now,dt);painel2();
 // as variáveis do motor ficam com a máquina mais acelerada, para o ronco do motor
 const c=modo==='coop'&&abs(J[1].F.v)>abs(J[0].F.v)?J[1]:J[eu];({F,acelr,canta,bomba,sway,dr,orb}=c);shake=0}

/* ===== Desenho: o mesmo da Ranqueada, uma vez por jogador ===== */
const sirM=new Mesh(b=>{b.cyl(0,.14,0,.18,.28,1,0xffffff,{n:14,m:2,r2:.13})});
const vistas=()=>modo!=='coop'?[[eu,null]]:W>=H?[[0,[0,0,W>>1,H]],[1,[W>>1,0,W-(W>>1),H]]]:[[0,[0,H>>1,W,H-(H>>1)]],[1,[0,0,W,H>>1]]];
function desenha2(now,dt){size();const k=clamp(acum*60,0,1),cru=J.map(c=>{const f=c.F,b=c.ant,o=[f.x,f.z,f.h,f.fh,c.car&&c.car.x,c.car&&c.car.z];if(b&&!pausado&&abs(f.x-b.x)+abs(f.z-b.z)<.6){f.x=lerp(b.x,f.x,k);f.z=lerp(b.z,f.z,k);f.h=b.h+wrap(f.h-b.h)*k;f.fh=lerp(b.fh,f.fh,k);if(c.car)for(const p of[c.car,c.car.em])if(p){p.x+=f.x-o[0];p.z+=f.z-o[1]}}return o}),q=innerWidth/W;
 for(const[i,vp]of vistas()){VW=vp;const o=J[1-i],s0=st;bota(i);DU.pint=hex(COR[i][0]);DU.i=i;const f0=fum,q0=quedas;fum=[...f0,...o.fum];quedas=[...q0,...(o.quedas||[])];if(vp)gl.enable(gl.DEPTH_TEST);
  st=pausado||J[i].pe?'pause':'play';const sh=shake;if(pausado)shake=0;draw(now,dt);shake=sh;fum=f0;quedas=q0;
  // endereços na borda e etiqueta das carretas
  const w=(vp?vp[2]:W)*q,h=(vp?vp[3]:H)*q,x=(vp?vp[0]:0)*q,y=vp?(H-vp[1]-vp[3])*q:0,el=BDX[i];el.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;const topo=y<5?(G.tp||54)+(innerHeight<=480?42:54):50;
  DU.bd={el,w,h,y0:topo+34};el.hidden=fase2!=='joga'||!!pausado;if(!el.hidden){if(!J[i].pe)borda();else el.textContent='';etiq(i,x,y,w,h,topo)}DU.bd=null;
  if(fase2==='joga'&&J[i].pe){J[i].g={t:dicaPe(i),k:'',g:0}}else if(fase2==='joga'){const c0=cur;if(!car&&!cur&&aim?.p)cur=aim.p;const g=guide();cur=c0;if(car?.c===5){g.t=naRack(car.x,car.z)?g.t:aim&&aim.gd&&noTopo()?'Agora baixe':alvoPv(car)>=0?'Leve para a montagem':(car.sp||[]).some(s=>s.tr!=null)?'A carreta pede esta! Leve direto ou guarde':(car.sp||[]).length?'Guarde num quadro laranja':'Quadros cheios: já já libera um';g.k=''}if(!car&&!g.t&&acaoDe(i)==='Descer'&&G.pv.f>1)g.t='Desça para '+(G.pv.f===3?'passar o filme':'bater o pallet')+tecA(i);J[i].g=g;J[i].nv=1+H3().reduce((b,v,k)=>abs(v-(F.fh-(car?.4:.055)))<abs(H3()[b]-(F.fh-(car?.4:.055)))?k:b,0)}else J[i].g={t:'',k:'',g:0};
  st=s0==='pause'||s0==='play'?'dupla':s0;tira()}VW=null;
 if(modo!=='coop')BDX[1-eu].hidden=true;
 J.forEach((c,i)=>{const o=cru[i];[c.F.x,c.F.z,c.F.h,c.F.fh]=o;if(c.car&&o[4]!=null){const a=o[4]-c.car.x,b=o[5]-c.car.z;for(const p of[c.car,c.car.em])if(p){p.x+=a;p.z+=b}}})}
/* a esteira e os quadros de guardar */
const estM=new Mesh(b=>{const Y=0xe0b81a,z0=15.2,z1=23.3,m=(z0+z1)/2,L=z1-z0;b.box(EX,.012,m,1.5,.024,L,0x2b3035);for(let i=0;i<36;i++)b.box(EX,.03,z0+.12+i*.225,1.36,.012,.17,i%2?0x7d878f:0x68727a);b.box(EX-.82,.16,m,.14,.32,L,Y);b.box(EX+.8,.02,m,.1,.04,L,Y);b.box(EX,.16,z1+.05,1.7,.32,.14,Y);
  b.box(EX,1.7,14.55,2.7,3.4,1.2,0x3f6f9f,{b:.06});b.box(EX,3.5,14.55,2.3,.3,1,0x2c4f73,{b:.05});b.box(EX,.95,15.17,1.6,1.8,.06,0x0d1114);for(let i=0;i<8;i++)b.box(EX-.7+i*.2,.95,15.21,.17,1.75,.03,i%2?0xd8a21c:0x23282c);
  b.box(EX,2.45,15.19,2.5,.75,.06,0x24282b);b.sign(EX,2.45,15.23,2.4,.64,135,0);
  b.box(-21.8,1.95,ZI-.52,4.5,1.25,.05,0x24282b);b.sign(-21.8,1.95,ZI-.55,4.3,1.08,138,PI);
  b.box(-21.3,.014,24.5,9.2,.01,2.1,0x6b7278,{m:9});
  for(const v of QV){for(const e of[-1,1]){b.box(v.x+e*.8,.02,v.z,.13,.014,1.74,0xff6a13,{m:9});b.box(v.x,.02,v.z+e*.8,1.74,.014,.13,0xff6a13,{m:9})}}});
/* caixas soltas, pallet pulverizado pronto e quem está a pé */
const CXM=[0x1d3f8f,0x00915a,0x16264f].map((cor,t)=>new Mesh(b=>{b.box(0,.15,0,.53,.3,.53,t===2?0x22376f:0xf1f3f2,{b:.012});b.box(0,.245,0,.538,.09,.538,t===2?0xf1f3f6:cor);for(const s of[-1,1])b.box(0,.12,s*.268,.26,.1,.006,t===2?0xf1f3f6:cor);b.box(0,.301,0,.1,.004,.532,0xc9a56e)})),
 estrM=new Mesh(estrado),filM=new Mesh(b=>{for(const a of[0,PI/2,PI,-PI/2])b.box(sin(a)*.572,0,cos(a)*.572,a%PI?.012:1.15,.062,a%PI?1.15:.012,0xe3f0f6,{m:4})}),rolM=new Mesh(b=>{b.cyl(0,0,0,.07,.5,1,0xdfeaf0,{n:16});b.cyl(0,0,0,.025,.62,1,0xb98d58,{n:10})});
const posC=i=>[(i%4%2?.275:-.275),.155+(i>>2)*.302,(i%4>1?.275:-.275)];
PAR.forEach(([a,c],k)=>{const f=[CXM[a],CXM[c]];palM[13+k]=new Mesh(b=>{estrado(b);for(let i=0;i<NC;i++){const[x,y,z]=posC(i),t=PAR[k][(i+(i>>2))%2],cor=[0x1d3f8f,0x00915a,0x16264f][t];b.box(x,y+.15,z,.53,.3,.53,t===2?0x22376f:0xf1f3f2,{b:.012});b.box(x,y+.245,z,.538,.09,.538,t===2?0xf1f3f6:cor)}for(let j=0;j<8;j++)for(const a of[0,PI/2,PI,-PI/2])b.box(sin(a)*.565,.2+j*.074,cos(a)*.565,a%PI?.01:1.14,.05,a%PI?1.14:.01,0xe3f0f6,{m:4})});HT[13+k]=.78;for(const P of PRODS)P[13+k]='Pulverizada'});
const pessoa2=(c,now)=>{const e=c.pe,B=mul(T(e.x,0,e.z),RY(e.h));pessoa(B,e.a,e.v,0,now,(m,M)=>put(m===jM.cabeca?opM.cabeca:m,M));if(e.cx>=0)put(CXM[PAR[G.pv.par][e.cx]],mul(B,T(0,.93,.42)));else if(G.pv.filme===c.i)put(rolM,mul(B,T(-.3,1.02,.3)))};
function montagem(now){const V=G.pv;for(const c of J)if(c.pe)pessoa2(c,now);if(!V.f)return;const O=[1,.55,.08,3],pi=.5+.5*sin(now/200);for(const i of[0,1])if(V.f===1||V.src[i]?.c===6)put(slotM,mul(T(SL[i].x,.03,SL[i].z),[1.3,0,0,0,0,1,0,0,0,0,1.3,0,0,0,0,1]),O);
 if(V.f<4){put(slotM,mul(T(MO.x,.03,MO.z),[1.35,0,0,0,0,1,0,0,0,0,1.35,0,0,0,0,1]),[.25,.95,.45,3]);put(estrM,T(MO.x,0,MO.z));V.al.forEach((k,i)=>{const[x,y,z]=posC(i);put(CXM[PAR[V.par][k]],T(MO.x+x,y,MO.z+z))});const n=min(8,V.vt/VT*8|0);for(let j=0;j<n;j++)put(filM,T(MO.x,.2+j*.074,MO.z))}
 const c=J[DU.i];if(c.pe&&V.f>1&&V.f<4){const y=1.15+pi*.12,m=(x,h,z)=>put(arrowM,mul(T(x,h+y*.5,z),mul(RY(now/600),[.5,0,0,0,0,.5,0,0,0,0,.5,0,0,0,0,1])));if(V.f===2){if(c.pe.cx>=0)m(MO.x,.9,MO.z);else[0,1].forEach(k=>V.src[k]?.c===6&&V.tem[k]<V.quer[k]&&m(SL[k].x,1.2,SL[k].z))}else if(V.filme!==c.i)m(MO.x,1,MO.z)}}
const tecA=i=>modo==='coop'?CEL[i].on?'':i?' (Enter)':' (E)':document.body.classList.contains('tec')?' (E)':'';
function dicaPe(i){const V=G.pv,e=J[i].pe,a=acaoDe(i),n=k=>NOMC[PAR[V.par][k]],t=a?a+tecA(i):'';if(e.cx>=0)return t||'Leve a caixa até o pallet do meio';if(V.filme===i)return'Dê a volta no pallet: '+V.vt.toFixed(1).replace('.',',')+' de '+VT+' voltas'+(V.vt>=1?'. Cortar antes deixa frouxo':'');
 if(V.f===1)return'Esperando os pallets chegarem';if(V.f===2)return a&&a!=='Subir'?t:'Busque: faltam '+[0,1].filter(k=>V.tem[k]<V.quer[k]).map(k=>V.quer[k]-V.tem[k]+' '+n(k)).join(' e ');if(V.f===3)return a&&a!=='Subir'?t:'Volte ao pallet e pegue o filme';return t||'Pronto! Volte para a sua máquina'}
function guardar(me,b,now){for(const s of car.sp||[]){if(s.tr!=null){const ok=aim&&aim.stk===s&&noTopo();put(slotM,T(s.x,.03,s.z),ok?[.1,.95,.4,3]:[1,1,1,2.9]);xray++;me(TX[s.tr],3.2,ZI+1.5,marM[car.bob],CV[s.tr],1.3);continue}const ok=aim&&aim.stk===s&&noTopo(),c=ok?[.1,.95,.4]:[1,.55,.08];put(palM[car.t],T(s.x,.01,s.z),[...c,2.36+.12*sin(now/200)]);xray++;me(s.x,.9,s.z,marM[car.bob],c,1.2)}}
/* entra na lista de desenho do motor: a máquina do outro, completa, e as sirenes da carreta que vai sair */
function outros(now){const c=J[1-DU.i],f=c.F,pin=hex(COR[c.i][0]),B=mul(T(f.x,.0035,f.z),mul(RY(f.h),mul(RZm(f.roll||0),RX(f.pit||0)))),pf=(m,M)=>list.push([m,M,[9,0,0,0],pin]),g0=giro,o0={...op},r=f.d||0;
 pf(flBody,B);pf(flTeto,B);giro=c.giro||0;Object.assign(op,c.op);if(!c.pe)operador(B,now,pf,false);giro=g0;Object.assign(op,o0);
 for(const s of[-1,1]){pf(flWF,mul(B,mul(T(s*.46,.34,0),RX(r/.34))));pf(flWR,mul(B,mul(T(s*.42,.27,-1.35),mul(RY(-f.s),RX(r/.27)))))}
 pf(flMast,B);pf(flMast2,mul(B,T(0,max(0,f.fh-1),0)));const M=mul(B,T(0,f.fh,0));if(c.eq){const kb=c.kBr||1,E=mul(M,mul(T(0,0,.55+.55*kb),mul([kb,0,0,0,0,1,0,0,0,0,kb,0,0,0,0,1],T(0,0,-1.1))));pf(flCl,M);for(const[m,k]of[[flCE,1],[flCD,-1]])pf(m,mul(E,mul(T(k*.36,.5-max(0,1-kb)*.55,.55),RY(k*c.abre*.2))))}else pf(flFork,M);
 put(estM,I4());montagem(now);if(G.on2){const n=manda()?G.fl.length:G.nf,k=G.trv>0||n>=N.cap?0:n>=3?1:2,on=k||now%300<150;put(sirM,T(EX+1,3.65,14.6),on?[...[[1,.1,.06],[1,.7,.08],[.1,.9,.35]][k],3]:[.2,.05,.04,3])}
 TR.forEach((t,i)=>{if(t.s==='on'&&t.d<N.aviso||t.s==='out'&&t.z<20){const on=now%360<180;for(const e of[-1,1])put(sirM,T(TX[i]+e*1.1,2.76,BZ+.4+t.z),(e>0)===on?[1,.12,.05,3]:[.25,.05,.03,3])}})}

/* ===== Telas e painel ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
body.du #top,body.du #bd,body.du #hint,body.du #cv,body.du #pop,body.du #evb,body.du #glow{display:none!important}body.du:not(.duo) #ctl{display:none!important}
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
.duC{flex:1 1 0;max-width:270px;min-width:0;height:54px;border-radius:14px;background:#ffffffeb;border-left:6px solid var(--c);display:flex;align-items:center;gap:4px;padding:0 6px 5px 5px;position:relative;overflow:hidden;font:600 12px/1.1 Saira,sans-serif}#duR{order:0!important}.duC{order:2}#duB{order:3}#duC2{flex:0 0 auto;padding:0 10px 4px 8px}#duC3{flex:0 1 auto;padding:0 10px 4px 8px}#duC2 b,#duC3 b{font:700 19px/1 "Saira Condensed",sans-serif}.duC i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--ok);transform-origin:left}.duC i.m{background:#e06a00}.duC i.r{background:#c8261c}.duC.r{animation:pul2 .5s infinite alternate}
.duC s{flex:0 1 40px;height:40px;min-width:0;border-radius:8px;background:#cfd9e0 center/cover no-repeat;position:relative;text-decoration:none}.duC s.b{border-radius:50%}.duC s.p{box-shadow:0 0 0 2.5px #ffc21a}.duC s q{quotes:none;position:absolute;left:-2px;top:-2px;min-width:16px;height:16px;padding:0 3px;border-radius:6px;background:#7a1fd1;color:#fff;font:700 13px/16px "Saira Condensed",sans-serif;text-align:center}.duC s.b.k:after{border-radius:50%}.duC s b,.duG s b{position:absolute;right:-1px;bottom:-1px;min-width:17px;height:17px;border-radius:6px;background:var(--ink);color:#fff;font:700 14px/17px "Saira Condensed",sans-serif;text-align:center}
.duG{position:absolute;left:0;top:0;border-radius:12px;background:#ffffffeb;border:3px solid var(--c);padding:4px 5px 9px;display:flex;gap:4px;align-items:center;overflow:hidden;will-change:transform;font:700 22px/1 "Saira Condensed",sans-serif;white-space:nowrap}.duG s{width:32px;height:32px;border-radius:7px;background:#cfd9e0 center/cover no-repeat;position:relative;text-decoration:none}.duG i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--ok);transform-origin:left}.duG i.m{background:#e06a00}.duG i.r{background:#ffd23d}
.duG.r{background:#c8261c;border-color:#fff;color:#fff;box-shadow:0 0 0 3px #c8261c}.duG.r em{font-style:normal;font-size:27px;padding:0 3px;animation:pul2 .4s infinite alternate}.duG.l{padding:7px 10px 11px}.duC u{flex:0 1 auto;min-width:0;height:29px;padding:0 5px;display:grid;place-items:center;border-radius:6px;background:var(--c);color:#fff;font:700 17px/1 "Saira Condensed",sans-serif;text-decoration:none}.duC u.b{border-radius:15px}.duC u.p{box-shadow:0 0 0 2.5px #ffc21a}.duC u.q{box-shadow:0 0 0 2.5px #2f7de0}.duC u.k{opacity:.32;text-decoration:line-through}.duC em{font:700 12px/1 "Saira Condensed",sans-serif;font-style:normal;background:#c8261c;color:#fff;border-radius:5px;padding:4px 5px;flex:none}.duC s.k:after{content:"";position:absolute;inset:0;border-radius:8px;background:#138a4ed9 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.500l4 4 8-9'/%3E%3C/svg%3E") center/70% no-repeat}
#duB{order:4;flex:none;width:44px;height:44px;margin-top:5px;border-radius:12px;background:#ffffffeb;display:grid;place-items:center;padding:0;pointer-events:auto}#duB svg{width:24px;fill:none;stroke:var(--ink);stroke-width:2.6;stroke-linecap:round}
.duA{position:absolute;left:0;right:0;top:25%;display:grid;justify-items:center;gap:3px}.duA div{font:700 33px/1.05 "Saira Condensed",sans-serif;color:#fff;-webkit-text-stroke:5px #1b2530;paint-order:stroke fill;text-align:center;padding:0 10px;animation:sobe 1.9s both}.duA .ok{color:#7dff9b}.duA .no{color:#ff8d7d}.duA .f{color:#ffd23d}
.duD{position:absolute;left:0;right:0;top:calc(72px + var(--st));display:grid;justify-items:center;font-weight:600;font-size:15px}.duD span{background:var(--ink);color:#fff;border-radius:11px;padding:5px 13px;border-bottom:4px solid var(--c);text-align:center;margin:0 10px}.duD span:empty{display:none}
#duH.co.la .v0{right:50%}#duH.co.la .v1{left:50%}#duH.co:not(.la) .v1.duD{top:calc(50% + 10px)}#duH.co:not(.la) .v1.duA{top:68%}#duH.co:not(.la) .v0.duA{top:20%}#duL{position:absolute;background:var(--ink);display:none}#duH.co #duL{display:block;left:0;right:0;top:50%;height:6px;margin-top:-3px}#duH.co.la #duL{left:50%;right:auto;top:0;bottom:0;height:auto;width:6px;margin:0 0 0 -3px}
#duN{position:absolute;inset:0;display:grid;place-items:center;font:700 150px/1 "Saira Condensed",sans-serif;color:#fff;-webkit-text-stroke:12px #1b2530;paint-order:stroke fill}#duF{position:absolute;right:calc(10px + var(--sr));top:calc(112px + var(--st));display:grid;gap:6px;justify-items:end}#duF button{pointer-events:auto;min-height:44px;padding:0 14px;border-radius:12px;background:#ffd23d;font-size:17px}#duH.co #duF{display:none}#duH.pc #duF{top:auto;right:auto;left:calc(16px + var(--sl));bottom:calc(182px + var(--sb));justify-items:start}#duH.pc #duFo{order:-1}#duF #duRt{background:#ffffffeb}@media(max-height:480px){#duH.pc #duFo{position:absolute;left:100%;bottom:0;margin-left:7px;grid-template-columns:1fr 1fr;width:max-content}}
#duAc{position:absolute;right:calc(16px + var(--sr));bottom:calc(270px + var(--sb));min-height:60px;padding:0 22px;border-radius:16px;background:#7a1fd1;color:#fff;font-size:23px;pointer-events:auto;box-shadow:0 4px 0 #4d1286}#duAc:active{transform:translateY(3px);box-shadow:none}#duH.co #duAc,body.tec #duAc{display:none}body.pe #ped,body.pe #gar,body.pe #vol,body.pe #zona{display:none!important}body.pe #joy{display:block!important}body.pe #duAc{bottom:calc(34px + var(--sb));min-height:96px;min-width:150px;font-size:27px}@media(max-height:480px){#duAc{bottom:calc(118px + var(--sb));right:calc(190px + var(--sr))}body.pe #duAc{right:calc(16px + var(--sr))}}
@media(max-width:480px){#duT{flex-wrap:wrap}#duR{order:0;flex:1 0 calc(100% - 60px);justify-content:space-between;height:46px}#duR span{display:flex;align-items:baseline;gap:9px;font-size:27px}#duR em{font-size:17px}#duB{order:1;margin:1px 0 0}.duC{order:2!important;flex:1 1 40%;max-width:none;border-left-width:5px;height:50px}.duD{top:calc(16px + var(--tp,102px) + var(--st))}#duF{top:calc(56px + var(--tp,102px) + var(--st))}}@media(max-height:480px){#duT{top:calc(5px + var(--st))}.duD{top:calc(64px + var(--st));font-size:13.5px}#duF{top:calc(66px + var(--st))}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="duH" hidden><div id="duE"><div class="bdx" id="bdx0"></div><div class="bdx" id="bdx1"></div></div><div id="duL"></div><div id="duT"><div class="duC" id="duC0" style="--c:${CTH[0]}"></div><div id="duR"><b id="duS"></b><span><b id="duP"></b><em id="duX"></em></span></div><div class="duC" id="duC1" style="--c:${CTH[1]}"></div><div class="duC" id="duC2" style="--c:#ff6a13" hidden></div><div class="duC" id="duC3" style="--c:#7a1fd1" hidden></div><button id="duB" aria-label="Pausar"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button></div>
<button id="duAc" hidden></button><div class="duD v0" style="--c:${COR[0][2]}"><span id="duD0"></span></div><div class="duD v1" style="--c:${COR[1][2]}"><span id="duD1"></span></div><div class="duA" id="duM" aria-live="polite"></div><div class="duA v0" id="duM0"></div><div class="duA v1" id="duM1"></div><div id="duN" hidden></div><div id="duF"><button id="duRt">Rota</button><button id="duFb">Falar</button><div id="duFo" style="display:grid;gap:6px" hidden></div></div></div><div id="du" role="dialog" aria-label="Modo dupla" hidden><div></div></div>`);
$('duFb').onclick=()=>{const o=$('duFo'),pc=modo==='pc';if(!o.hidden){o.hidden=true;return}o.textContent='';(pc?ORD.map(q=>q[0]):FRASES).forEach((f,i)=>{if(pc&&(i===2&&!G.on2||i===3&&!(G.pv.f>0&&G.pv.f<4)))return;const b=document.createElement('button');b.textContent=f;b.onclick=()=>{pc?manda1(i):fala(i);o.hidden=true};o.append(b)});o.hidden=false};$('duB').onclick=()=>pausa('menu');$('duRt').onclick=()=>pedeR();$('duAc').onclick=()=>acao(eu);
addEventListener('keydown',e=>{if(!DU.on||e.repeat||e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();if(/^arrow| /.test(k))e.preventDefault();if(k==='escape'||k==='p')pausa(pausado?'':'menu');if(fase2==='joga'){if(k==='h'||k===' ')buz(eu);if(k==='g')pedeR();if(k==='m'&&modo==='coop')buz(1);if(k==='e')acao(eu);if(k==='enter'&&modo==='coop')acao(1);if(modo==='pc'){if('1234'.includes(k))manda1(k-1)}else if(modo!=='coop'&&'123'.includes(k))fala(k-1)}});
$('zona').addEventListener('pointerup',()=>{if(DU.on&&modo!=='coop'&&volT&&performance.now()-volT<220&&!inp.x)rodaBuz()},true);let ubz=0;const rodaBuz=()=>{const n=performance.now();if(n-ubz>250){ubz=n;buz(eu)}};
const BDX=[$('bdx0'),$('bdx1')];
const muda=(e,k,f)=>{if(e.k_!==k){e.k_=k;f(e)}};
/* com duas carretas, a prioridade é a que sai primeiro */
const prim=()=>{const a=TR.map((t,i)=>[t,i]).filter(([t])=>t.s==='on').sort((a,b)=>a[0].d-b[0].d);return a.length>1?a[0][1]:-1};
/* etiqueta em cima de cada carreta: quantas faltam e quanto tempo tem. Perto de sair fica vermelha, conta os segundos e gruda na borda se estiver fora da tela */
const ET=[0,1].map(()=>TX.map((_,k)=>{const e=document.createElement('div');e.className='duG';e.hidden=true;e.style.setProperty('--c',CTH[k]);$('duE').append(e);return e}));
function etiq(j,X,Y,w,h,alto){const m=VPc;TX.forEach((x,k)=>{const e=ET[j][k],t=TR[k],on=t.s==='on',r=on&&t.d<N.aviso,sai=t.s==='out'&&t.z<16;if(!on&&!sai){e.hidden=true;return}
  const p=[x,3.5,ZI+1.4+min(t.z,16)],v=i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i],q=v(3),k1=max(.01,abs(q));let sx=(v(0)/k1*.5+.5)*w,sy=(.5-v(1)/k1*.5)*h;if(q<0){sx=w-sx;sy=h}
  const fora=q<0||sx<10||sx>w-10||sy<0||sy>h-10;if(fora&&!r){e.hidden=true;return}e.hidden=false;const f=restam(t);
  muda(e,t.s+t.ok+f+(r?Math.ceil(max(0,t.d)):''),()=>e.innerHTML=sai?t.ok?'Completa!':'Foi embora!':r?`<em>${Math.ceil(max(0,t.d))}</em>Carreta ${k+1} sai já!<i></i>`:f?`${f===1?'Falta':'Faltam'} ${f}<i></i>`:'Dê ré para liberar<i></i>');
  const i=e.querySelector('i');if(i){const a=clamp(t.d/t.D,0,1);i.style.transform=`scaleX(${a.toFixed(3)})`;i.className=r?'r':a<.45?'m':''}e.className='duG l'+(r||sai&&!t.ok?' r':'');
  const ew=e.offsetWidth||90,eh=44;e.style.transform=`translate(${(X+clamp(sx-ew/2,6,w-ew-6)).toFixed(1)}px,${(Y+clamp(sy-eh,alto,h*(modo==='coop'?.9:.55)-eh)).toFixed(1)}px)`})}
function painel2(){const la=innerWidth>=innerHeight,on=fase2==='joga'&&!pausado;$('duH').classList.toggle('la',la);set('duS',fmt(Math.ceil(G.t)));set('duP',mil(G.p));set('duX','combo x'+G.cb);$('duR').className=G.t<=20&&fase2==='joga'?'f':'';const pr=prim();
 TR.forEach((t,k)=>{const b=$('duC'+k),o=t.s==='on',r=o?clamp(t.d/t.D,0,1):1,u=o&&t.d<N.aviso,um=N.tempo-G.t<N.segunda;b.hidden=um&&t.s==='off';const Q=(t.q||[]).map(l=>[l[0],max(0,l[1]-feitas2(t,l[0])),naMao(t,l[0])]).sort((a,b)=>ehB(a[0])-ehB(b[0]));muda(b,JSON.stringify([t.s,t.ok,pr===k,Q]),()=>{b.innerHTML=t.s==='off'?'<span>Vem outra</span>':t.s==='out'?`<span>${t.ok?'Completa!':'Foi embora'}</span>`:(pr===k?'<em>1º</em>':'')+Q.map(([p,n,m])=>`<s class="${ehB(p)?'b ':''}${n?m?'p':'':'k'}" style="background-image:url(${FOTO[p]||''})" aria-label="${nomeP(p)}, ${n?'faltam '+n:'completo'}">${p>12?'<q>Misto</q>':p===6||p===10?'<q>P</q>':p===7||p===8?'<q>G</q>':p===9?'<q>!</q>':''}${n?`<b>${n}</b>`:''}</s>`).join('')+'<i></i>'});
  const i=b.querySelector('i');if(i){i.style.transform=`scaleX(${r.toFixed(3)})`;const kc=u?'r':r<.45?'m':'';if(i.className!==kc)i.className=kc}const kc='duC'+(u?' r':'');if(b.className!==kc)b.className=kc});
 {const b=$('duC2'),n=G.trv>0?N.cap:manda()?G.fl.length:G.nf|0,u=n>=N.cap-1;b.hidden=!G.on2;muda(b,n+'|'+(G.trv>0),()=>b.innerHTML=`<b>${G.trv>0?'Esteira travada':'Esteira '+n+'/'+N.cap}</b><i style="transform:scaleX(${n/N.cap})" class="${u?'r':n>2?'m':''}"></i>`);b.className='duC'+(u?' r':'')}
 {const b=$('duC3'),V=G.pv,n=k=>NOMC[PAR[V.par][k]];b.hidden=!V.f;if(V.f)muda(b,JSON.stringify([V.f,V.tem,V.src.map(p=>p&&p.c),V.vt*10|0]),()=>b.innerHTML='<b>'+(V.f===1?'Pulverizada: tragam '+V.src.filter(p=>p&&p.c===5).map(p=>p.a).join(' e '):V.f===2?[0,1].map(k=>n(k)+' '+V.tem[k]+'/'+V.quer[k]).join(' · '):V.f===3?'Filme '+V.vt.toFixed(1).replace('.',',')+'/'+VT:'Levem a pulverizada')+'</b><i style="background:#7a1fd1;transform:scaleX('+(V.f===2?V.al.length/NC:V.f===3?V.vt/VT:V.f===4?1:0)+')"></i>');const h=$('duT').offsetHeight;if(h!==G.tp){G.tp=h;$('duH').style.setProperty('--tp',h+'px')}}
 if(modo!=='coop'){const a=on?acaoDe(eu):'',b=$('duAc'),pe=!!J[eu].pe;b.hidden=!a;if(a&&b.textContent!==a)b.textContent=a;if(document.body.classList.contains('pe')!==pe){document.body.classList.toggle('pe',pe);$('joy').toggleAttribute('hidden',!pe&&!save.ctl);stops.forEach(f=>f())}}
 for(const i of[0,1]){const e=$('duD'+i),g=on&&eMeu(i)?J[i].g:null;set('duD'+i,g?g.t:'');e.className=g&&g.k||''}
 if(!on)for(const a of ET)for(const e of a)e.hidden=true;
 if(modo!=='coop'){const c=J[eu],g=on?c.g.g:0;set('gn',String(c.nv||1));$('gu').className=(g>0?'on ':'')+(c.ld>0?'p':'');$('gd').className=(g<0?'on ':'')+(c.ld<0?'p':'')}
 const n=$('duN');n.hidden=fase2!=='conta'||!!pausado;if(!n.hidden&&n.textContent!==String(cont))n.textContent=cont;$('vg').setAttribute('transform',`rotate(${(volA*140).toFixed(0)})`)}

function vai(t){tela=t;pinta()}
const jog=(i,s)=>`<div style="--c:${COR[i][2]}"><b>${esc(nomes[i])}</b><span class="${s==='Pronto'?'s':''}">${s}</span></div>`;
function pinta(){const D=$('du'),B=D.firstElementChild;D.hidden=!tela;if(!tela){D.u='';return}let h='';
 if(tela==='inicio')h=`<h2>Jogar em dupla</h2><p>Duas máquinas no galpão da Ranqueada, abastecendo as carretas antes que elas saiam. Começa devagar, com uma por vez. Depois entram a esteira da produção, a carga pulverizada e, no fim, duas carretas juntas.</p><button class="op" data-a="coop"><b>Dupla co-op</b>Os dois no mesmo lugar. Uma tela dividida no PC ou na TV e cada celular vira um controle.</button><button class="op" data-a="online"><b>Dupla online</b>Cada um na sua tela, perto ou longe. Entre por QR code, código ou link.</button><button class="op" data-a="pc"><b>Dupla com o computador</b>Sozinho? O computador dirige a outra máquina e ajuda em todas as tarefas.</button><button class="bs" data-a="sai">Voltar</button>`;
 else if(tela==='coop'){const t=CEL.every(c=>c.on);h=`<h2>Dupla co-op</h2><p>No app do jogo, toque em <b>Usar como controle</b> e leia o seu QR code. Também funciona pela câmera do celular. ${toque()&&min(innerWidth,innerHeight)<600?'<span class="er">Melhor abrir esta tela no PC ou na TV.</span>':'Deixem os celulares no mesmo Wi-Fi do PC.'}</p><div class="qs">${CEL.map((c,i)=>`<div class="q" style="--c:${COR[i][2]}"><b>Jogador ${i+1}</b><div class="c ${c.on?'on':''}">${c.on?'Conectado':c.er?'Sem conexão':c.cod?qr((/^(localhost|127\.0\.0\.1|wilrehder\.github\.io)$/.test(location.hostname)?new URL('controle.html',location.href).href.split('#')[0]:SITE+'controle.html')+'#'+c.cod):'Preparando'}</div>${c.on?'Máquina '+COR[i][1]:i?'Teclado: setas, O sobe, L desce, Enter age':'Teclado: WASD, R sobe, F desce, E age'}${!c.on&&c.cod?`<br>Código: <strong>${c.cod}</strong>`:''}</div>`).join('')}</div>${CEL.some(c=>c.er)?`<p class="er">${NET()} No teclado já dá para jogar.</p>`:''}<button class="go ${t?'ok':''}" data-a="comeca">${t?'Começar':CEL.some(c=>c.on)?'Começar, um no teclado':'Começar no teclado'}</button><button class="bs" data-a="sai">Voltar</button>`}
 else if(tela==='online')h=`<h2>Dupla online</h2><p>Um cria a sala e chama o outro.</p><button class="go" data-a="cria" style="margin-bottom:20px">Criar sala</button><p style="margin-bottom:6px;font-weight:600">Recebeu um código?</p><div class="en"><input id="duI" maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Código da sala" placeholder="K7P4"><button data-a="entra">Entrar</button></div>${sErr?`<p class="er" role="alert">${sErr}</p>`:''}<button class="bs" data-a="sai">Voltar</button>`;
 else if(tela==='sala'){const li=!!sC?.open;h=`<h2>${li?'Sala '+sala:modo==='anf'?'Chame sua dupla':'Entrando na sala '+sala}</h2>`;
  if(sErr)h+=`<p class="er" role="alert">${sErr}</p><button class="go" data-a="online">Tentar de novo</button>`;
  else if(!li&&modo==='anf')h+=sala?`<div class="sl"><div class="c">${qr(linkSala())}</div><div>Código<div class="cd">${sala}</div>De perto, leia o QR code. De longe, mande o convite.</div></div><button class="go" data-a="convida">Mandar convite</button><p id="duK" style="margin:10px 0 0;text-align:center" role="status">Esperando alguém entrar</p>`:'<p>Preparando a sala.</p>';
  else if(!li)h+=`<p>${tentou?'Ainda tentando ligar os dois aparelhos.':'Procurando a sala.'}</p>`;
  else h+=`<div class="js">${jog(0,prontos[0]?'Pronto':'Esperando')}${jog(1,prontos[1]?'Pronto':'Esperando')}</div><button class="go ${prontos[eu]?'ok':''}" data-a="pronto">${prontos[eu]?'Pronto! Esperando o outro':'Estou pronto'}</button>`;h+='<button class="bs" data-a="sai">Sair</button>'}
 else if(tela==='pausa'){const r=pausado==='rede',c=pausado.startsWith('cel')?+pausado[3]:-1,s=r?max(0,20-(performance.now()-queda)/1000|0):0;
  h=`<h2>${r?'A conexão caiu':c>=0?'Celular do Jogador '+(c+1)+' caiu':'Pausa'}</h2><p>${r?s?`Esperando ${esc(nomes[1-eu])} voltar: ${s} s. A partida continua de onde parou.`:`${esc(nomes[1-eu])} ainda não voltou. ${modo==='anf'?'Sala '+sala+'.':''}`:c>=0?'Volte para a página do controle nesse celular. O jogo está esperando.':modo==='pc'?'O tempo está parado.':'O tempo está parado para os dois.'}</p>${r?'':`<button class="go" data-a="volta">${c>=0?'Continuar no teclado':'Continuar'}</button>`}<button class="bs" data-a="sai">Sair da partida</button>`}
 else if(tela==='fim'){const n=N.estrelas.filter(v=>G.p>=v).length,k=modo==='conv'?'conv':'',ks=modo==='pc'?'dupc':'du',rec=(save[ks]|0)<G.p;if(D.fimR!==rodada){D.fimR=rodada;D.rec=rec;if(rec){save[ks]=G.p;grava()}}
  const l=(t,c)=>`<tr><td>${t}</td>${J.map(p=>`<td>${p.est[c]}</td>`).join('')}</tr>`;h=`<h2>${['Foi quase','Boa, dupla!','Dupla afiada!','Dupla perfeita!'][n]}</h2>${stars(n)}<div class="pt">${mil(G.p)}<small>pontos</small></div><p>${D.rec?'Novo recorde! ':''}${G.ch} ${G.ch===1?'carreta cheia':'carretas cheias'}, ${G.pe} ${G.pe===1?'perdida':'perdidas'}.${n<3?` Próxima estrela com ${mil(N.estrelas[n])}.`:''}</p><table><tr><td></td>${J.map((p,i)=>`<th style="--c:${COR[i][2]}">${esc(nomes[i])}</th>`).join('')}</tr>${l('Carregou','c')}${l('Guardou da esteira','g')}${l('Trocou equipamento','t')}${l('Buzinou','h')}${l('Trombadas','b')}</table>${modo==='coop'||modo==='pc'?'<button class="go" data-a="comeca">Jogar de novo</button>':`<button class="go ${prontos[eu]?'ok':''}" data-a="pronto">${prontos[eu]?'Pronto! Esperando o outro':prontos[1-eu]?'Jogar de novo, seu colega quer':'Jogar de novo'}</button>`}<button class="bs" data-a="sai">Sair</button>`}
 if(D.u===h)return;const v=$('duI')?.value;D.u=h;B.className=tela==='coop'?'lg':'';B.innerHTML=h;if(v&&$('duI'))$('duI').value=v}
function mostraFim(){prontos=[false,false];vai('fim');estado(1)}
$('du').addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;audio();
 if(a==='sai')sai();else if(a==='coop'){modo='coop';eu=0;nomes=['Jogador 1','Jogador 2'];vai('coop');CEL.forEach(abreCel)}else if(a==='pc'){modo='pc';eu=0;nomes=['Você','Computador'];comeca()}else if(a==='online'){const p=sP;sP=sC=null;try{p?.destroy()}catch(x){}if(modo)sErr='';modo='';if(DU.on)sai();vai('online')}
 else if(a==='cria')criaSala();else if(a==='entra')entraSala($('duI').value);else if(a==='comeca')comeca();else if(a==='volta')pausa('');
 else if(a==='pronto'){prontos[eu]=!prontos[eu];if(manda()){estado(1);juntos()}else rede({e:'pronto',v:prontos[eu]});if(tela)pinta()}
 else if(a==='convida'){const t='Bora jogar empilhadeira em dupla? Entra na minha sala, código '+sala+':',u=linkSala();const cp=()=>navigator.clipboard?.writeText(t+' '+u).then(()=>{$('duK').textContent='Convite copiado. Cole no WhatsApp.'},()=>{$('duK').textContent='Mande este código: '+sala});navigator.share?navigator.share({text:t,url:u}).catch(x=>{if(x.name!=='AbortError')cp()}):cp()}});
$('du').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='duI')entraSala(e.target.value)});
const abre2=()=>{audio();sErr='';vai('inicio')};
const pedeR=()=>{const c=J[eu];if(modo!=='coop'&&c&&fase2==='joga')c.gps=c.gps>0?0:8};
/* etiquetas na borda: uma por produto, a mais perto */
const curto=p=>nomeP(p.t),unicos=L=>{const d=a=>hypot(a.q[0]-F.x,a.q[2]-F.z);return[...L].sort((a,b)=>d(a)-d(b)).filter((a,i,A)=>A.findIndex(b=>b.t===a.t&&b.c===a.c)===i)};
DU={on:false,npc:()=>euIA(vez),curto,unicos,quadro,outros,guardar,aPe:i=>!!J[i]?.pe,acao,acaoDe,pint:null,bd:null,i:0,get v(){return{modo,fase:fase2,J,G,TR,tela,pausado,sala,CEL,nomes,prontos,rodada,P0,remoto,sErr,orf,repo,B}},entraSala,criaSala,N,comeca};
$('bD').onclick=abre2;$('bD').hidden=mode!=='new'||st==='order';
/* link do convite: já abre na sala. O toque em "Estou pronto" libera o som */
const conv=()=>{const m=location.hash.match(/^#sala=([A-Za-z0-9]{4})$/);if(m&&!modo)entraSala(m[1])};conv();addEventListener('hashchange',conv);
})();
