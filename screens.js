const groupKeys={
 "Мясо и яйца":"beef chicken cooked ham egg",
 "Молочные продукты":"cheese greek yog milk light tvorog cream cottage",
 "Овощи, фрукты и зелень":"tom cuc apple mand pear berry banana avocado lettuce herbs corn onion",
 "Крупы и хлеб":"rice boiled buck pasta bread oats flour wrap lavash",
 "Прочее":""
};
function checklist(rows,day,prefix){
 return '<ul class="list">'+rows.map(([k,label,q])=>{
 const key="check:"+offset(day,-weekday(day))+":"+prefix+":"+k;
 const original=store.get(key);
 return `<li><label><input type="checkbox" data-check="${key}" data-q="${q}" ${original==="qty:"+q||original==="1"&&legacyQty(day,prefix,k)===q?"checked":""}><span>${label}</span><b>${fmt(q)} ${unit(k)}</b></label></li>`;
 }).join("")+'</ul>';
}
function legacyQty(day,prefix,k){
 const dishes=prefix==="shop"?WEEK.flatMap(d=>d[2]):WEEK[weekday(day)][2];
 return dishes.reduce((v,d)=>v+(d.items[k]||0),0);
}
function shopping(){
 const dates=week(),all=aggregate(dates.flatMap(d=>plan(d)));
 $.innerHTML='<p class="eyebrow">'+dates[0]+' — '+dates[6]+'</p><h1>Покупки</h1>';
 for(const [group,keys] of Object.entries(groupKeys)){
 const rows=Object.entries(all).filter(([k,q])=>q>0&&(keys?keys.split(" ").includes(k):!Object.values(groupKeys).join(" ").split(" ").includes(k))).map(([k,q])=>[k,FOODS[k][0],q]);
 if(rows.length)$.innerHTML+="<h2>"+group+"</h2>"+checklist(rows,date,"shop");
 }
}
function preparation(){
 const next=offset(date,1),all=aggregate(plan(next));
 $.innerHTML='<p class="eyebrow">План подготовки</p><h1>Заготовки</h1>'+calendar()+'<h2>На завтра · '+next+'</h2>';
 const rows=Object.entries(all).filter(([,q])=>q>0).map(([k,q])=>[k,
 (["beef","chicken"].includes(k)?"Разморозить в холодильнике":k==="buck"||k==="rice"?"Отмерить сухую крупу":"Подготовить")+" · "+FOODS[k][0],q]);
 for(const k of ["beef","chicken"]){
 const portions=week().flatMap(d=>plan(d).map((entry,i)=>({d,i,entry,q:amounts(entry)[k]})).filter(x=>x.q>0));
 if(!portions.length)continue;
 const list=portions.map(({d,i,entry,q})=>{
 const key="check:"+week()[0]+":portion:"+k+weekday(d)+i;
 const old=store.get(key), initial=WEEK[weekday(d)][2][i]?.items[k];
 return `<li><label><input type="checkbox" data-check="${key}" data-q="${q}" ${old==="qty:"+q||old==="1"&&initial===q?"checked":""}><span>${WEEK[weekday(d)][1]} · ${MEALS[entry.meal]}</span><b>${fmt(q)} г</b></label></li>`;
 }).join("");
 $.insertAdjacentHTML("beforeend",`<details><summary>${FOODS[k][0]} · порции на неделю</summary><ul class="list">${list}</ul></details>`);
 }
 $.innerHTML+=rows.length?checklist(rows,next,"day"+weekday(next)):"На завтра блюда пока не запланированы.";
}
function render(){
 const [,view,id]=location.hash.split("/");
 if(view!=="choose"&&view!=="pick")picker=null;
 let tab="day";
 if(view==="recipes"||view==="choose"){tab="recipes";list()}
 else if((view==="recipe"||view==="pick")&&catalog[id]){tab="recipes";editor(catalog[id])}
 else if(view==="edit"&&plan()[id])editor(catalog[plan()[id].id],+id);
 else if(view==="shop"){tab=view;shopping()}else if(view==="prep"){tab=view;preparation()}else menu();
 document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("on",a.dataset.tab===tab));
 scrollTo(0,0);
}
$.onclick=e=>{
 const el=e.target.closest("[data-action]");if(!el)return;
 const v=el.dataset.value;
 switch(el.dataset.action){
 case "date":date=v;render();break;
 case "replace":openPicker(plan()[+v].meal,+v);break;
 case "add":openPicker(+v);break;
 case "edit":location.hash="/edit/"+v;break;
 case "cancel":location.hash="/";break;
 case "remove":{const rows=plan();rows.splice(+v,1);if(persist(rows))render();break}
 case "fav":if(save("fav:"+v,store.get("fav:"+v)?null:"1"))el.textContent=store.get("fav:"+v)?"★ В избранном":"☆ В избранное";break;
 }
};
$.addEventListener("change",e=>{const el=e.target;if(el.dataset.check&&!save(el.dataset.check,el.checked?"qty:"+el.dataset.q:null))el.checked=!el.checked});
document.addEventListener("error",e=>{const name=e.target.dataset?.dish;if(name){const r=recipes.find(r=>r.name===name);if(r)e.target.outerHTML=dishArt(r)}},true);
addEventListener("hashchange",render);
let opened=dateKey(new Date());
document.addEventListener("visibilitychange",()=>{const now=dateKey(new Date());if(!document.hidden&&opened!==now){opened=date=now;location.hash="/";render()}});
render();
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");

