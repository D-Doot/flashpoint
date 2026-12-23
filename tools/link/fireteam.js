let fplMine=store.get('hfp-link-ft-v1',{});
const fplKeep=(l,hi)=>{fplMine={s:l.s,n:l.n,r:turn,hi};store.set('hfp-link-ft-v1',fplMine);store.set(FPL_TURN,turn);store.set(GAME,game)};
// move to round r. Activations clear and shields regain 1 per round, but never twice for the same round (the scenario can step back)
function fplTo(l,r){const steps=Math.max(0,r-(fplMine.hi||1));let rg=0;turn=r;
 if(steps)Object.values(game).forEach(g=>{if(!g)return;g.act=0;const a=[...mset(g,'sh')].sort((x,y)=>x-y);if(a.length){a.splice(Math.max(0,a.length-steps));g.sh=a;rg++}});
 fplKeep(l,Math.max(fplMine.hi||1,r));
 toast(steps?`Round ${r}: activations cleared${rg?`, ${rg} unit${rg>1?'s':''} regained shields`:''}.`:`Back in step on round ${r}. Trackers are unchanged.`,false)}
function fplSync(){const l=fplGet();if(l.on){
  if(l.s!==fplMine.s){turn=l.r;fplKeep(l,l.r)}
  else if(l.n!==fplMine.n){disarmTurn();game={};turn=l.r;fplKeep(l,l.r);toast('New game: trackers cleared.',false)}
  else if(l.r!==fplMine.r){disarmTurn();fplTo(l,l.r)}}
 fplDress();if($('#tv').classList.contains('show')&&D&&S)renderTV()}
// Next turn pressed here while linked: advance the shared round
function fplNext(){const l=fplGet();if(!l.on)return false;l.r=turn+1;fplSet(l);fplTo(l,l.r);renderTV();return true}
function fplOn(r){const l={on:true,s:Date.now(),n:0,r};fplSet(l);fplSync();toast(`Linked to the scenario on round ${r}. Rounds and new games now stay in step.`,false)}
function fplToggle(){const l=fplGet();if(l.on){l.on=false;fplSet(l);fplDress();return toast('Unlinked. Both keep what they have.',false)}
 const g=store.get(FPL_SGAME,null);if(!g||g.round===turn)return fplOn(turn);
 $('#rpIn').innerHTML=`<h3>Which round is it?</h3><div class="sub">The fireteam is on turn ${turn} and the scenario is on round ${g.round}. Pick the one to use for both. Trackers and scores stay as they are.</div><div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:14px"><button data-rpclose>Cancel</button><button class="pri" data-fplr="${g.round}">Round ${g.round}</button><button class="pri" data-fplr="${turn}">Round ${turn}</button></div>`;$('#rp').hidden=false}
function fplDress(){const on=fplGet().on,b=$('#fplLink');b.setAttribute('aria-pressed',on);b.textContent=on?'Scenario: linked':'Link scenario';
 $('#fplGo').classList.toggle('on',on);
 const nav=$('#tvNav');if(nav.children.length&&!nav.querySelector('.fpgo'))nav.insertAdjacentHTML('beforeend',`<button type="button" class="fpgo" aria-label="Switch to the scenario" title="Switch to the scenario">${FPL_ICON}<span> Scenario</span></button>`);
 const n2=nav.querySelector('.fpgo');if(n2)n2.classList.toggle('on',on)}
{const st=document.createElement('style');st.textContent=`.tvt #fplGo{vertical-align:middle;margin:0 12px 0 0;min-height:40px;padding:2px 12px;border:1px solid #5a6650;border-radius:6px;background:#1c2219;color:#e9ece4;font:700 16px "Saira Condensed",Saira,sans-serif;cursor:pointer;white-space:nowrap}
#tvNav .fpgo{order:4;flex:none;min-width:46px;padding:0 10px;font:700 16px "Saira Condensed",Saira,sans-serif}#tv.mob .tvbar:has(~#tvNav .fpgo) #fplGo{display:none}@media(max-width:600px){#tvNav .fpgo{padding:0}#tvNav .fpgo span{display:none}}.tvt #fplGo.on,#tvNav .fpgo.on{border-color:#3ec7f2;color:#3ec7f2}`;document.head.appendChild(st);
 $('#tvTurn2').insertAdjacentHTML('afterend',`<button type="button" class="fpgo" id="fplGo" title="Switch to the scenario's Play tab">${FPL_ICON} Scenario</button>`);
 $('#tvTeam').insertAdjacentHTML('beforebegin','<button type="button" id="fplLink" title="Optional: keep the round and new games in step with the scenario\'s Play tab"></button>');
 const r0=renderTV;renderTV=function(){r0();fplDress()};
 $('#tv').addEventListener('click',e=>{if(e.target.closest('.fpgo'))return fplSwitch('scenarios','fireteam');if(e.target.closest('#fplLink'))return fplToggle();
  const p=e.target.closest('[data-fplr]');if(p){$('#rp').hidden=true;return fplOn(+p.dataset.fplr)}
  const l=fplGet();if(!l.on)return;
  if(e.target.closest('#tvReset'))$('#rpIn .sub').textContent+=' The scenario is linked, so its round, score and log restart too. To keep them, cancel and unlink first.';
  if(e.target.closest('#tvResetYes')){l.n=Date.now();l.r=1;fplSet(l);fplKeep(l,1)}});
 addEventListener('storage',e=>{if(e.key===FPL_K)fplSync()});fplSync();
 // full screen covers the toolkit page, not just this tab, so it survives switching to the scenario
 if(fplHost){document.addEventListener('click',e=>{const b=e.target.closest('#tvFs,#tvFsX');if(b){e.stopPropagation();fplHost.fs(b.id==='tvFs').catch(()=>toast('Full screen is blocked here. Use your browser\'s full-screen key (F11) instead.',false))}else if(e.target.closest('#tvClose'))fplHost.fs(false)},true);
  window.fpFs=on=>{$('#tv').classList.toggle('fs',on);setTimeout(mobScroll,150)};window.fpFs(fplHost.isFs())}
 // arriving from the scenario: straight back to Play mode, restoring the last fireteam if this tab has only just loaded
 window.fpPlay=()=>{if(!D||!S)return setTimeout(window.fpPlay,150);if($('#tv').classList.contains('show'))return;
  if(!S.units.length&&lastSession)$('#resumeYes').click();
  if(!S.units.length){if(fplHost)fplHost.fs(false);return toast('Add some units first, then open Play mode.',false)}
  if(turn>1||Object.keys(game).length)openTV();else $('#tvOpen').click()};/* the list check only runs before a game, not on the way back into one */
 if(fplHost&&fplHost.want('fireteam'))window.fpPlay()}
