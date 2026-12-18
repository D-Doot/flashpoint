// Shared by every app page: registers the offline service worker and, in the installed app,
// shows a small Home button (top right) back to the toolkit menu.
(function(){
  var base=new URL('./',document.currentScript.src);
  if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.pathname}).catch(function(){});
  var standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(!standalone||document.querySelector('a.home'))return;
  var a=document.createElement('a');a.href=base.href;a.title='Toolkit home';a.setAttribute('aria-label','Toolkit home');
  a.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>';
  a.style.cssText='position:absolute;right:6px;top:calc(6px + env(safe-area-inset-top));z-index:2147483000;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(32,38,29,.82);color:#e8ecdf;border:1px solid rgba(62,199,242,.6);box-shadow:0 2px 8px rgba(0,0,0,.35);opacity:.8';
  document.body.appendChild(a);
})();
