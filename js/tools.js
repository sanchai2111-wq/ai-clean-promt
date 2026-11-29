// ---------- เครื่องมือ AI ที่แนะนำตามประเภทงาน ----------
// price: free = มีแบบฟรี, part = ฟรีบางส่วน/มีเครดิตฟรีจำกัด, paid = ต้องเสียเงิน
// q: ลิงก์ที่ใส่พรอมต์ให้อัตโนมัติได้ (ถ้าไม่มี แอพจะคัดลอกพรอมต์ให้แล้วเปิดเว็บ)
const AI_TOOLS = {
  chatgpt:   {name:"ChatGPT",            by:"OpenAI",     url:"https://chatgpt.com/",                       q:"https://chatgpt.com/?q=",          price:"free", use:"เขียน แปล สรุป สร้างภาพ"},
  claude:    {name:"Claude",             by:"Anthropic",  url:"https://claude.ai/new",                      q:"https://claude.ai/new?q=",         price:"free", use:"เขียนเอกสาร สรุป วิเคราะห์ไฟล์"},
  gemini:    {name:"Gemini",             by:"Google",     url:"https://gemini.google.com/app",              price:"free", use:"เขียน สร้างภาพ ถอดเสียง อ่านไฟล์"},
  copilot:   {name:"Microsoft Copilot",  by:"Microsoft",  url:"https://copilot.microsoft.com/",             price:"free", use:"เขียน ค้นหา สร้างภาพ"},
  perplexity:{name:"Perplexity",         by:"Perplexity", url:"https://www.perplexity.ai/",                 q:"https://www.perplexity.ai/search?q=", price:"free", use:"ค้นหาข้อมูลพร้อมแหล่งอ้างอิง"},
  deepseek:  {name:"DeepSeek",           by:"DeepSeek",   url:"https://chat.deepseek.com/",                 price:"free", use:"เขียน วิเคราะห์ คำนวณ"},
  grok:      {name:"Grok",               by:"xAI",        url:"https://grok.com/",                          price:"free", use:"เขียน สร้างภาพ"},
  notebooklm:{name:"NotebookLM",         by:"Google",     url:"https://notebooklm.google.com/",             price:"free", use:"สรุปเอกสาร/เสียง ทำสื่อการเรียน"},
  aistudio:  {name:"Google AI Studio",   by:"Google",     url:"https://aistudio.google.com/",               price:"free", use:"ถอดเสียง วิเคราะห์ไฟล์ยาว"},
  gamma:     {name:"Gamma",              by:"Gamma",      url:"https://gamma.app/",                         price:"part", use:"สร้างสไลด์และเอกสารอัตโนมัติ"},
  canva:     {name:"Canva AI",           by:"Canva",      url:"https://www.canva.com/",                     price:"part", use:"ออกแบบป้าย โพสต์ ใบงาน สไลด์"},
  ideogram:  {name:"Ideogram",           by:"Ideogram",   url:"https://ideogram.ai/",                       price:"part", use:"ภาพที่มีตัวอักษร ป้าย โลโก้"},
  imagefx:   {name:"Google ImageFX",     by:"Google Labs",url:"https://labs.google/fx/tools/image-fx",      price:"free", use:"สร้างภาพคุณภาพสูง"},
  whisk:     {name:"Google Whisk",       by:"Google Labs",url:"https://labs.google/fx/tools/whisk",         price:"free", use:"รวมภาพต้นแบบ เปลี่ยนสไตล์"},
  bingimg:   {name:"Bing Image Creator", by:"Microsoft",  url:"https://www.bing.com/images/create",         price:"free", use:"สร้างภาพฟรี"},
  designer:  {name:"Microsoft Designer", by:"Microsoft",  url:"https://designer.microsoft.com/",            price:"free", use:"ออกแบบโพสต์ แก้ภาพ"},
  leonardo:  {name:"Leonardo AI",        by:"Leonardo",   url:"https://app.leonardo.ai/",                   price:"part", use:"ภาพศิลปะ ภาพสินค้า"},
  firefly:   {name:"Adobe Firefly",      by:"Adobe",      url:"https://firefly.adobe.com/",                 price:"part", use:"แก้ภาพ เติม/ลบวัตถุ"},
  cleanup:   {name:"Cleanup.pictures",   by:"Cleanup",    url:"https://cleanup.pictures/",                  price:"part", use:"ลบสิ่งของในรูป"},
  midjourney:{name:"Midjourney",         by:"Midjourney", url:"https://www.midjourney.com/",                price:"paid", use:"ภาพศิลปะระดับสูง"},
  suno:      {name:"Suno",               by:"Suno",       url:"https://suno.com/create",                    price:"part", use:"สร้างเพลงพร้อมเสียงร้อง"},
  udio:      {name:"Udio",               by:"Udio",       url:"https://www.udio.com/",                      price:"part", use:"สร้างเพลง"},
  flow:      {name:"Google Flow",        by:"Google Labs",url:"https://labs.google/fx/tools/flow",          price:"part", use:"สร้างวิดีโอจากข้อความ/รูป (Veo)"},
  kling:     {name:"Kling AI",           by:"Kuaishou",   url:"https://klingai.com/",                       price:"part", use:"รูปเป็นวิดีโอ ข้อความเป็นวิดีโอ"},
  hailuo:    {name:"Hailuo AI",          by:"MiniMax",    url:"https://hailuoai.video/",                    price:"part", use:"สร้างวิดีโอสั้น"},
  pika:      {name:"Pika",               by:"Pika",       url:"https://pika.art/",                          price:"part", use:"วิดีโอสั้น เอฟเฟกต์"},
  runway:    {name:"Runway",             by:"Runway",     url:"https://runwayml.com/",                      price:"part", use:"ตัดต่อและสร้างวิดีโอ"},
  capcut:    {name:"CapCut",             by:"CapCut",     url:"https://www.capcut.com/",                    price:"part", use:"ตัดต่อคลิป ซับไตเติล เสียงพากย์"},
};
const PRICE_LABEL = {free:"มีแบบฟรี", part:"ฟรีบางส่วน", paid:"ต้องเสียเงิน"};

