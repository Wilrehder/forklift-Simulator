/* ===== Usar este aparelho como controle =====
   Abre a câmera dentro do próprio app, lê o QR code do PC ou da TV e vira o controle, sem passar pelo navegador.
   Também lê o QR code da sala da dupla online. Só aceita os códigos deste jogo: nunca abre outro endereço. */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#lc{position:fixed;inset:0;z-index:6;background:#0f171e;color:#fff;display:grid;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center;gap:14px;padding:calc(18px + var(--st)) calc(18px + var(--sr)) calc(18px + var(--sb)) calc(18px + var(--sl));text-align:center;overflow:auto}#lc h2{font-size:33px;line-height:1.05;margin:0 0 4px}#lc p{margin:0;font-size:16px}
#lcV{position:relative;width:min(100%,58vh);aspect-ratio:1;align-self:center;border-radius:24px;overflow:hidden;background:#1f2b36;display:grid;place-items:center}#lcV video{position:absolute;width:100%;height:100%;object-fit:cover}#lcV i{position:absolute;inset:11%;border-radius:20px;border:5px solid #ff8412;box-shadow:0 0 0 200px #0f171e66}#lcV.ok i{border-color:#2fd07a}#lcV span{position:relative;padding:20px;font-size:16px}
#lcF{width:100%;max-width:440px}#lcF form{display:flex;gap:8px;margin:6px 0 10px}#lcF input{flex:1;min-width:0;height:52px;border:0;border-radius:13px;text-align:center;font:700 25px "Saira Condensed",sans-serif;letter-spacing:.08em;color:var(--ink);background:#fff;-webkit-user-select:text;user-select:text;touch-action:manipulation}#lcF form button{padding:0 20px;border-radius:13px;background:var(--or);color:#1b1206;font-size:21px}#lcF .bs{margin:0;background:#2b3844;color:#fff}#lcF label{font-size:15px}
@media(max-height:480px){#lc{grid-template:auto 1fr/auto 1fr;gap:8px 22px;text-align:left}#lcV{grid-row:1/3;width:min(80vh,46vw)}#lcF{align-self:end}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="lc" role="dialog" aria-labelledby="lcT" hidden><div><h2 id="lcT">Usar como controle</h2><p id="lcP" role="status"></p></div><div id="lcV"><span id="lcS"></span><video id="lcC" muted playsinline autoplay></video><i></i></div><div id="lcF"><label for="lcI">Sem câmera? Digite o código que aparece embaixo do QR code</label><form><input id="lcI" maxlength="9" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false"><button>Entrar</button></form><button class="bs" id="lcX">Voltar</button></div></div>`);
const LJ=['https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://unpkg.com/jsqr@1.4.0/dist/jsQR.js'],v=$('lcC'),cn=document.createElement('canvas');let fluxo=null,vez=0,det=null;
const carregaL=(i=0)=>window.jsQR?Promise.resolve():new Promise((s,e)=>{const t=document.createElement('script');t.src=LJ[i];t.onload=s;t.onerror=()=>i+1<LJ.length?carregaL(i+1).then(s,e):e();document.head.append(t)});
/* texto lido -> para onde ir */
const alvo=t=>{t=String(t).trim();let m=t.match(/\/controle\.html#([a-z0-9]{8})$/)||t.replace(/[\s-]/g,'').toLowerCase().match(/^([a-z0-9]{8})$/);if(m)return{c:m[1]};m=t.match(/#sala=([A-Za-z0-9]{4})$/)||t.match(/^([A-Za-z0-9]{4})$/);return m?{s:m[1].toUpperCase()}:null};
function vaiPara(a){vez++;$('lcV').className='ok';$('lcP').textContent='Achei! Abrindo.';try{navigator.vibrate?.(60)}catch(e){}setTimeout(()=>{fecha();if(a.c)location.href='controle.html#'+a.c;else location.hash='sala='+a.s},250)}
function para(){vez++;fluxo?.getTracks().forEach(t=>t.stop());fluxo=null;v.srcObject=null}
function fecha(){para();$('lc').hidden=true;if(location.hash==='#ler')history.replaceState(null,'',location.pathname+location.search)}
const semCam=t=>{$('lcS').textContent=t;$('lcP').textContent='Use o código embaixo do QR code.'};
async function abre(){$('lc').hidden=false;$('lcV').className='';$('lcI').value='';$('lcS').textContent='Abrindo a câmera';$('lcP').textContent='Aponte para o QR code que está no PC ou na TV.';para();const eu=vez;
 if(!navigator.mediaDevices?.getUserMedia)return semCam('Este aparelho não deixou usar a câmera aqui.');
 let f;try{f=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:1280}}})}catch(e){if(eu!==vez)return;return semCam(e.name==='NotAllowedError'?'A câmera está bloqueada para o jogo. Libere nos ajustes do celular e tente de novo.':'Não consegui abrir a câmera.')}
 if(eu!==vez||$('lc').hidden)return f.getTracks().forEach(t=>t.stop());fluxo=f;v.srcObject=f;try{await v.play()}catch(e){}
 det=null;try{if('BarcodeDetector'in window&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code'))det=new BarcodeDetector({formats:['qr_code']})}catch(e){}
 if(!det)try{await carregaL()}catch(e){if(eu===vez)semCam('Não consegui preparar a leitura. Confira a internet.');return}
 if(eu===vez)olha(eu)}
/* lê o quadrado do meio da imagem, umas 8 vezes por segundo, alternando perto e longe */
let zoom=0;async function olha(eu){if(eu!==vez)return;const w=v.videoWidth,h=v.videoHeight;let t='';
 if(w&&h&&v.readyState>1){zoom^=1;const l=Math.min(w,h)*(zoom?.6:1),n=Math.min(640,l|0);cn.width=cn.height=n;const c=cn.getContext('2d',{willReadFrequently:true});c.drawImage(v,(w-l)/2,(h-l)/2,l,l,0,0,n,n);
  try{if(det)t=(await det.detect(cn))[0]?.rawValue||'';else{const d=c.getImageData(0,0,n,n);t=window.jsQR(d.data,n,n,{inversionAttempts:'dontInvert'})?.data||''}}catch(e){}}
 if(eu!==vez)return;if(t){const a=alvo(t);if(a)return vaiPara(a);$('lcP').textContent='Esse QR code não é do jogo. No PC ou na TV, abra Jogar em dupla ou Usar o celular como controle.'}
 setTimeout(()=>olha(eu),110)}
$('lcX').onclick=fecha;$('lcF').querySelector('form').onsubmit=e=>{e.preventDefault();$('lcI').blur();const a=alvo($('lcI').value);a?vaiPara(a):$('lcP').textContent='Confira o código: ele tem 8 letras ou números, ou 4 se for de uma sala.'};
document.addEventListener('visibilitychange',()=>{if($('lc').hidden)return;if(document.hidden)para();else abre()});
$('bR').onclick=()=>{audio();abre()};const ler=()=>{if(location.hash==='#ler')abre()};ler();addEventListener('hashchange',ler);
})();
