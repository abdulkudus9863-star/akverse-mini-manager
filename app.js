const pages=["overview","photos","story","date","virtual-mini","settings","transfer"];
const titles={overview:"Overview",photos:"Photo gallery",story:"Love story",date:"Special date","virtual-mini":"Virtual Mini",settings:"Device settings",transfer:"Transfer center"};
const $=id=>document.getElementById(id);
let photos=[],activeFilter="all",db=null,storySaved=false,dateSaved=false;
const DB_NAME="akverse-mini-manager",DB_VERSION=2,STORE="photos",CONTENT_STORE="content";
function showPage(name){pages.forEach(p=>$("page-"+p).classList.toggle("active",p===name));document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));$("crumbTitle").textContent=titles[name]||"Overview";window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.goto)));
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2500)}
function openDB(){return new Promise((resolve,reject)=>{if(!("indexedDB" in window)){reject(new Error("IndexedDB is not available in this browser"));return;}const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:"id"});if(!d.objectStoreNames.contains(CONTENT_STORE))d.createObjectStore(CONTENT_STORE,{keyPath:"id"});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function txDone(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error("Database transaction aborted"));});}
async function persistPhoto(p){if(!db)return;const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(p);await txDone(tx);}
async function deletePhoto(id){const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).delete(id);await txDone(tx);}
async function loadPhotos(){const tx=db.transaction(STORE,"readonly");const req=tx.objectStore(STORE).getAll();return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);});}
function updateProgress(){const done=[photos.length>0,storySaved,dateSaved,true].filter(Boolean).length;$("progressBar").style.width=(done/4*100)+"%";$("progressText").textContent=done+" of 4 sections prepared";$("progressPct").textContent=Math.round(done/4*100)+"%";}
function bytesLabel(n){return n<1024*1024?(n/1024).toFixed(0)+" KB":(n/1024/1024).toFixed(2)+" MB";}
function makeId(){return "p_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,8);}
async function compressImage(file){
  if(!/^image\/(jpeg|png|webp)$/.test(file.type))throw new Error("Unsupported file type");
  if(file.size>20*1024*1024)throw new Error("Each original image must be under 20 MB");
  const bitmap=await createImageBitmap(file);
  const max=1200,scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
  const w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale));
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext("2d",{alpha:false});ctx.fillStyle="#111";ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);bitmap.close?.();
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.82));
  if(!blob)throw new Error("Could not process this image");
  return {blob,width:w,height:h,size:blob.size,type:"image/jpeg"};
}
function blobURL(blob){return URL.createObjectURL(blob);}
function revokeURLs(){photos.forEach(p=>{if(p._url)URL.revokeObjectURL(p._url);});}
async function addFiles(fileList){
  const files=[...fileList];if(!files.length)return;
  const room=30-photos.length;if(room<=0){toast("Gallery limit reached: 30 photos.");return;}
  let added=0,failed=0;
  toast("Preparing photographs…");
  for(const file of files.slice(0,room)){
    try{
      const data=await compressImage(file);
      const p={id:makeId(),name:file.name,caption:"",category:"couple",blob:data.blob,width:data.width,height:data.height,size:data.size,addedAt:Date.now(),order:photos.length,cover:photos.length===0};
      await persistPhoto(p);photos.push(p);added++;
    }catch(e){failed++;console.warn(e);}
  }
  renderPhotos();toast(added+" photo(s) added"+(failed?", "+failed+" could not be processed":""));
}
function filteredPhotos(){
  let list=[...photos];if(activeFilter!=="all")list=list.filter(p=>p.category===activeFilter);
  const sort=$("sortPhotos")?.value||"added";
  if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
  else if(sort==="size")list.sort((a,b)=>a.size-b.size);
  else list.sort((a,b)=>a.order-b.order);
  return list;
}
function renderPhotos(){
  revokeURLs();
  const grid=$("photoGrid");grid.innerHTML="";
  const list=filteredPhotos();
  if(!list.length){grid.innerHTML='<div class="empty-state"><span>▧</span><b>'+(photos.length?"No photos in this category":"Your gallery is waiting")+'</b><small>'+(photos.length?"Choose another filter to see your photos.":"Add photographs to begin your collection.")+'</small></div>';}
  list.forEach(p=>{
    const tile=document.createElement("article");tile.className="photo-tile"+(p.cover?" cover":"");
    const wrap=document.createElement("div");wrap.className="photo-image-wrap";
    const img=document.createElement("img");p._url=blobURL(p.blob);img.src=p._url;img.alt=p.caption||p.name;img.loading="lazy";
    wrap.append(img);if(p.cover){const badge=document.createElement("span");badge.className="photo-cover-label";badge.textContent="COVER";wrap.append(badge);}
    const meta=document.createElement("div");meta.className="photo-meta";
    const filename=document.createElement("div");filename.className="photo-name";filename.textContent=p.name;filename.title=p.name;
    const caption=document.createElement("input");caption.placeholder="Add a caption…";caption.value=p.caption||"";caption.setAttribute("aria-label","Photo caption");caption.addEventListener("change",async()=>{p.caption=caption.value;await persistPhoto(p);toast("Caption saved");});
    const category=document.createElement("select");category.setAttribute("aria-label","Photo category");
    [["couple","Couple"],["ceremony","Ceremony"],["family","Family"],["details","Details"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;category.append(o);});category.value=p.category;category.addEventListener("change",async()=>{p.category=category.value;await persistPhoto(p);renderPhotos();});
    const info=document.createElement("small");info.className="field-hint";info.textContent=p.width+" × "+p.height+" · "+bytesLabel(p.size);
    const actions=document.createElement("div");actions.className="photo-actions";
    const cover=document.createElement("button");cover.textContent=p.cover?"♥ Cover":"♡ Cover";cover.disabled=!!p.cover;cover.onclick=()=>setCover(p.id);
    const up=document.createElement("button");up.textContent="↑";up.title="Move earlier";up.disabled=p.order===0;up.onclick=()=>movePhoto(p.id,-1);
    const down=document.createElement("button");down.textContent="↓";down.title="Move later";down.disabled=p.order===photos.length-1;down.onclick=()=>movePhoto(p.id,1);
    const del=document.createElement("button");del.textContent="Remove";del.onclick=()=>removePhoto(p.id);
    actions.append(cover,up,down,del);meta.append(filename,caption,category,info,actions);tile.append(wrap,meta);grid.append(tile);
  });
  const total=photos.reduce((s,p)=>s+p.size,0);
  $("photoCount").textContent=photos.length;$("photoCountLabel").textContent=photos.length;$("photoCountSide").textContent=photos.length;
  $("filterAll").textContent=photos.length;$("coverStatus").textContent=photos.some(p=>p.cover)?"Selected":"Not selected";$("photoSize").textContent=bytesLabel(total);
  $("transferPhotos").textContent=photos.length+" selected";
  updateProgress();
}
async function setCover(id){photos.forEach(p=>p.cover=p.id===id);await Promise.all(photos.map(p=>persistPhoto(p)));renderPhotos();toast("Cover photo updated");}
async function movePhoto(id,delta){const i=photos.findIndex(p=>p.id===id),j=i+delta;if(i<0||j<0||j>=photos.length)return;[photos[i],photos[j]]=[photos[j],photos[i]];photos.forEach((p,k)=>p.order=k);await Promise.all(photos.map(p=>persistPhoto(p)));renderPhotos();}
async function removePhoto(id){const p=photos.find(x=>x.id===id);if(!p)return;await deletePhoto(id);photos=photos.filter(x=>x.id!==id);if(p.cover&&photos.length)await setCover(photos[0].id);else renderPhotos();toast("Photo removed from this browser draft");}
$("choosePhotos").addEventListener("click",()=>$("photoInput").click());
$("photoInput").addEventListener("change",e=>{addFiles(e.target.files);e.target.value="";});
$("clearPhotos").addEventListener("click",async()=>{if(!photos.length)return;if(!confirm("Remove all photographs from this browser draft?"))return;const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).clear();await txDone(tx);photos=[];renderPhotos();toast("Gallery cleared");});
$("sortPhotos").addEventListener("change",renderPhotos);
document.querySelectorAll("[data-filter]").forEach(b=>b.addEventListener("click",()=>{activeFilter=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));renderPhotos();}));
const dz=$("dropZone");dz.addEventListener("dragover",e=>{e.preventDefault();dz.classList.add("dragging")});dz.addEventListener("dragleave",()=>dz.classList.remove("dragging"));dz.addEventListener("drop",e=>{e.preventDefault();dz.classList.remove("dragging");addFiles(e.dataTransfer.files);});
$("exportManifest").addEventListener("click",()=>{const data=photos.map(({id,name,caption,category,width,height,size,order,cover})=>({id,name,caption,category,width,height,size,order,cover}));const blob=new Blob([JSON.stringify({app:"AKVERSE MINI Manager",version:2,photos:data},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="akverse-mini-photo-list.json";a.click();URL.revokeObjectURL(a.href);toast("Photo list exported");});
function updateStoryPreview(){$("messagePreview").textContent=$("personalMessage").value||"Your message will appear here";$("namesPreview").textContent=$("coupleNames").value||"Their names";}
["personalMessage","coupleNames"].forEach(id=>$(id).addEventListener("input",()=>{updateStoryPreview();storySaved=false;$("storySaveState").textContent="Unsaved changes"}));
$("saveStory").addEventListener("click",()=>{storySaved=true;$("storySaveState").textContent="Saved in this preview";$("transferNames").textContent=$("coupleNames").value?"Prepared":"Not saved";updateProgress();toast("Details saved in this browser preview");});
function updateDatePreview(){const val=$("weddingDate").value;if(val){const d=new Date(val+"T00:00:00");$("dateDay").textContent=String(d.getDate()).padStart(2,"0");$("dateMonth").textContent=d.toLocaleDateString("en-GB",{month:"long",year:"numeric"}).toUpperCase();$("transferDate").textContent=d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});} $("dateLabelPreview").textContent=($("dateLabel").value||"Special day").toUpperCase();}
["weddingDate","dateLabel","dateStyle"].forEach(id=>$(id).addEventListener("input",()=>{updateDatePreview();dateSaved=false;$("dateSaveState").textContent="Unsaved changes"}));
$("saveDate").addEventListener("click",()=>{dateSaved=true;$("dateSaveState").textContent="Saved in this preview";updateProgress();toast("Special date saved in this browser preview");});
$("brightness").addEventListener("input",e=>$("brightnessValue").textContent=e.target.value+"%");
["themeSelect","slideInterval","transitionSelect","homeScreen","brightness"].forEach(id=>$(id).addEventListener("change",()=>toast("Preference updated in preview")));
async function init(){try{db=await openDB();photos=await loadPhotos();photos.sort((a,b)=>a.order-b.order);renderPhotos();}catch(e){console.error(e);toast("Local photo database unavailable in this browser");}updateStoryPreview();updateDatePreview();updateProgress();}
init();