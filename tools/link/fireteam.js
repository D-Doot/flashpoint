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
 $('#fplGo').classList.toggle('on',on);}
// ---- the linked scenario's objectives come first, highlighted, in Pick up / drop and Quick swap ----
// Only objectives a model carries (or the VIP marker): King of the Hill's planted flags have no card, so it isn't here
const FPL_OBJ={'oddball':['oddball'],'oddball-reloaded':['oddball-reloaded'],'capture-the-flag':['flag'],'capture-the-flag-op':['flag-op'],'stockpile':['power-seed'],'big-team-invasion-elimination':['power-seed'],'assault':['bomb'],'assault-elimination':['bomb'],'vip':['vip']};
function fplObjs(){if(!fplGet().on)return[];const g=store.get(FPL_SGAME,null);if(!g)return[];if(FPL_OBJ[g.sid])return FPL_OBJ[g.sid];
 // custom scenarios: go by what their own text talks about
 const c=store.get('hfp-scenarios-custom-v1',[]).find(x=>x.id===g.sid);if(!c)return[];
 const t=[c.name,c.intro,...(c.sections||[]).map(x=>x.md)].join('\n'),o=[];
 if(/oddball/i.test(t))o.push(/reloaded/i.test(t)||c.basedOn==='oddball-reloaded'?'oddball-reloaded':'oddball');
 if(/capture the flag|(enemy|opponent)\S*( colou?r)? flag|carr\w+ (the|a|their) flag/i.test(t))o.push(/capture the flag\W+op\b/i.test(t)||c.basedOn==='capture-the-flag-op'?'flag-op':'flag');
 if(/power seed/i.test(t))o.push('power-seed');if(/\bbomb\b/i.test(t))o.push('bomb');if(/\bvip\b/i.test(t))o.push('vip');return o}
function fplMarkObjs(root){const ids=fplObjs();if(!ids.length)return;
 const mark=r=>{r.classList.add('fpobj');r.querySelector('span').insertAdjacentHTML('beforeend','<small class="fpin">In this scenario</small>')};
 const rows=[...root.querySelectorAll('[data-take^="o|"],[data-qso],[data-qsw]')].filter(b=>!b.dataset.qsw||qsS&&qsS.k==='obj').map(b=>[(b.dataset.take||'').slice(2)||b.dataset.qso||b.dataset.qsw,b.closest('.pkr')]).filter(x=>ids.includes(x[0]));
 rows.reverse().forEach(([,r])=>{r.parentNode.prepend(r);mark(r)});
 const v=root.querySelector('[data-vip]');if(v&&ids.includes('vip'))mark(v.closest('.pkr'));
 const tab=root.querySelector('[data-pktab="o"]');if(tab&&ids.some(i=>i!=='vip'))tab.classList.add('fptab')}
{const st=document.createElement('style');st.textContent=`.tvt #fplGo{vertical-align:middle;margin:0 12px 0 0;min-height:40px;padding:2px 12px;border:1px solid #5a6650;border-radius:6px;background:#1c2219;color:#e9ece4;font:700 16px "Saira Condensed",Saira,sans-serif;cursor:pointer;white-space:nowrap}
.tvt #fplGo.on{border-color:#3ec7f2;color:#3ec7f2}
.pkr.fpobj{background:#3ec7f21f;border:1px solid #3ec7f2;border-radius:6px;padding:6px 8px;margin-bottom:6px}.pkr .fpin{color:#3ec7f2;font-weight:700}.tabs2 .fptab:not([aria-pressed=true]){border-color:#3ec7f2;color:#3ec7f2}
@media(max-width:600px){.tvt .turn,.tvt .nxt,.tvt #fplGo{margin-right:6px}.tvt .turn{font-size:20px;padding:3px 8px}.tvt .turn.rsT{font-size:17px;padding:5px 8px}.tvt .nxt{padding-left:10px;padding-right:10px}.tvt #fplGo{min-width:44px;padding:2px 8px}.tvt #fplGo span{display:none}}`;document.head.appendChild(st);
 $('#tvTurn2').insertAdjacentHTML('afterend',`<button type="button" class="fpgo" id="fplGo" aria-label="Switch to the scenario" title="Switch to the scenario's Play tab">${FPL_ICON}<span> Scenario</span></button>`);
 $('#tvTeam').insertAdjacentHTML('beforebegin','<button type="button" id="fplLink" title="Optional: keep the round and new games in step with the scenario\'s Play tab"></button>');
 const r0=renderTV;renderTV=function(){r0();fplDress()};
 const p0=renderPK,q0=qsRender;renderPK=function(){p0();if(!$('#pk').hidden)fplMarkObjs($('#pkIn'))};qsRender=function(){q0();if(qsS)fplMarkObjs($('#rpIn'))};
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
