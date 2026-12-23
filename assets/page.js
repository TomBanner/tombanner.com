(function(){
  var TB = window.TB, slug = document.body.dataset.slug, r = TB.releases[slug];
  var NAMES = {spotify:"Spotify", apple:"Apple Music", beatport:"Beatport", youtube:"YouTube", soundcloud:"SoundCloud"};
  var LABELS = {spotify:"Listen on Spotify", beatport:"Download on Beatport"};
  var ICONS = {"spotify": "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z", "beatport": "M21.429 17.055a7.114 7.114 0 0 1-.794 3.246 6.917 6.917 0 0 1-2.181 2.492 6.698 6.698 0 0 1-3.063 1.163 6.653 6.653 0 0 1-3.239-.434 6.796 6.796 0 0 1-2.668-1.932 7.03 7.03 0 0 1-1.481-2.983 7.124 7.124 0 0 1 .049-3.345 7.015 7.015 0 0 1 1.566-2.937l-4.626 4.73-2.421-2.479 5.201-5.265a3.791 3.791 0 0 0 1.066-2.675V0h3.41v6.613a7.172 7.172 0 0 1-.519 2.794 7.02 7.02 0 0 1-1.559 2.353l-.153.156a6.768 6.768 0 0 1 3.49-1.725 6.687 6.687 0 0 1 3.845.5 6.873 6.873 0 0 1 2.959 2.564 7.118 7.118 0 0 1 1.118 3.8Zm-3.089 0a3.89 3.89 0 0 0-.611-2.133 3.752 3.752 0 0 0-1.666-1.424 3.65 3.65 0 0 0-2.158-.233 3.704 3.704 0 0 0-1.92 1.037 3.852 3.852 0 0 0-1.031 1.955 3.908 3.908 0 0 0 .205 2.213c.282.7.76 1.299 1.374 1.721a3.672 3.672 0 0 0 2.076.647 3.637 3.637 0 0 0 2.635-1.096c.347-.351.622-.77.81-1.231.188-.461.285-.956.286-1.456Z"};
  var icon = function(k){ return ICONS[k]? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+ICONS[k]+'"/></svg>':''; };
  var esc = function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};

  // ---- consent + Meta pixel (outside Europe: loads directly; Europe: only after Accept) ----
  var KEY = "tb-consent";
  // traffic source: Meta ads add fbclid; utm_source if set; else referrer or direct (stored for the visit)
  var SRC = (function(){ try {
    var q = new URLSearchParams(location.search), v = q.get('fbclid') ? 'meta_ad' : (q.get('utm_source') || '');
    if (!v) { v = sessionStorage.getItem('tb-src') || (document.referrer ? (new URL(document.referrer)).hostname.replace(/^www\./,'') : 'direct'); }
    sessionStorage.setItem('tb-src', v); return v; } catch(e){ return 'unknown'; } })();
  // ad name + ad set name from Meta url_tags (utm_content / utm_term), kept for the visit
  var UTM = (function(){ try {
    var q = new URLSearchParams(location.search), c = (q.get('utm_content') || '').slice(0,100), t = (q.get('utm_term') || '').slice(0,100);
    if (c || t) sessionStorage.setItem('tb-utm', JSON.stringify([c, t]));
    var u = JSON.parse(sessionStorage.getItem('tb-utm') || '[]');
    return (u[0] || u[1]) ? ' ad=' + (u[0] || '-') + ' set=' + (u[1] || '-') : ''; } catch(e){ return ''; } })();
  // per-ad counts for GoatCounter: 'ad-visit/<slug>/<ad>' once per ad click, 'ad-tap/<slug>/<ad>' on a Spotify tap
  var AD = (function(){ try { return (JSON.parse(sessionStorage.getItem('tb-utm') || '[]')[0] || '').replace(/\//g, '-'); } catch(e){ return ''; } })();
  function countAd(kind){ if (!AD || !slug) return; try { goatcounter.count({path: kind+'/'+slug+'/'+AD, title: kind+' '+AD, event: true}); } catch(_){} }
  (function(){ try {
    if (!AD || !new URLSearchParams(location.search).get('utm_content')) return;
    var k = 'tb-adv-'+slug+'-'+AD; if (sessionStorage.getItem(k)) return;
    var n = 0, t = setInterval(function(){
      if (window.goatcounter && goatcounter.count) { clearInterval(t); sessionStorage.setItem(k, '1'); countAd('ad-visit'); }
      else if (++n > 40) clearInterval(t);
    }, 250); } catch(e){} })();
  // consent bar only for EU/EEA, UK and Switzerland (by browser time zone); unknown zone = show it
  var EU = (function(){ try {
    var z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (/^Europe\//.test(z) || /^(Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)|Arctic\/Longyearbyen|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|America\/(Guadeloupe|Martinique|Cayenne|St_Barthelemy|Marigot)|Indian\/(Reunion|Mayotte))$/.test(z)) return true;
    return !/^(America|Asia|Africa|Australia|Pacific|Indian|Antarctica|Atlantic)\//.test(z); } catch(e){ return true; } })();
  function getC(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function setC(v){ try { localStorage.setItem(KEY, v); } catch(e){} }
  function loadPixel(){
    if (!TB.PIXEL_ID || window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', TB.PIXEL_ID); fbq('track','PageView',{release: slug, source: SRC});
  }
  function banner(){
    if (!EU) { if (getC()!=="no") loadPixel(); return; }
    if (getC() || !TB.PIXEL_ID) { if (getC()==="yes") loadPixel(); return; }
    var b = document.createElement("div"); b.className = "consent";
    b.innerHTML = '<p>We use a Meta cookie to see which ads bring listeners. <a href="/privacy/">Privacy</a></p><div><button data-c="no">No thanks</button><button data-c="yes" class="yes">OK</button></div>';
    b.addEventListener("click", function(e){ var v = e.target.dataset && e.target.dataset.c; if(!v) return; setC(v); b.remove(); if(v==="yes") loadPixel(); });
    document.body.insertBefore(b, document.body.firstChild);
  }

  // ---- render ----
  if (r) {
    var links = Object.keys(NAMES).filter(function(k){ return r.links && r.links[k]; });
    if (!links.length && TB.ARTIST_SPOTIFY) { r.links = {spotify: TB.ARTIST_SPOTIFY}; links = ["spotify"]; }
    document.getElementById("app").innerHTML =
      '<img class="art" src="'+esc(r.art)+'" alt="'+esc(r.title)+' cover art" width="600" height="600">'+
      (r.kind? '<p class="kind">'+esc(r.kind)+(r.label? ' · '+esc(r.label):'')+'</p>':'')+
      '<h1'+(r.kind?'':' style="margin-top:24px"')+'>'+esc(r.title)+'</h1><p class="by">Tom Banner</p>'+
      '<div class="btns">'+links.map(function(k,i){return '<a class="btn'+(i===0?' main':'')+'" data-p="'+k+'" href="'+esc(r.links[k])+'">'+icon(k)+'<span>'+(LABELS[k]||NAMES[k])+'</span></a>';}).join('')+'</div>'+
      (r.tracks? '<ol class="tracks">'+r.tracks.map(function(t){var s=t.toLowerCase().replace(/ /g,"-");return '<li><a href="/'+s+'/">'+esc(t)+'</a></li>';}).join('')+'</ol>':'<p class="more"><a href="/unclear/">Hear the whole EP</a></p>');
    document.title = r.title + " · Tom Banner";
  }
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a.btn"); if(!a) return;
    try { if (window.goatcounter && goatcounter.count) goatcounter.count({path: 'click/'+a.dataset.p+'/'+slug, title: a.dataset.p+' tap on '+slug+' ('+SRC+')'+UTM, event: true}); } catch(_){}
    if (a.dataset.p==='spotify') countAd('ad-tap');
    if (window.fbq) {
      e.preventDefault();
      fbq('trackCustom','StreamClick',{platform:a.dataset.p, release:slug, source:SRC});
      if (a.dataset.p==="spotify") fbq('track','Lead',{content_name:slug, source:SRC});
      setTimeout(function(){ location.href = a.href; }, 300);
    }
  });
  banner();
})();
