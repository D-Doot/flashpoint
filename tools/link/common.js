// ---- Play mode link between the fireteam builder and the scenarios (site only) ----
// Linking is optional. While on, both Play modes share one round number and one "new game".
// The shared record: {on, s: stamp of the last linking, n: stamp of the last new game, r: round}
const FPL_K='fp-link-v1',FPL_TURN='hfp-builder-turn-v1',FPL_SGAME='hfp-scenarios-game-v1';
const fplGet=()=>{try{return JSON.parse(localStorage.getItem(FPL_K)||'null')||{on:false}}catch(e){return{on:false}}};
const fplSet=l=>{try{localStorage.setItem(FPL_K,JSON.stringify(l))}catch(e){}};
const fplHost=(()=>{try{return window.parent!==window&&window.parent.fpTabs&&window.parent.fpTabs.play?window.parent.fpTabs:null}catch(e){return null}})();
const FPL_ICON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg>';
// show the other app's Play mode; outside the toolkit's tabs, reopen both tools as tabs so each keeps its place
function fplSwitch(to,from){if(fplHost)fplHost.play(to);else location.href='../#play='+to+'&with='+from}
