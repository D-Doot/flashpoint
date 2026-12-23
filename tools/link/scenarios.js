const fplMark=(g,l)=>{g.ls=l.s;g.ln=l.n;g.lr=g.round;saveGame()};
const fplDrop=()=>{const d=$('#dlg');if(d.open)d.close();const a=$('#achv');if(a){a.remove();document.body.classList.remove('achon')}};
const fplNew0=newGame;
// bring this game and the shared record into step, whichever of the two moved
function fplSync(){const l=fplGet(),g=S.game;if(!l.on||!g||!BUILT.length)return;
 if(g.ls!==l.s){g.round=l.r;fplMark(g,l)}
 else if(g.ln!==l.n){fplDrop();if(byId(g.sid)){fplNew0(g.sid);S.game.round=l.r}fplMark(S.game,l)}
 else if(g.round!==g.lr){l.r=g.round;fplSet(l);fplMark(g,l)}
 else if(l.r!==g.lr){fplDrop();g.round=l.r;g.first=null;S.rollLast.W=S.rollLast.I='';logG('Round '+l.r+' begins (from the fireteam)');fplMark(g,l)}}
newGame=function(id){const l=fplGet(),had=S.game;fplNew0(id);if(!l.on)return;
 // the first game joins the fireteam's round; a restart is a new game for both
 if(had){l.n=Date.now();l.r=1;fplSet(l)}S.game.round=l.r;fplMark(S.game,l)};
function fplOn(r){fplSet({on:true,s:Date.now(),n:0,r});fplSync();render();toast('Linked to the fireteam on round '+r)}
function fplToggle(){const l=fplGet();if(l.on){l.on=false;fplSet(l);fplBar();return toast('Unlinked. Both keep what they have.')}
 const t=LS.get(FPL_TURN,1),g=S.game;if(!g||g.round===t)return fplOn(t);
 const dlg=$('#dlg');dlg.innerHTML=`<div class="pad"><h3 style="font-size:24px">Which round is it?</h3><p>The scenario is on round ${g.round} and the fireteam is on turn ${t}. Pick the one to use for both. Scores and trackers stay as they are.</p><div class="row"><button class="btn pri" data-fplr="${g.round}">Round ${g.round}</button><button class="btn pri" data-fplr="${t}">Round ${t}</button><button class="btn" data-fplr="">Cancel</button></div></div>`;
 dlg.showModal();dlg.querySelectorAll('[data-fplr]').forEach(b=>b.onclick=()=>{dlg.close();if(b.dataset.fplr)fplOn(+b.dataset.fplr)})}
let fplFull=false;
function fplBar(){const b=$('#fpBar'),on=fplGet().on;b.hidden=S.tab!=='play'&&!fplFull;
 b.innerHTML=`<button class="btn${on?' on':''}" id="fplGo" title="Switch to the fireteam's Play mode">${FPL_ICON} Fireteam</button><button class="btn${on?' on':''}" id="fplLink" aria-pressed="${on}" title="Optional: keep the round and new games in step with the fireteam's Play mode">${on?'Fireteam: linked':'Link fireteam'}</button>${fplHost?`<button class="btn" id="fplFs">${fplFull?'Exit full screen':'Full screen'}</button>`:''}`}
{const st=document.createElement('style');st.textContent='#fpBar{position:sticky;top:0;z-index:40;display:flex;flex-wrap:wrap;gap:8px;padding:8px 16px;background:var(--bg);border-bottom:1px solid var(--line)}#fpBar[hidden]{display:none}#fpBar .btn.on{border-color:var(--acc);color:var(--acc)}@media(max-width:600px){#fpBar{gap:6px;padding:6px 10px}#fpBar .btn{padding:4px 9px;font-size:14px}}@media print{#fpBar{display:none}}';document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='fpBar';bar.className='noprint';$('#main').before(bar);
 bar.addEventListener('click',e=>{if(e.target.closest('#fplGo'))fplSwitch('fireteam','scenarios');else if(e.target.closest('#fplLink'))fplToggle();
  else if(e.target.closest('#fplFs'))fplHost.fs(!fplFull).catch(()=>toast('Full screen is blocked here. Try F11.'))});
 const p0=renderPlay,r0=render;renderPlay=function(){fplSync();p0()};render=function(){r0();fplBar()};
 // a linked restart also clears the fireteam's trackers, so always ask first
 document.addEventListener('click',e=>{if(!e.target.closest('#pNew')||!S.game||!fplGet().on)return;e.stopPropagation();const id=$('#pSel').value;
  confirmDlg('Start a new game? The fireteam is linked, so this clears the score and log here and the trackers there. To keep the fireteam as it is, cancel and unlink first.',()=>{newGame(id);renderPlay()})},true);
 addEventListener('storage',e=>{if(e.key!==FPL_K)return;if(S.tab==='play'&&BUILT.length)renderPlay();else fplSync();fplBar()});
 window.fpPlay=()=>{if(!BUILT.length)return setTimeout(window.fpPlay,150);if(S.tab!=='play')go('play')};
 if(fplHost){window.fpFs=on=>{fplFull=on;fplBar()};fplFull=fplHost.isFs();if(fplHost.want('scenarios'))window.fpPlay()}
 fplBar()}