// เครื่องมือของแต่ละประเภทงาน เรียงจากแนะนำมากที่สุด
const CAT_TOOLS = {
  doc:    ["chatgpt","gemini","claude","copilot","deepseek","canva"],
  note:   ["chatgpt","gemini","notebooklm","claude","copilot","aistudio"],
  edit:   ["chatgpt","claude","gemini","copilot","deepseek"],
  report: ["chatgpt","claude","gemini","notebooklm","copilot","gamma","perplexity"],
  swap:   ["gemini","chatgpt","whisk","firefly","copilot","grok","leonardo"],
  remove: ["gemini","cleanup","firefly","chatgpt","designer","canva"],
  sign:   ["ideogram","canva","chatgpt","gemini","designer","bingimg"],
  art:    ["gemini","imagefx","chatgpt","bingimg","leonardo","ideogram","midjourney"],
  decor:  ["gemini","chatgpt","imagefx","bingimg","leonardo","firefly"],
  biz:    ["chatgpt","claude","gemini","perplexity","copilot","gamma"],
  ads:    ["chatgpt","gemini","claude","canva","ideogram","capcut","copilot"],
  content:["chatgpt","gemini","claude","canva","capcut","perplexity"],
  music:  ["suno","udio","chatgpt","gemini","claude"],
  clip:   ["flow","kling","hailuo","capcut","pika","runway","chatgpt","gemini"],
  script: ["chatgpt","claude","gemini","capcut","copilot"],
  teach:  ["chatgpt","gemini","notebooklm","claude","canva","gamma"],
  sheet:  ["chatgpt","gemini","claude","canva","notebooklm","gamma"],
  train:  ["chatgpt","claude","gemini","gamma","notebooklm","canva"],
  daily:  ["chatgpt","gemini","claude","copilot","deepseek"],
};

