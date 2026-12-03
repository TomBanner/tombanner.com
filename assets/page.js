(function(){
  var TB = window.TB, slug = document.body.dataset.slug, r = TB.releases[slug];
  var NAMES = {spotify:"Spotify", apple:"Apple Music", beatport:"Beatport", youtube:"YouTube", soundcloud:"SoundCloud"};
  var esc = function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};

  // ---- consent + Meta pixel (loads only after Accept) ----
  var KEY = "tb-consent";
  function getC(){ try { return localStorage.getItem(KEY); } catch(e){ return null; } }
  function setC(v){ try { localStorage.setItem(KEY, v); } catch(e){} }
  function loadPixel(){
    if (!TB.PIXEL_ID || window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', TB.PIXEL_ID); fbq('track','PageView',{release: slug});
  }
  function banner(){
    if (getC() || !TB.PIXEL_ID) { if (getC()==="yes") loadPixel(); return; }
    var b = document.createElement("div"); b.className = "consent";
    b.innerHTML = '<p>We use a Meta cookie to see which ads bring listeners. <a href="/privacy/">Privacy</a></p><div><button data-c="no">No thanks</button><button data-c="yes" class="yes">OK</button></div>';
    b.addEventListener("click", function(e){ var v = e.target.dataset && e.target.dataset.c; if(!v) return; setC(v); b.remove(); if(v==="yes") loadPixel(); });
    document.body.appendChild(b);
  }

  // ---- render ----
  if (r) {
    var links = Object.keys(NAMES).filter(function(k){ return r.links && r.links[k]; });
    if (!links.length && TB.ARTIST_SPOTIFY) { r.links = {spotify: TB.ARTIST_SPOTIFY}; links = ["spotify"]; }
    document.getElementById("app").innerHTML =
      '<img class="art" src="'+esc(r.art)+'" alt="'+esc(r.title)+' cover art" width="600" height="600">'+
      (r.kind? '<p class="kind">'+esc(r.kind)+(r.label? ' · '+esc(r.label):'')+'</p>':'')+
      '<h1'+(r.kind?'':' style="margin-top:24px"')+'>'+esc(r.title)+'</h1><p class="by">Tom Banner</p>'+
      '<div class="btns">'+links.map(function(k,i){return '<a class="btn'+(i===0?' main':'')+'" data-p="'+k+'" href="'+esc(r.links[k])+'">'+(i===0?'Listen on ':'')+NAMES[k]+'</a>';}).join('')+'</div>'+
      (r.tracks? '<ol class="tracks">'+r.tracks.map(function(t){var s=t.toLowerCase().replace(/ /g,"-");return '<li><a href="/'+s+'/">'+esc(t)+'</a></li>';}).join('')+'</ol>':'<p class="more"><a href="/unclear/">Hear the whole EP</a></p>');
    document.title = r.title + " · Tom Banner";
  }
  document.addEventListener("click", function(e){
    var a = e.target.closest && e.target.closest("a.btn"); if(!a) return;
    if (window.fbq) {
      e.preventDefault();
      fbq('trackCustom','StreamClick',{platform:a.dataset.p, release:slug});
      if (a.dataset.p==="spotify") fbq('track','Lead',{content_name:slug});
      setTimeout(function(){ location.href = a.href; }, 300);
    }
  });
  banner();
})();
