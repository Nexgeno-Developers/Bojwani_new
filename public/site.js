/* Bhojwani Developers: the interactions of "Bhojwani-Website.html".
   Screens (first screen / home / documents / approvals) are switched with the address hash. */
(function(){
  var $=function(id){return document.getElementById(id)};
  var SCREENS=["landing","home","approvals","docs"];
  function show(){
    var h=({"#home":"home","#approvals":"approvals","#lp-docs":"docs"})[location.hash]||"landing";
    SCREENS.forEach(function(id){var el=$(id);if(el)el.hidden=id!==h});
  }
  /* a fresh visit (shared link, WhatsApp, refresh) always opens on the first screen */
  try{history.scrollRestoration="manual"}catch(e){}
  if(location.hash&&location.hash!=="#landing"){try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
    if(location.hash){try{location.replace("#landing")}catch(e){location.hash="#landing"}}}
  addEventListener("hashchange",show); show();

  var home=$("home"),img=$("hbgImg"),bar=$("hbar"),intro=document.querySelector(".intro");
  if(!home)return;
  /* first screen: scrolling down (wheel, trackpad, swipe up or the down keys) opens the home screen below it */
  var land=$("landing");
  if(land){
    var ready=0,go=function(){if(land.hidden||Date.now()<ready)return;ready=Date.now()+1600;
      if(matchMedia("(prefers-reduced-motion: reduce)").matches){location.hash="#home";return}
      /* slide like the other pages: the first screen moves up as the home screen comes in from below */
      home.scrollTop=0;home.hidden=false;home.classList.add("slidein");land.classList.add("slideout");
      setTimeout(function(){home.style.animation="none";location.hash="#home";land.classList.remove("slideout");home.classList.remove("slidein")},850)};
    addEventListener("hashchange",function(){if(!land.hidden){ready=Date.now()+700;home.style.animation=""}});
    land.querySelectorAll("a[href='#home']").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();go()})});
    land.addEventListener("wheel",function(e){if(e.deltaY>4){e.preventDefault();go()}},{passive:false});
    var ty=null;
    land.addEventListener("touchstart",function(e){ty=e.touches[0].clientY},{passive:true});
    land.addEventListener("touchmove",function(e){if(ty!==null&&ty-e.touches[0].clientY>40){ty=null;go()}},{passive:true});
    addEventListener("keydown",function(e){if(!land.hidden&&["ArrowDown","PageDown"," ","Spacebar"].indexOf(e.key)>-1&&!(e.target&&e.target.closest&&e.target.closest("a,button,input,textarea,select"))){e.preventDefault();go()}});

    /* and back: scrolling up at the very top of the home screen slides the first screen down again */
    var backReady=0,back=function(){if(home.hidden||land.hidden===false||Date.now()<backReady||home.scrollTop>2)return;backReady=Date.now()+1600;
      if(matchMedia("(prefers-reduced-motion: reduce)").matches){location.hash="#landing";return}
      land.hidden=false;land.classList.add("slidedown");home.classList.add("slideaway");
      setTimeout(function(){location.hash="#landing";land.classList.remove("slidedown");home.classList.remove("slideaway")},850)};
    window.bjBack=back;
    addEventListener("hashchange",function(){if(!home.hidden)backReady=Date.now()+900});
    var desk=matchMedia("(min-width:992px) and (min-aspect-ratio:1/1)");
    /* phones / tablets with a mouse or trackpad (desktop wheel scrolling is handled further down) */
    home.addEventListener("wheel",function(e){if(!desk.matches&&e.deltaY<-4&&home.scrollTop<=2)back()},{passive:true});
    var hy=null;
    home.addEventListener("touchstart",function(e){hy=home.scrollTop<=2?e.touches[0].clientY:null},{passive:true});
    home.addEventListener("touchmove",function(e){if(hy!==null&&e.touches[0].clientY-hy>60&&home.scrollTop<=2){hy=null;back()}},{passive:true});
    addEventListener("keydown",function(e){if(!home.hidden&&home.scrollTop<=2&&["ArrowUp","PageUp"].indexOf(e.key)>-1&&!(e.target&&e.target.closest&&e.target.closest("input,textarea,select"))){e.preventDefault();back()}});
    /* the Bhojwani logo links (#landing) slide back the same way */
    home.querySelectorAll("a[href='#landing']").forEach(function(a){a.addEventListener("click",function(e){e.preventDefault();home.scrollTo({top:0,behavior:"smooth"});var n=0,w=function(){if(home.scrollTop<=2||n++>40){backReady=0;back()}else setTimeout(w,50)};w()})});
  }
  var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO="IntersectionObserver" in window;

  /* home: picture drifts as the pages scroll over it; logo bar turns solid, then leaves */
  var ofc=document.querySelector(".office");
  if(ofc)home.addEventListener("scroll",function(){var r=ofc.getBoundingClientRect(),h=home.getBoundingClientRect().height,/* rect sizes: tablets scale the layout with CSS zoom */k=Math.max(0,Math.min(1,1-(r.top-home.getBoundingClientRect().top)/h));
    ofc.style.setProperty("--mp",k.toFixed(3));if(k>.85)ofc.classList.add("in3d");else if(k<.3)ofc.classList.remove("in3d")},{passive:true});
  home.addEventListener("scroll",function(){var y=home.scrollTop,h=home.clientHeight;
    if(!still&&img){img.style.transform="scale("+(1+Math.min(y/h,1)*.12).toFixed(3)+") translateY("+(-y*.06).toFixed(1)+"px)";img.style.animation="none"}
    if(bar){bar.classList.toggle("solid",y>h*.45);bar.classList.toggle("gone",!!intro&&y>intro.offsetHeight-60)}},{passive:true});
  if(hasIO){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;e.target.classList.remove("pre");io.unobserve(e.target)})},{root:home,threshold:.25});
    document.querySelectorAll(".hl li,.up li,.legacy .pre").forEach(function(el){io.observe(el)});
    var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io2.unobserve(e.target)}})},{threshold:.4});
    document.querySelectorAll(".pc").forEach(function(el){io2.observe(el)});
  } else document.querySelectorAll(".pre").forEach(function(el){el.classList.remove("pre")});
  addEventListener("hashchange",function(){if(location.hash==="#home")home.scrollTop=0});

  /* legacy: heading letters rise in each time the page comes into view */
  var leg=document.querySelector(".legacy"),lgH=leg&&leg.querySelector("h2.lgh");
  if(lgH&&hasIO&&!still){leg.classList.add("wait");
    new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!leg.classList.contains("go")){leg.classList.remove("wait");void leg.offsetWidth;leg.classList.add("go")}})},{threshold:.6,rootMargin:"0px 0px -15% 0px"}).observe(lgH);
    new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting){leg.classList.remove("go");leg.classList.add("wait")}})},{threshold:0}).observe(lgH)}

  /* project popup (sketch), opened from an upcoming location */
  var sk=$("sketch"),s1=$("skStep1"),s2=$("skStep2"),skX=$("skX"),opener=null;
  if(sk&&s1&&s2){
    var step=function(n){s1.hidden=n!==1;s2.hidden=n!==2;sk.classList.toggle("full",n===2)};
    var closeSk=function(){sk.hidden=true;if(opener)opener.focus()};
    document.querySelectorAll("[data-sketch]").forEach(function(b){b.addEventListener("click",function(){opener=b;step(2);sk.hidden=false;if(skX)skX.focus()})});
    var lp=$("lpBtn");if(lp)lp.addEventListener("click",function(){step(2)});
    if(skX)skX.addEventListener("click",closeSk);
    sk.addEventListener("click",function(e){if(e.target===sk)closeSk()});
    addEventListener("keydown",function(e){if(e.key==="Escape"&&!sk.hidden)closeSk()});
    addEventListener("hashchange",function(){sk.hidden=true});
  }

  /* ethos: points play in one after another */
  var hlL=$("hlList");
  if(hlL&&hasIO&&!still){hlL.classList.add("wait");
    var io4=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){hlL.classList.remove("wait");hlL.classList.add("play");io4.disconnect()}})},{threshold:.15,rootMargin:"0px 0px -25% 0px"});io4.observe(hlL)}

  /* documents: tap a thumbnail to read every page, with a link to the original PDF */
  var DOCS=[];try{DOCS=JSON.parse($("docsData").textContent)||[]}catch(e){}
  var dv=$("docView"),dvP=$("dvP"),dvPdf=$("dvPdf"),dvX=$("dvX");
  if(dv&&dvP){
    document.querySelectorAll("[data-doc]").forEach(function(b){b.addEventListener("click",function(){var d=DOCS[+b.dataset.doc];if(!d)return;
      if(dvPdf){dvPdf.hidden=!d.pdf;if(d.pdf)dvPdf.href=d.pdf;else dvPdf.removeAttribute("href")}
      dvP.textContent="";
      d.pages.forEach(function(src,p){var im=document.createElement("img");im.loading="lazy";im.src=src;im.alt="Page "+(p+1);dvP.appendChild(im)});
      dvP.scrollTop=0;dv.hidden=false;if(dvX)dvX.focus()})});
    if(dvX)dvX.addEventListener("click",function(){dv.hidden=true});
    addEventListener("keydown",function(e){if(e.key==="Escape"&&!dv.hidden)dv.hidden=true});
    addEventListener("hashchange",function(){dv.hidden=true});
  }

  /* first screen: tap the logo to replay its animation */
  var la=$("logoAnim"),brand=document.querySelector(".brand");
  if(la&&brand)brand.addEventListener("click",function(e){e.preventDefault();la.classList.add("replay");void la.offsetWidth;la.classList.remove("replay")});
})();