// คำอธิบายสั้นของแต่ละประเภทงาน (แสดงหัวพื้นที่ทำงานด้านขวา)
const CAT_DESC = {
  doc:"ร่างหนังสือราชการ บันทึกข้อความ หนังสือขออนุญาต และเอกสารธุรกิจ ให้รูปแบบถูกต้องพร้อมใช้",
  note:"สรุปการประชุม จดบันทึกงานประจำวัน แยกมติ งานที่ต้องทำ และผู้รับผิดชอบ",
  edit:"แก้คำผิด เกลาภาษาให้สุภาพหรือกระชับขึ้น โดยคงความหมายเดิม",
  report:"รายงานผลการดำเนินงาน รายงานโครงการ พร้อมบทสรุปผู้บริหารและตารางตัวเลข",
  swap:"เปลี่ยนชุด ฉากหลัง หรือสไตล์ของรูป โดยคงใบหน้าเดิมของบุคคลในรูป",
  remove:"ลบคน สิ่งของ สายไฟ หรือตัวหนังสือออกจากรูป ให้พื้นหลังกลมกลืน",
  sign:"ออกแบบป้ายร้าน ป้ายไวนิล ป้ายประกาศ ให้อ่านง่ายและพร้อมพิมพ์",
  art:"สร้างภาพศิลปะ ภาพวาด ภาพประกอบ ตามสไตล์และบรรยากาศที่ต้องการ",
  decor:"ออกแบบการตกแต่งห้อง ร้าน เวที หรือสถานที่จัดงาน",
  biz:"วางแผนธุรกิจ วิเคราะห์ SWOT ประมาณการต้นทุนและรายได้",
  ads:"เขียนคำโฆษณา พาดหัว และ Call to Action สำหรับโปรโมชันและสินค้า",
  content:"สร้างโพสต์โซเชียลมีเดีย คอนเทนต์ให้ความรู้ รีวิว และไอเดียภาพประกอบ",
  music:"แต่งเนื้อเพลง กำหนดแนวเพลง อารมณ์ จังหวะ แล้วนำไปสร้างเพลงจริงใน Suno หรือ Udio",
  clip:"วางแผนคลิปสั้นแบบแบ่งช็อต พร้อมภาพ เสียงพากย์ และข้อความบนจอ แล้วสร้างวิดีโอด้วย AI",
  script:"เขียนบทพิธีกร บทพูดนำเสนอ บทละคร ให้พูดตามได้ทันที",
  teach:"ออกแบบแผนการสอน กิจกรรม และการวัดผล สำหรับทุกระดับชั้น",
  sheet:"ทำใบงาน แบบฝึกหัด คู่มือใช้งาน พร้อมคำชี้แจงและเฉลย",
  train:"ออกแบบหลักสูตรและคู่มืออบรม แบ่งโมดูล มีกิจกรรมและแบบทดสอบ",
  daily:"จัดตารางชีวิต เมนูอาหาร แผนออกกำลังกาย ให้ทำได้จริงทุกวัน",
};

function toolsFor(c){
  const ids = (CAT_TOOLS[c.id] || ["chatgpt","gemini","claude"]).slice();
  // มีไฟล์เสียงหรือเอกสารแนบ: แนะนำเครื่องมือที่อ่านไฟล์ได้ดีเพิ่ม
  const kinds = new Set((S.files||[]).map(f=>f.kind));
  if((kinds.has("audio")||kinds.has("pdf")||kinds.has("doc")) && !ids.includes("notebooklm")) ids.push("notebooklm");
  if(kinds.has("audio") && !ids.includes("gemini")) ids.unshift("gemini");
  return ids.map(id=>({id, ...AI_TOOLS[id]})).filter(t=>t.name);
}

function renderTools(){
  const c = CATS[S.cat], list = toolsFor(c), raw = $("prompt").dataset.raw || "";
  $("aiCount").textContent = `${list.length} เครื่องมือสำหรับ${c.name}`;
  $("aiTools").innerHTML = list.map((t,i)=>{
    const href = t.q && raw.length < 6000 ? t.q + encodeURIComponent(raw) : t.url;
    return `<a class="ai-card${i===0?" top":""}" href="${esc(href)}" target="_blank" rel="noopener" data-tool="${t.id}">
      <span class="ai-name">${esc(t.name)}${i===0?' <span class="ai-rec">แนะนำ</span>':""}</span>
      <span class="ai-use">${esc(t.use)}</span>
      <span class="ai-meta"><span class="price p-${t.price}">${PRICE_LABEL[t.price]}</span><span>ต้องสมัคร + เข้าสู่ระบบ</span></span>
      <span class="ai-go">${t.q && raw.length < 6000 ? "เปิดพร้อมพรอมต์ ↗" : "คัดลอกแล้วเปิด ↗"}</span>
    </a>`;
  }).join("");
}
$("aiTools").addEventListener("click", e=>{
  const a = e.target.closest("[data-tool]"); if(!a) return;
  const t = AI_TOOLS[a.dataset.tool], raw = $("prompt").dataset.raw;
  addHistory();
  // คัดลอกพรอมต์ทุกครั้ง เผื่อเว็บนั้นไม่รับพรอมต์ทางลิงก์ แล้วปล่อยให้ลิงก์เปิดแท็บใหม่ตามปกติ
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(raw).then(()=>flash(`คัดลอกแล้ว วางพรอมต์ใน ${t.name} ได้เลย`), ()=>{});
  }
});
