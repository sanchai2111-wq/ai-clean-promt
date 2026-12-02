// ---------- storage (เก็บเฉพาะในเครื่องของผู้ใช้) ----------
const STORE = {
  get(k, d){ try{ const v = localStorage.getItem("aiclean:"+k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem("aiclean:"+k, JSON.stringify(v)); }catch(e){} },
};
const HISTORY_MAX = 50;

function snapshot(){
  return {cat:S.cat, idea:S.idea, sel:{...S.sel}, extra:S.extra, keepFace:S.keepFace, lang:S.lang, variant:S.variant, ai:currentTool().id};
}
let draftTimer;
function saveDraft(){ clearTimeout(draftTimer); draftTimer = setTimeout(()=>STORE.set("draft", snapshot()), 300); }

function addHistory(){
  const list = STORE.get("history", []);
  const item = {id:Date.now().toString(36), at:Date.now(), state:snapshot(), prompt:$("prompt").dataset.raw};
  if(list[0] && list[0].prompt === item.prompt) return;
  list.unshift(item);
  STORE.set("history", list.slice(0, HISTORY_MAX));
  renderLists();
}
function toggleFav(){
  const favs = STORE.get("favs", []);
  const raw = $("prompt").dataset.raw;
  const i = favs.findIndex(f=>f.prompt===raw);
  if(i>=0){ favs.splice(i,1); flash("นำออกจากรายการโปรดแล้ว"); }
  else { favs.unshift({id:Date.now().toString(36), at:Date.now(), state:snapshot(), prompt:raw}); flash("บันทึกเป็นรายการโปรดแล้ว"); }
  STORE.set("favs", favs);
  renderLists(); syncFavBtn();
}
function syncFavBtn(){
  const on = STORE.get("favs", []).some(f=>f.prompt===$("prompt").dataset.raw);
  $("fav").setAttribute("aria-pressed", on);
  $("fav").textContent = on ? "★ บันทึกแล้ว" : "☆ บันทึก";
}

function loadState(st){
  if(!st || !CATS[st.cat]) return;
  Object.assign(S, {cat:st.cat, idea:st.idea||"", sel:{...(st.sel||{})}, extra:st.extra||"", keepFace:st.keepFace!==false, lang:st.lang==="en"?"en":"th", variant:st.variant||0, file:null});
  S.openTip = null; S.tipDone[S.cat] = [];
  if(st.ai && AI_TOOLS[st.ai]) pickTool(st.ai);
  if(S.photoUrl){ URL.revokeObjectURL(S.photoUrl); S.photoUrl=null; }
  clearFiles();
  $("idea").value = S.idea; $("extra").value = S.extra;
  $("lang-th").setAttribute("aria-pressed", S.lang==="th"); $("lang-en").setAttribute("aria-pressed", S.lang==="en");
  renderCats(); renderStep2(); renderOpts(); update();
}

function fmtDate(t){
  try{ return new Date(t).toLocaleString("th-TH",{day:"numeric",month:"short",year:"2-digit",hour:"2-digit",minute:"2-digit"}); }catch(e){ return ""; }
}
function listHTML(items, kind){
  if(!items.length) return `<p class="empty">${kind==="favs" ? "ยังไม่มีรายการโปรด กด ☆ บันทึก ที่กล่องพรอมต์เพื่อเก็บพรอมต์ที่ชอบไว้ใช้ซ้ำ" : "ยังไม่มีประวัติ พรอมต์ที่คุณคัดลอกจะถูกเก็บไว้ที่นี่โดยอัตโนมัติ"}</p>`;
  return `<ul class="saved">${items.map(it=>{
    const c = CATS[it.state.cat];
    return `<li><div class="saved-h"><span class="badge">${esc(c?c.name:"")}</span><time>${fmtDate(it.at)}</time></div>
      <p class="saved-idea">${esc(it.state.idea||"")}</p>
      <div class="saved-a"><button type="button" class="btn sm" data-act="open" data-kind="${kind}" data-id="${it.id}">เปิดแก้ไข</button>
      <button type="button" class="btn ghost sm" data-act="copy" data-kind="${kind}" data-id="${it.id}">คัดลอก</button>
      <button type="button" class="btn link sm" data-act="del" data-kind="${kind}" data-id="${it.id}">ลบ</button></div></li>`;
  }).join("")}</ul>`;
}
function renderLists(){
  const h = STORE.get("history", []), f = STORE.get("favs", []);
  $("historyList").innerHTML = listHTML(h, "history");
  $("favList").innerHTML = listHTML(f, "favs");
  $("clearHistory").hidden = !h.length;
  $("cnt-history").textContent = h.length || "";
  $("cnt-favs").textContent = f.length || "";
}
document.addEventListener("click", e=>{
  const b = e.target.closest("[data-act]"); if(!b) return;
  const key = b.dataset.kind, list = STORE.get(key, []), it = list.find(x=>x.id===b.dataset.id);
  if(!it) return;
  if(b.dataset.act==="open"){ loadState(it.state); location.hash = "#write"; window.scrollTo({top:0}); }
  if(b.dataset.act==="copy"){
    const done = ()=>flash("คัดลอกแล้ว");
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(it.prompt).then(done, ()=>flash("คัดลอกไม่สำเร็จ ลองเปิดแก้ไขแล้วคัดลอกจากกล่องพรอมต์"));
  }
  if(b.dataset.act==="del"){ STORE.set(key, list.filter(x=>x.id!==it.id)); renderLists(); syncFavBtn(); }
});

// clearing history asks for confirmation inside the page
$("clearHistory").addEventListener("click", ()=>{
  const b = $("clearHistory");
  if(b.dataset.armed){ STORE.set("history", []); renderLists(); delete b.dataset.armed; b.textContent = "ล้างประวัติทั้งหมด"; flash("ล้างประวัติแล้ว"); return; }
  b.dataset.armed = "1"; b.textContent = "กดอีกครั้งเพื่อยืนยัน";
  setTimeout(()=>{ delete b.dataset.armed; b.textContent = "ล้างประวัติทั้งหมด"; }, 4000);
});

// ---------- open in AI tools ----------
$("fav").addEventListener("click", toggleFav);
// ---------- เมนูประเภทงานบนมือถือ (เลื่อนออกมาจากด้านซ้าย) ----------
function openCats(){ document.body.classList.add("cats-open"); $("scrim").hidden=false; setTimeout(()=>{ const cur=document.querySelector('.cat-item[aria-current="true"]'); (cur||$("catSearch")).focus({preventScroll:false}); },50); }
function closeCats(){ if(!document.body.classList.contains("cats-open")) return; document.body.classList.remove("cats-open"); $("scrim").hidden=true; }
$("openCats").addEventListener("click", openCats);
$("closeCats").addEventListener("click", closeCats);
$("scrim").addEventListener("click", closeCats);
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeCats(); });
$("catSearch").addEventListener("input", renderCats);
if(navigator.share){
  $("share").hidden = false;
  $("share").addEventListener("click", ()=>{ navigator.share({title:"พรอมต์จาก AI CLEAN", text:$("prompt").dataset.raw}).catch(()=>{}); });
}
$("reset").addEventListener("click", ()=>{
  loadState({cat:S.cat, idea:"", sel:{}, extra:"", keepFace:true, lang:S.lang, variant:0, ai:currentTool().id});
  $("idea").focus();
});
$("mCopy").addEventListener("click", ()=>$("copy").click());
$("mView").addEventListener("click", ()=>$("resultCard").scrollIntoView({behavior:"smooth", block:"start"}));

