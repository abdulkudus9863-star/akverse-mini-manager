/* AKVERSE MINI Phase 4 — Virtual Mini simulator. All telemetry is simulated. */
(()=>{
 const $=id=>document.getElementById(id);
 const DB_NAME="akverse-mini-manager",DB_VERSION=2,STORE_PHOTOS="photos",STORE_CONTENT="content";
 const pages=["home","gallery","story","date","music","settings"];
 let db=null,photos=[],content=null,photoUrls=[],current="home",photoIndex=0,slideshow=null,rotation={x:-9,y:-16},drag=null;
 const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const openDB=()=>new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,DB_VERSION);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
 const readStore=(name,key)=>new Promise((resolve,reject)=>{const tx=db.transaction(name,"readonly"),req=key?tx.objectStore(name).get(key):tx.objectStore(name).getAll();req.onsuccess=()=>resolve(req.result||(key?null:[]));req.onerror=()=>reject(req.error);});
 const story=()=>content?.story||{},special=()=>content?.specialDate||{},settings=()=>content?.settings||{};
 const names=()=>story().coupleNames||"Samina Huda and Tashinul Huda";
 const dateValue=()=>special().date||"2026-12-27";
 const dateObj=()=>new Date(dateValue()+"T00:00:00");
 const daysUntil=()=>Math.ceil((dateObj().getTime()-new Date(new Date().toDateString()).getTime())/86400000);
 const fmtDate=()=>dateObj().toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}).toUpperCase();
 const coverPhoto=()=>photos.find(p=>p.cover)||photos[0]||null;
 const urlFor=p=>{if(!p)return "";if(!p._virtualUrl){p._virtualUrl=URL.createObjectURL(p.blob);photoUrls.push(p._virtualUrl);}return p._virtualUrl;};
 function setScreen(page){if(!pages.includes(page))return;current=page;document.querySelectorAll("[data-mini-page]").forEach(b=>b.classList.toggle("active",b.dataset.miniPage===page));renderScreen();}
 function updateClock(){const d=new Date();$("miniStatusTime").textContent=d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});}
 function renderScreen(){
  const host=$("miniScreenContent");if(!host)return;
  const p=photos.length?photos[photoIndex%photos.length]:null;let markup="";
  if(current==="home"){
   const cover=coverPhoto(),bg=cover?'<img class="mini-home-photo" src="'+urlFor(cover)+'" alt=""><div class="mini-home-shade"></div>':"";
   const remaining=daysUntil(),homeCount=remaining>0?remaining+" DAYS TO GO":remaining===0?"TODAY IS THE DAY":Math.abs(remaining)+" DAYS OF MEMORIES";
   markup=bg+'<div class="mini-home-date">'+fmtDate()+'</div><div class="mini-home-heart">♡</div><div class="mini-home-names">'+safe(names())+'</div><div class="mini-home-caption">A LITTLE WORLD OF MEMORIES</div><div class="mini-screen-sub">'+homeCount+'</div>';
  }else if(current==="gallery"){
   const image=p?'<img class="mini-gallery-image" src="'+urlFor(p)+'" alt="'+safe(p.caption||p.name)+'">':'<div class="mini-gallery-placeholder">♡</div>';
   markup='<div class="mini-screen-kicker">YOUR MEMORIES</div>'+image+'<div class="mini-screen-copy">'+safe(p?.caption||p?.name||"Your gallery is waiting")+'</div><div class="mini-screen-sub">'+(photos.length?(photoIndex+1)+" / "+photos.length:"ADD PHOTOS IN MANAGER")+'</div>';
  }else if(current==="story"){
   markup='<div class="mini-screen-kicker">A NOTE FROM THE HEART</div><div class="mini-screen-title">Our story</div><div class="mini-screen-copy">'+safe(story().personalMessage||"A little message, kept close.")+'</div><div class="mini-screen-sub">'+safe(story().specialMemory||"A memory worth keeping")+'</div>';
  }else if(current==="date"){
   const remaining=daysUntil();
   markup='<div class="mini-screen-kicker">'+safe(special().label||"A DAY TO KEEP").toUpperCase()+'</div><div class="mini-date-number">'+String(dateObj().getDate()).padStart(2,"0")+'</div><div class="mini-date-month">'+dateObj().toLocaleDateString("en-GB",{month:"long",year:"numeric"}).toUpperCase()+'</div><div class="mini-date-count">'+(remaining>0?remaining+" DAYS TO GO":remaining===0?"TODAY IS THE DAY":"A DAY TO REMEMBER")+'</div>';
  }else if(current==="music"){
   markup='<div class="mini-screen-kicker">A SONG TO REMEMBER</div><div class="mini-music-disc"><span>♫</span></div><div class="mini-screen-title">'+safe(story().favouriteSong||"Your favourite song")+'</div><div class="mini-screen-sub">'+(story().favouriteSong?"ARTWORK / TRACK INFO ONLY":"ADD A SONG IN MANAGER")+'</div>';
  }else{
   const s=settings();
   markup='<div class="mini-screen-kicker">DEVICE PREFERENCES</div><div class="mini-screen-title">Settings</div><div class="mini-settings-list">Theme <span>'+safe(s.theme||"Elegant")+'</span><br>Slideshow <span>'+(Number(s.slideInterval)||5)+'s</span><br>Brightness <span>'+(Number(s.brightness)||75)+'%</span><br>Storage <span>16 GB</span></div><div class="mini-screen-sub">SIMULATED DEVICE SETTINGS</div>';
  }
  host.innerHTML=markup;
  const idx=pages.indexOf(current);$("miniScreenDots").innerHTML=pages.map((_,i)=>'<span class="'+(i===idx?"selected":"")+'"></span>').join("");
  $("miniPhotoCount").textContent=photos.length+" photos";
  const size=photos.reduce((n,p)=>n+(p.size||p.blob?.size||0),0);
  $("miniStorageUsed").textContent=(size/1048576).toFixed(2)+" MB";
  $("miniBattery").textContent="86%";updateClock();
 }
 function nextPage(){const i=pages.indexOf(current);setScreen(pages[(i+1)%pages.length]);}
 function previousPage(){const i=pages.indexOf(current);setScreen(pages[(i+pages.length-1)%pages.length]);}
 function nextPhoto(delta){if(!photos.length)return;photoIndex=(photoIndex+delta+photos.length)%photos.length;setScreen("gallery");}
 function stopSlideshow(){if(slideshow){clearInterval(slideshow);slideshow=null;}$("miniSlideshow").textContent="▶ Start slideshow";}
 function toggleSlideshow(){if(slideshow){stopSlideshow();return;}if(!photos.length){window.alert("Add photographs in the Photo gallery first.");return;}setScreen("gallery");slideshow=setInterval(()=>nextPhoto(1),(Number(settings().slideInterval)||5)*1000);$("miniSlideshow").textContent="Ⅱ Pause slideshow";}
 function sleep(){stopSlideshow();$("miniSleepOverlay").hidden=false;}
 function wake(){$("miniSleepOverlay").hidden=true;}
 function applyBrightness(value){const v=Math.max(15,Math.min(100,Number(value)||75));$("miniBrightness").value=v;$("miniBrightnessValue").textContent=v+"%";$("miniScreen").style.setProperty("--mini-brightness",String(v/100));}
 function setRotation(x,y){rotation={x:Math.max(-28,Math.min(28,x)),y:Math.max(-35,Math.min(35,y))};$("virtualDevice").style.transform="rotateX("+rotation.x+"deg) rotateY("+rotation.y+"deg)";}
 function bind(){
  document.querySelectorAll("[data-mini-page]").forEach(b=>b.addEventListener("click",()=>{wake();stopSlideshow();setScreen(b.dataset.miniPage);}));
  $("miniPrevious").addEventListener("click",()=>{wake();if(current==="gallery")nextPhoto(-1);else previousPage();});
  $("miniNext").addEventListener("click",()=>{wake();if(current==="gallery")nextPhoto(1);else nextPage();});
  $("miniSlideshow").addEventListener("click",toggleSlideshow);$("miniSleep").addEventListener("click",sleep);
  $("miniSleepOverlay").addEventListener("click",wake);
  $("miniBrightness").addEventListener("input",e=>applyBrightness(e.target.value));
  $("miniResetView").addEventListener("click",()=>setRotation(-9,-16));
  $("miniScreen").addEventListener("click",e=>{if(e.target.closest("button"))return;if(current==="gallery")nextPhoto(1);else nextPage();});
  const wrap=$("virtualDeviceWrap");
  wrap.addEventListener("pointerdown",e=>{if(e.target.closest(".virtual-screen"))return;drag={x:e.clientX,y:e.clientY,rx:rotation.x,ry:rotation.y};wrap.setPointerCapture?.(e.pointerId);});
  wrap.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;setRotation(drag.rx-dy*.35,drag.ry+dx*.4);});
  ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>wrap.addEventListener(ev,()=>{drag=null;}));
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stopSlideshow();});
 }
 async function init(){
  try{
   db=await openDB();const result=await Promise.all([readStore(STORE_PHOTOS),readStore(STORE_CONTENT,"content")]);
   photos=result[0].sort((a,b)=>(a.order??0)-(b.order??0));content=result[1];photoIndex=Math.max(0,photos.findIndex(p=>p.cover));
   applyBrightness(Number(settings().brightness)||75);bind();setScreen("home");updateClock();setInterval(updateClock,15000);
  }catch(e){
   console.error("Virtual Mini could not read Manager storage",e);
   $("miniScreenContent").innerHTML='<div class="mini-screen-kicker">LOCAL STORAGE</div><div class="mini-screen-title">Not ready</div><div class="mini-screen-copy">Open the Manager once and allow local storage, then reload Virtual Mini.</div>';
   bind();
  }
 }
 init();
})();