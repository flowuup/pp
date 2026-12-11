Object.assign(FOODS,{
 cooked:["Куриная грудка готовая",165,31,3.6,0], boiled:["Рис варёный",130,2.7,.3,28],
 lettuce:["Салат листовой",15,1.4,.2,2.9],corn:["Кукуруза консервированная",86,3.2,1.2,19],
 onion:["Красный лук",40,1.1,.1,9.3], ham:["Ветчина индейки",110,17,4,2],
 cottage:["Зернёный творог без сливок",100,16,3,2], herbs:["Зелень",30,3,.5,4],
 powder:["Разрыхлитель",53,0,0,28], wrap:["Тортилья",310,8,8,52], lavash:["Лаваш",275,9,1,56],
 cream:["Творожный сыр",250,6,24,3], sesame:["Кунжут",573,18,50,23], avocado:["Авокадо",160,2,15,9],
 starch:["Кукурузный крахмал",381,.3,.1,91], cocoa:["Какао",228,20,14,58], light:["Молоко 1,5%",44,3,1.5,4.7,"мл"],
 banana:["Банан",89,1.1,.3,23], peanut:["Арахис",567,26,49,16], chocolate:["Шоколад",540,7,32,55]
});
const byName=Object.fromEntries(Object.entries(FOODS).map(([k,v])=>[v[0],k]));
const catalog=Object.fromEntries(recipes.map(r=>{
 r.items=Object.fromEntries(Object.entries(r.ingredients).map(([name,q])=>[byName[name],q]));
 r.kind=WEEK.flatMap(day=>day[2]).find(d=>d.name===r.name)?.kind || (r.cat==="Обед / ужин"?"grain":"snack");
 return [r.id,r];
}));
const categories=[...new Set(recipes.map(r=>r.cat))];
const dateKey=d=>d.toLocaleDateString("sv-SE");
const offset=(date,n)=>{const d=new Date(date+"T12:00:00");d.setDate(d.getDate()+n);return dateKey(d)};
const weekday=date=>(new Date(date+"T12:00:00").getDay()+6)%7;
let date=dateKey(new Date()), picker=null, filter="", query="", favoritesOnly=false;
const week=()=>Array.from({length:7},(_,i)=>offset(date,i-weekday(date)));
const save=(key,value)=>{if(store.set(key,value))return true;alert("Не удалось сохранить изменения на устройстве.");return false};
const savedDays=()=>JSON.parse(store.get("vkusno:plan:2")||"{}");
const plan=(day=date)=>savedDays()[day]??WEEK[weekday(day)][2].map((d,meal)=>({
 id:recipes.find(r=>r.name===d.name).id,meal,portion:1,items:{...d.items}
}));
const persist=(rows,day=date)=>save("vkusno:plan:2",JSON.stringify({...savedDays(),[day]:rows}));
const amounts=row=>Object.fromEntries(Object.entries(row.items??catalog[row.id].items).map(([k,v])=>[k,v*row.portion/catalog[row.id].n]));
function aggregate(rows){const sum={};for(const row of rows)for(const [k,q] of Object.entries(amounts(row)))sum[k]=(sum[k]||0)+q;return sum}
const total=rows=>macros(aggregate(rows));
const fmt=n=>Number.isFinite(n)?n.toLocaleString("ru",{maximumFractionDigits:1}):"неполный расчёт";
const summary=t=>Math.round(t[0])+" ккал · Б "+fmt(t[1])+" · Ж "+fmt(t[2])+" · У "+fmt(t[3]);
const tiles=t=>'<div class="macros">'+["ккал","белки, г","жиры, г","углеводы, г"].map((label,i)=>'<div><b>'+fmt(i?t[i]:Math.round(t[i]))+'</b>'+label+'</div>').join("")+'</div>';
const btn=(text,action,value="")=>`<button type="button" data-action="${action}" data-value="${value}">${text}</button>`;
const opts=(arr,selected)=>arr.map((v,i)=>`<option value="${i}" ${i===selected?"selected":""}>${v}</option>`).join("");
const field=id=>document.getElementById(id);
function calendar(){return '<div class="days">'+week().map(d=>`<button data-action="date" data-value="${d}" class="${d===date?"active":""}">${WEEK[weekday(d)][1]}<small>${+d.slice(-2)}</small></button>`).join("")+'</div>'}
function menu(){
 const rows=plan();
 $.innerHTML=`<p class="eyebrow">Недельное меню</p><h1>${WEEK[weekday(date)][0]}</h1>${calendar()}${tiles(total(rows))}`+
 MEALS.map((meal,m)=>`<section><h2>${meal}</h2>${rows.map((row,i)=>{
 if(row.meal!==m)return "";const r=catalog[row.id];
 return `<article class="meal">${pic(r)}<div><h3><a href="#/recipe/${r.id}">${r.name}</a></h3><small>${fmt(row.portion)} порц. · ${summary(macros(amounts(row)))}</small></div></article><div class="actions">${btn("Заменить","replace",i)}${btn("Изменить порцию","edit",i)}${btn("Удалить","remove",i)}</div>`;
 }).join("")}${btn("+ Добавить блюдо","add",m)}</section>`).join("");
}
function openPicker(meal,index=null){
 picker={meal,index};filter=meal===1||meal===3?categories[1]:MEALS[meal];query="";favoritesOnly=false;location.hash="/choose";
}
function list(){
 $.innerHTML=`<p class="eyebrow">${picker?MEALS[picker.meal]:"Каталог"}</p><h1>${picker?"Выберите блюдо":"Рецепты"}</h1>${picker?btn("Отмена","cancel"):""}<input id="search" type="search" placeholder="Название или ингредиент" aria-label="Поиск рецептов"><select id="category" aria-label="Категория"><option value="">Все категории</option>${categories.map(c=>`<option>${c}</option>`).join("")}</select><label><input id="favorites" type="checkbox"> Только избранное</label><div id="results"></div>`;
 field("search").value=query;field("category").value=filter;field("favorites").checked=favoritesOnly;
 function results(){
 query=field("search").value;filter=field("category").value;favoritesOnly=field("favorites").checked;
 const needle=query.toLowerCase().trim().replace(/ица$/,"");
 field("results").innerHTML=recipes.filter(r=>(!filter||r.cat===filter)&&(!favoritesOnly||store.get("fav:"+r.id))&&[r.name,...Object.keys(r.ingredients)].join(" ").toLowerCase().includes(needle)).map(r=>
 `<a class="meal" href="#/${picker?"pick":"recipe"}/${r.id}">${pic(r)}<div><small>${r.cat}</small><h3>${r.name}</h3><small>${summary(macros(amounts({id:r.id,portion:1})))}</small></div></a>`).join("")||"<p>Рецепты не найдены</p>";
 }
 field("search").oninput=field("category").onchange=field("favorites").onchange=results;results();
}
function editor(r,index=null){
 const rows=plan(), editing=index!==null, row=editing?rows[index]:{id:r.id,meal:picker?.meal??0,portion:1};
 const portionItems=amounts({...row,portion:1});
 $.innerHTML=`<a class="back" href="#/${picker?"choose":editing?"":"recipes"}">Назад</a><p class="eyebrow">${r.cat}</p><h1>${r.name}</h1>${pic(r,"hero")}<label class="photo">Заменить фото<input id="upload" type="file" accept="image/*"></label> ${btn(store.get("fav:"+r.id)?"★ В избранном":"☆ В избранное","fav",r.id)}
 <p>${r.note}</p><p class="muted">По каталогу на весь рецепт: ${r.source} (ккал / Б / Ж / У). Ниже — расчёт по справочным значениям продуктов.</p><p>Весь рецепт ≈ ${summary(macros(r.items))}</p><p>Одна порция ≈ ${summary(macros(amounts({id:r.id,portion:1})))}</p>
 <details ${editing?"":"open"}><summary>Ингредиенты на весь рецепт</summary><ul>${Object.entries(r.ingredients).map(([name,q])=>`<li>${name} — ${q} ${unit(byName[name])}</li>`).join("")}</ul></details>
 <h2>Приготовление</h2><ol>${r.steps.split(/(?<=\.)\s+/).map(s=>"<li>"+s+"</li>").join("")}</ol><p>${r.rec}</p><p class="muted">Охладите готовое блюдо в течение двух часов и храните при температуре до 4 °C.</p>
 <form id="form"><h2>${editing?"Изменить порцию":picker?.index!=null?"Заменить блюдо":"Добавить в меню"}</h2><label>Дата<input id="targetDate" type="date" required value="${date}" ${picker||editing?"disabled":""}></label><label>Приём пищи<select id="meal" ${picker||editing?"disabled":""}>${opts(MEALS,row.meal)}</select></label><label>Количество порций<input id="portion" required type="number" min="0.001" step="any" value="${row.portion}"></label>
 <details ${editing?"open":""}><summary>Состав одной порции</summary>${Object.entries(portionItems).map(([k,q])=>`<label>${FOODS[k][0]}, ${unit(k)}<input required type="number" min="0" step="any" data-food="${k}" value="${q}"></label>`).join("")}</details>
 ${!editing&&r.n===2?'<label><input type="checkbox" id="tomorrow"> Добавить такую же порцию на завтра</label>':""}<div id="preview" aria-live="polite"></div><button class="primary">Подтвердить</button> ${btn("Отмена","cancel")}</form>`;
 field("upload").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const img=await createImageBitmap(file),canvas=document.createElement("canvas"),scale=Math.min(1,1000/img.width,1000/img.height);canvas.width=img.width*scale;canvas.height=img.height*scale;canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);if(save("photo:"+r.name,canvas.toDataURL("image/jpeg",.78)))field("app").querySelector(".hero").outerHTML=pic(r,"hero")}catch{alert("Не удалось прочитать фотографию.")}};
 function draft(){
 const day=field("targetDate").value,next=plan(day),entry={id:r.id,meal:+field("meal").value,portion:field("portion").valueAsNumber,items:{}};
 for(const input of $.querySelectorAll("[data-food]"))entry.items[input.dataset.food]=input.valueAsNumber*r.n;
 const pos=editing?index:picker?.index;
 if(pos!=null)next[pos]=entry;else next.push(entry);
 return {day,next,entry};
 }
 function preview(){if(!field("form").checkValidity()){field("preview").textContent="Проверьте дату и количества.";return}const {next,entry}=draft();field("preview").innerHTML="<p>Выбрано ≈ "+summary(macros(amounts(entry)))+"</p><b>Итого за день</b>"+tiles(total(next))}
 field("form").oninput=preview;preview();
 field("form").onsubmit=e=>{e.preventDefault();const {day,next,entry}=draft();const days=savedDays();days[day]=next;if(field("tomorrow")?.checked){const d=offset(day,1);entry.batch=crypto.randomUUID();days[d]=[...plan(d),{...entry}]}if(!save("vkusno:plan:2",JSON.stringify(days)))return;date=day;location.hash="/"};
}