/* background music: begins with the visitor's first tap (browsers block sound before that) */
(function(){
  var a=document.getElementById("bgm"),b=document.getElementById("snd");
  if(!a||!b)return;
  var VOL=parseFloat(a.getAttribute("data-vol"));if(!(VOL>=0&&VOL<=1))VOL=.38;
  var started=false,want=true,fadeT;
  try{if(localStorage.getItem("bhoj-music")==="off")want=false}catch(e){}
  function fade(to,ms,done){clearInterval(fadeT);var from=a.volume,t0=Date.now();fadeT=setInterval(function(){var k=Math.min(1,(Date.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*k));if(k>=1){clearInterval(fadeT);done&&done()}},40)}
  function play(){a.volume=0;var p=a.play();if(p&&p.then)p.then(function(){fade(VOL,2500)}).catch(function(){});else fade(VOL,2500)}
  function ui(){b.classList.toggle("off",!want);b.setAttribute("aria-pressed",want?"true":"false");b.setAttribute("aria-label",want?"Music on, tap to mute":"Music off, tap to play")}
  function start(){if(started)return;started=true;b.hidden=false;ui();if(want)play()}
  ["pointerdown","touchstart","keydown"].forEach(function(ev){addEventListener(ev,function(e){if(e.target.closest&&e.target.closest("#snd"))return;start()},{once:true,passive:true,capture:true})});
  b.addEventListener("click",function(){if(!started){started=true;b.hidden=false}want=!want;try{localStorage.setItem("bhoj-music",want?"on":"off")}catch(e){}ui();if(want)play();else fade(0,600,function(){a.pause()})});
  document.addEventListener("visibilitychange",function(){if(document.hidden){a.pause()}else if(started&&want){play()}});
})();