// ---------- views (hash routing) ----------
const VIEWS = ["write","history","favs","help","about"];
function route(){
  const v = (location.hash||"#write").slice(1);
  const cur = VIEWS.includes(v) ? v : "write";
  VIEWS.forEach(n=>{ $("view-"+n).hidden = n!==cur; });
  document.querySelectorAll("[data-nav]").forEach(a=>a.setAttribute("aria-current", a.dataset.nav===cur ? "page" : "false"));
  $("mbar").hidden = cur!=="write";
  if(cur!=="write") window.scrollTo({top:0});
}
window.addEventListener("hashchange", route);

// ---------- theme ----------
function applyTheme(t){
  if(t==="light"||t==="dark") document.documentElement.setAttribute("data-theme", t);
  else document.documentElement.removeAttribute("data-theme");
  const label = {light:"สว่าง", dark:"มืด", auto:"ตามเครื่อง"}[t||"auto"];
  $("theme").textContent = "ธีม: " + label;
}
$("theme").addEventListener("click", ()=>{
  const order = ["auto","light","dark"];
  const next = order[(order.indexOf(STORE.get("theme","auto"))+1)%3];
  STORE.set("theme", next); applyTheme(next);
});

// ---------- install (PWA) ----------
let installEvt = null;
window.addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); installEvt = e; $("install").hidden = false; });
$("install").addEventListener("click", async ()=>{
  if(!installEvt) return;
  installEvt.prompt();
  try{ await installEvt.userChoice; }catch(e){}
  installEvt = null; $("install").hidden = true;
});
window.addEventListener("appinstalled", ()=>{ $("install").hidden = true; flash("ติดตั้งแอพแล้ว"); });
if("serviceWorker" in navigator && location.protocol.startsWith("http")){
  window.addEventListener("load", ()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}

// ---------- init ----------
applyTheme(STORE.get("theme","auto"));
$("idea").value=S.idea; $("extra").value=S.extra;
renderCats(); renderStep2(); renderOpts(); update();
const draft = STORE.get("draft", null);
if(draft) loadState(draft);
renderLists(); route();
