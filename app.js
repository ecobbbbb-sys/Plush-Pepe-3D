const $=s=>document.querySelector(s);
const catalog=[
{id:"plush",name:"Plush Pepe",emoji:"🐸",model:"Plush",bg:"linear-gradient(135deg,#62c99b,#267c67)",rarity:"Коллекционная модель"},
{id:"durov",name:"Durov's Cap",emoji:"🧢",model:"Cap",bg:"linear-gradient(135deg,#74b7f4,#355cba)",rarity:"Коллекционная модель"},
{id:"heart",name:"Heart Locket",emoji:"💝",model:"Locket",bg:"linear-gradient(135deg,#f58ab2,#a13c73)",rarity:"Коллекционная модель"},
{id:"bunny",name:"Jelly Bunny",emoji:"🐰",model:"Jelly",bg:"linear-gradient(135deg,#b79af5,#6844b4)",rarity:"Коллекционная модель"},
{id:"potion",name:"Magic Potion",emoji:"🧪",model:"Potion",bg:"linear-gradient(135deg,#61d4d0,#277a9c)",rarity:"Коллекционная модель"},
{id:"hat",name:"Santa Hat",emoji:"🎅",model:"Hat",bg:"linear-gradient(135deg,#f58b8b,#a92e45)",rarity:"Коллекционная модель"},
{id:"rocket",name:"Rocket",emoji:"🚀",model:"Rocket",bg:"linear-gradient(135deg,#f4c66e,#bb6b29)",rarity:"Демо-модель"},
{id:"trophy",name:"Trophy",emoji:"🏆",model:"Trophy",bg:"linear-gradient(135deg,#f5d477,#aa7a26)",rarity:"Демо-модель"},
{id:"gem",name:"Gem",emoji:"💎",model:"Gem",bg:"linear-gradient(135deg,#79d8f5,#3766c7)",rarity:"Демо-модель"},
{id:"flower",name:"Flower",emoji:"🌹",model:"Flower",bg:"linear-gradient(135deg,#f5a1c3,#a34a7d)",rarity:"Демо-модель"},
{id:"star",name:"Star",emoji:"⭐",model:"Star",bg:"linear-gradient(135deg,#f7d77c,#b87b2c)",rarity:"Демо-модель"},
{id:"bear",name:"Teddy Bear",emoji:"🧸",model:"Bear",bg:"linear-gradient(135deg,#c99a73,#80513b)",rarity:"Демо-модель"}
];
const state={profile:{name:"Ryodan",tag:"@ryodan_demo",bio:"Мой тестовый профиль"},chats:[
{name:"Избранное",letter:"★",time:"сейчас",text:"Заметки и сохранённые сообщения",messages:["Добро пожаловать в демо!"],kind:"personal",unread:0,color:"blue",pinned:true},
{name:"Алекс",letter:"А",time:"12:42",text:"Залетай вечером, обсудим 👀",messages:["Привет! Как дела?","Всё отлично, ты как?","Залетай вечером, обсудим 👀"],kind:"personal",unread:2,color:"purple",verified:true},
{name:"Дизайн / идеи",letter:"D",time:"11:18",text:"Новый вариант уже готов",messages:["Скинул новый вариант оформления.","Выглядит круто!"],kind:"groups",unread:4,color:"orange",muted:true},
{name:"Игровой чат",letter:"🎮",time:"Вчера",text:"Кто сегодня играет?",messages:["Кто сегодня играет?","Я буду после школы."],kind:"groups",unread:0,color:"green"},
{name:"Telegram Tips",letter:"T",time:"Вчера",text:"Полезные советы и новости",messages:["Это демонстрационный канал."],kind:"channels",unread:18,color:"pink",verified:true,muted:true},
{name:"Новости",letter:"N",time:"Пн",text:"Главные события дня",messages:["Демо-публикация канала."],kind:"channels",unread:0,color:"gray"}
],items:[]};
let currentChat=null,currentType="gift",selectedModel=catalog[0],activeChatFilter="all";
try{const old=JSON.parse(localStorage.getItem("tgDemoState"));if(old)Object.assign(state,old)}catch(e){}
const names={gift:"Подарки",username:"Юзернеймы",number:"Анонимные номера",channel:"Каналы"};
function save(){try{localStorage.setItem("tgDemoState",JSON.stringify(state))}catch(e){}}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setPage(n){document.querySelectorAll(".page").forEach(x=>x.classList.remove("show"));$("#"+n).classList.add("show");document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.page===n));$("#headTitle").textContent=n==="chats"?"Чаты":n==="profile"?"Настройки":n==="collection"?names[currentType]:currentChat?.name||"Чат";$("#mainHeader").style.display=n==="chat"?"none":"grid";$("#chat").style.height=n==="chat"?"calc(100% - 95px)":"";$("#addBtn").style.visibility=n==="collection"?"hidden":"visible"}
function renderProfile(){let p=state.profile;$("#profileName").textContent=p.name;$("#profileTag").textContent=p.tag;$("#pName").textContent=p.name;$("#pTag").textContent=p.tag;$("#pBio").textContent=p.bio;$("#avatarBig").textContent=(p.name||"R")[0].toUpperCase();for(let t of ["gift","username","number","channel"])$("#"+({gift:"giftCount",username:"usernameCount",number:"numberCount",channel:"channelCount"}[t])).textContent=state.items.filter(x=>x.type===t).length}
function renderChats(){
 let q=$("#search").value.toLowerCase();
 let list=state.chats.filter(c=>{
  let matches=(c.name+" "+(c.text||"")).toLowerCase().includes(q);
  let kind=c.kind||"personal";
  let byFilter=activeChatFilter==="all"||(activeChatFilter==="unread"&&(c.unread||0)>0)||activeChatFilter===kind;
  return matches&&byFilter;
 });
 $("#chatList").innerHTML="";
 list.forEach(c=>{
  let d=document.createElement("button");d.type="button";d.className="chatrow";
  let av=document.createElement("div");av.className="avatar "+(c.color||"blue");av.textContent=c.letter||c.name[0];
  let info=document.createElement("div");info.className="chatinfo";
  let line=document.createElement("div");line.className="chatline";
  let name=document.createElement("div");name.className="chatname";name.textContent=c.name;
  if(c.verified){let v=document.createElement("span");v.className="verified";v.textContent=" ✓";name.append(v)}
  let meta=document.createElement("div");meta.className="chatMeta";meta.textContent=c.time||"";
  line.append(name,meta);
  let previewLine=document.createElement("div");previewLine.className="chatpreviewLine";
  let preview=document.createElement("div");preview.className="chatpreview";
  if(c.mineLast){let ticks=document.createElement("span");ticks.className="sentTicks";ticks.textContent="✓✓";preview.append(ticks)}
  preview.append(document.createTextNode(c.text||""));
  previewLine.append(preview);
  if(c.unread){let badge=document.createElement("span");badge.className="unread"+(c.muted?" muted":"");badge.textContent=c.unread>99?"99+":c.unread;previewLine.append(badge)}else if(c.pinned){let pin=document.createElement("span");pin.className="pin";pin.textContent="📌";previewLine.append(pin)}
  info.append(line,previewLine);d.append(av,info);d.onclick=()=>openChat(c);$("#chatList").append(d);
 });
 if(!list.length)$("#chatList").innerHTML='<div class="hint">Ничего не найдено</div>';
 let unread=state.chats.reduce((n,c)=>n+(c.unread||0),0);$("#tabUnread").textContent=unread>99?"99+":unread;$("#tabUnread").style.display=unread?"block":"none";
}
function openChat(c){
 currentChat=c; c.unread=0;$("#chatName").textContent=c.name;$("#chatAvatar").textContent=c.letter||c.name[0];$("#chatAvatar").className="avatar "+(c.color||"blue");$("#chatStatus").textContent=c.kind==="channels"?"канал · демо":"был(а) недавно";save();
 $("#messages").innerHTML="";
 c.messages.forEach((m,i)=>{let d=document.createElement("div");d.className="bubble"+(i===c.messages.length-1&&c.mineLast?" mine":"");d.textContent=m;let tm=document.createElement("small");tm.textContent=i===c.messages.length-1?"12:42":"12:40";d.append(tm);$("#messages").append(d)});
 setPage("chat");renderChats();
}
function openCollection(t){currentType=t;$("#collectionTitle").textContent=names[t];$("#collectionSubtitle").textContent=t==="gift"?"Каталог демонстрационных моделей":"Ваши демо-элементы";$("#giftCatalogWrap").style.display=t==="gift"?"block":"none";$("#createItem").textContent=t==="gift"?"＋ Создать":"＋ Добавить";renderCatalog();renderItems();setPage("collection")}
function renderCatalog(){let g=$("#catalogGrid");g.innerHTML="";catalog.forEach(m=>{let d=document.createElement("div");d.className="catalogCard";d.innerHTML=`<div class="giftArt" style="--bg:${m.bg}"><span class="giftEmoji">${m.emoji}</span></div><b>${m.name}</b><small>${m.rarity}</small><button>Посмотреть</button>`;d.querySelector("button").onclick=()=>showDetail(m);g.append(d)})}
function renderItems(){let g=$("#itemsGrid");g.innerHTML="";let list=state.items.filter(x=>x.type===currentType);$("#ownedCount").textContent=list.length;list.forEach(item=>{let m=catalog.find(x=>x.id===item.modelId)||catalog[0],d=document.createElement("div");d.className="item";d.innerHTML=`<div class="itemArt" style="--bg:${item.backgroundCss||m.bg}"><span class="giftEmoji">${m.emoji}</span></div><b>${esc(item.name)}</b><small>#${esc(item.number||"—")} · ${esc(item.model||m.model)}</small><div class="itemActions"><button class="edit">Изменить</button><button class="delete">Удалить</button></div>`;d.querySelector(".edit").onclick=()=>showItemDialog(item);d.querySelector(".delete").onclick=()=>{state.items=state.items.filter(x=>x.id!==item.id);save();renderItems();renderProfile()};g.append(d)});if(!list.length)g.innerHTML='<p class="hint">Пока пусто. Выбери модель в каталоге или нажми «Добавить».</p>'}
function showDetail(m){selectedModel=m;$("#detailName").textContent=m.name;$("#detailArt").style.background=m.bg;$("#detailArt").innerHTML=`<span class="giftEmoji">${m.emoji}</span>`;$("#detailMeta").textContent=`Модель: ${m.model} · ${m.rarity}. Анимация демонстрационная.`;$("#detailDialog").showModal()}
$("#closeDetail").onclick=()=>$("#detailDialog").close();$("#addFromCatalog").onclick=()=>{$("#detailDialog").close();showItemDialog(null,selectedModel)};
function fillModelSelect(){let s=$("#modelSelect");s.innerHTML=catalog.map(m=>`<option value="${m.id}">${m.name}</option>`).join("")}
function showItemDialog(item=null,model=null){let f=$("#itemForm");f.reset();fillModelSelect();let m=model||catalog[0];if(item)m=catalog.find(x=>x.id===item.modelId)||catalog[0];f.elements.modelId.value=m.id;f.elements.name.value=item?.name||m.name;f.elements.number.value=item?.number||"";f.elements.background.value=item?.background||"blue";f.elements.pattern.value=item?.pattern||"Звёзды";f.dataset.edit=item?.id||"";selectedModel=m;updatePreview();$("#itemDialog").showModal()}
function bgCss(v){return {blue:"linear-gradient(135deg,#39a5ee,#445bd8)",purple:"linear-gradient(135deg,#a16be8,#5938ad)",pink:"linear-gradient(135deg,#f58ab2,#c34d91)",gold:"linear-gradient(135deg,#f4c65e,#bd7b21)",green:"linear-gradient(135deg,#65c99b,#238568)",dark:"linear-gradient(135deg,#59616d,#202630)"}[v]||selectedModel.bg}
function updatePreview(){selectedModel=catalog.find(x=>x.id===$("#modelSelect").value)||catalog[0];$("#preview").style.background=bgCss($("#itemForm").elements.background.value);$("#preview").innerHTML=`<span class="giftEmoji">${selectedModel.emoji}</span>`}
$("#createItem").onclick=()=>showItemDialog();$("#addBtn").onclick=()=>showItemDialog();$("#modelSelect").onchange=updatePreview;$("#itemForm").elements.background.onchange=updatePreview;
$("#itemForm").onsubmit=e=>{e.preventDefault();let f=e.currentTarget,d=new FormData(f),m=catalog.find(x=>x.id===d.get("modelId"))||catalog[0],obj={id:f.dataset.edit||String(Date.now()),type:currentType,modelId:m.id,name:d.get("name"),number:d.get("number"),model:m.model,background:d.get("background"),backgroundCss:bgCss(d.get("background")),pattern:d.get("pattern")};if(f.dataset.edit)state.items=state.items.map(x=>x.id===obj.id?obj:x);else state.items.push(obj);save();$("#itemDialog").close();renderItems();renderProfile()};
$("#editProfile").onclick=()=>{let f=$("#profileForm");f.elements.name.value=state.profile.name;f.elements.tag.value=state.profile.tag;f.elements.bio.value=state.profile.bio;f.showModal()};
$("#profileForm").onsubmit=e=>{e.preventDefault();let d=new FormData(e.currentTarget);state.profile={name:d.get("name"),tag:d.get("tag").startsWith("@")?d.get("tag"):"@"+d.get("tag"),bio:d.get("bio")};save();renderProfile();$("#profileDialog").close()};
document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openCollection(b.dataset.open));
 document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>setPage(b.dataset.page));
 $("#chatBack").onclick=()=>setPage("chats");
 $("#search").oninput=()=>{ $("#clearSearch").style.display=$("#search").value?"block":"none";renderChats()};
 $("#clearSearch").onclick=()=>{$("#search").value="";$("#clearSearch").style.display="none";renderChats()};
 document.querySelectorAll("#chatFilters button").forEach(b=>b.onclick=()=>{activeChatFilter=b.dataset.filter;document.querySelectorAll("#chatFilters button").forEach(x=>x.classList.toggle("selected",x===b));renderChats()});
 $("#editChats").onclick=()=>{activeChatFilter="all";document.querySelectorAll("#chatFilters button").forEach(x=>x.classList.toggle("selected",x.dataset.filter==="all"));$("#search").focus()};
 $("#addBtn").onclick=()=>{let name=prompt("Название нового демо-чата");if(!name||!name.trim())return;let c={name:name.trim(),letter:name.trim()[0].toUpperCase(),time:"сейчас",text:"Новый демо-чат",messages:["Это новая демонстрационная переписка."],kind:"personal",unread:0,color:"blue"};state.chats.unshift(c);save();renderChats();openChat(c)};
$("#messageForm").onsubmit=e=>{e.preventDefault();let v=$("#messageInput").value.trim();if(!v)return;currentChat.messages.push(v);currentChat.text="Вы: "+v;currentChat.mineLast=true;$("#messageInput").value="";save();openChat(currentChat);renderChats()};
renderProfile();renderChats();renderCatalog();setPage("chats");