/* desktop only: wheel scrolling moves whole pages (keeps pages aligned).
   Mouse wheel: one click = one page, straight away (a click during a slide moves on one more page).
   Trackpad: one swipe = one page. */
(function(){
  var mq=matchMedia("(min-width:992px) and (min-aspect-ratio:1/1)"),home=document.getElementById("home");
  if(!home)return;
  var target=-1,idle=0,acc=0,padLock=false,last=0,lastStep=0,t;
  function pts(){var st=home.scrollTop,max=home.scrollHeight-home.clientHeight,a=[0];
    home.querySelectorAll(".sheet,.pg").forEach(function(e){var y=Math.round(e.getBoundingClientRect().top-home.getBoundingClientRect().top+st);if(y>a[a.length-1]+40)a.push(Math.min(y,max))});return a}
  function nearest(a,st){var i=0;for(var k=0;k<a.length;k++){if(Math.abs(a[k]-st)<Math.abs(a[i]-st))i=k}return i}
  /* the slide counts as finished once the page has stopped moving */
  function settle(){clearTimeout(idle);idle=setTimeout(function(){target=-1},180)}
  home.addEventListener("scroll",function(){if(target>-1)settle()},{passive:true});
  function step(dir,n){
    var a=pts(),st=home.scrollTop,from=target>-1?target:nearest(a,st),j=from+dir*(n||1);
    if(j>=a.length)j=a.length-1;if(j<0&&from+dir>=0)j=0;
    if(j<0){if(target<0&&st<=2){if(window.bjBack)window.bjBack()}else{target=0;home.scrollTo({top:0,behavior:"smooth"});settle()}return}
    if(j>=a.length)return;
    target=j;home.scrollTo({top:a[j],behavior:"smooth"});settle();
  }
  function padUnlock(){clearTimeout(t);t=setTimeout(function(){if(Date.now()-last<160){padUnlock()}else{padLock=false}},160)}
  home.addEventListener("wheel",function(e){
    if(!mq.matches||e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
    e.preventDefault();var d=e.deltaY,now=Date.now();last=now;if(Math.abs(d)<1)return;
    var notch=e.deltaMode===1||Math.abs(d)>=50;
    if(notch){
      /* one wheel click = exactly one page, however big its deltaY. Events closer than 300ms
         count as the same click (some mice send a burst per click); a later click while a page is
         still sliding moves on one more page. */
      if(now-lastStep<300)return;lastStep=now;acc=0;step(d>0?1:-1);return;
    }
    /* trackpad: add up the small steps, move one page per swipe */
    if(padLock)return;acc+=d;
    if(Math.abs(acc)>=40){var dir=acc>0?1:-1;acc=0;padLock=true;step(dir);setTimeout(padUnlock,650)}
  },{passive:false});
})();

/* desktop: shrink the CORPORATE OFFICE title only if it would not fit beside the picture */
(function(){var mq=matchMedia("(min-width:992px) and (min-aspect-ratio:1/1)");
function fit(){var h=document.querySelector(".ofdk-title h2");if(!h)return;h.style.removeProperty("font-size");if(!mq.matches||!h.clientWidth)return;
var fs=parseFloat(getComputedStyle(h).fontSize),n=0;while(h.scrollWidth>h.clientWidth+1&&fs>28&&n<80){fs-=1;n++;h.style.setProperty("font-size",fs+"px","important")}}
addEventListener("resize",fit);addEventListener("hashchange",function(){setTimeout(fit,60)});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);setTimeout(fit,300);
})();

/* desktop teasers: put the next page's title at the bottom of each page */
(function(){
  var home=document.getElementById("home");if(!home)return;
  var pages=[home.querySelector(".pg0")].concat([].slice.call(home.querySelectorAll(".pg"))).filter(Boolean);
  var hosts=[home.querySelector(".intro")].concat(pages.slice(0,-1));
  hosts.forEach(function(h,i){var nx=pages[i];if(!h||!nx)return;
    var t=nx.querySelector(".ofdk-title h2")||nx.querySelector(".sh-head h2");if(!t)return;
    var d=document.createElement("div");d.className="teaser"+(nx.classList.contains("office")?" cream":"");d.setAttribute("aria-hidden","true");
    var b=document.createElement("b");b.textContent=t.textContent.trim();d.appendChild(b);d.addEventListener("click",function(){home.scrollTo({top:Math.round(nx.getBoundingClientRect().top-home.getBoundingClientRect().top+home.scrollTop),behavior:"smooth"})});h.appendChild(d)});
})();
