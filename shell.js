// Shared by every app page: registers the offline service worker and shows a small
// Home button (top left, before the title) back to the toolkit menu.
(function(){
  var base=new URL('./',document.currentScript.src);
  // opened inside the toolkit's tabs? then Home switches tabs and the toolkit page shows update notices
  var host=null;try{if(window.parent!==window&&window.parent.fpTabs)host=window.parent.fpTabs}catch(e){}
  if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',base),{scope:base.pathname}).catch(function(){});
  // when a newer version has been saved in the background, offer to reload into it
  if(!host&&'serviceWorker' in navigator&&navigator.serviceWorker.controller){
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(document.getElementById('fpUpd'))return;
      var b=document.createElement('button');b.id='fpUpd';b.type='button';b.textContent='Update ready \u2013 tap to reload';
      b.style.cssText='position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483001;padding:12px 18px;border-radius:24px;border:1px solid #3ec7f2;background:#20261d;color:#e8ecdf;font:600 16px Saira,system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.45)';
      b.onclick=function(){location.reload()};document.body.appendChild(b)});
  }
  var own=document.querySelector('a.home');
  if(own){if(host)own.addEventListener('click',function(e){e.preventDefault();host.home()});return}
  var a=document.createElement('a');a.href=base.href;a.title='Toolkit home';a.setAttribute('aria-label','Toolkit home');
  if(host)a.addEventListener('click',function(e){e.preventDefault();host.home()});
  a.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>';
  var css='width:38px;height:38px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:rgba(32,38,29,.85);color:#e8ecdf;border:1px solid rgba(62,199,242,.7);box-shadow:0 2px 8px rgba(0,0,0,.35);text-decoration:none;flex:none;';
  // sit just before the app's title, top left; fall back to the page corner
  var h=document.querySelector('header h1, h1');
  if(h){a.style.cssText=css+'vertical-align:middle;margin:0 10px 0 0;position:relative;top:-3px';h.insertBefore(a,h.firstChild)}
  else{a.style.cssText=css+'position:absolute;left:6px;top:calc(6px + env(safe-area-inset-top));z-index:2147483000';document.body.appendChild(a)}
})();
