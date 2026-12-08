// Рисованные «фото» блюд: тарелка собирается из ингредиентов.
function dishArt(dish){
  let s=[...dish.name].reduce((a,c)=>a+c.charCodeAt(0),7);
  const rnd=()=>(s=(s*9301+49297)%233280)/233280, I=dish.items, bowl=['porridge','snack'].includes(dish.kind);
  let o='';
  const el=(cx,cy,rx,ry,f,r=0,x='')=>o+=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" transform="rotate(${r} ${cx} ${cy})" ${x}/>`;
  const pile=(x,y,R,n,cols,rx,ry)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*R;el(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,rx,ry,cols[i%cols.length],rnd()*180)}};
  const cucs=(x,y)=>[0,1,2,3].forEach(i=>{const cx=x+i*17,cy=y+(i%2)*9;el(cx,cy,23,23,'#4f7a3a');el(cx,cy,20,20,'#d5e6ad');pile(cx,cy,9,9,['#f3f3d2'],3,1.5)});
  const toms=(x,y)=>[[0,0],[30,14],[4,32]].forEach(([a,b])=>{el(x+a,y+b,22,22,'#c93f2e');el(x+a,y+b,16,16,'#e8705a');pile(x+a,y+b,12,10,['#f6d7a0'],2.5,1.5)});
  const slices=(x,y,skin,flesh)=>[0,1,2,3].forEach(i=>{const t=`translate(${x+i*19} ${y+i*5}) rotate(${-25+i*12})`;o+=`<path transform="${t}" d="M0-34Q34 0 0 34Q10 0 0-34Z" fill="${flesh}" stroke="${skin}" stroke-width="3"/>`});
  const mand=(x,y)=>[0,1,2,3,4].forEach(i=>o+=`<path transform="translate(${x+i*13} ${y+i*7}) rotate(${i*20-40})" d="M-24 0Q0-30 24 0Q0-8-24 0Z" fill="#f29a2e" stroke="#fbd08a" stroke-width="3"/>`);
  el(204,160,bowl?132:170,bowl?132:132,'#00000018');
  if(bowl){el(200,150,132,132,'#8b9a80');el(200,150,112,112,'#6f7f66');el(200,150,106,106,'#f6f2e8')}
  else{el(200,150,170,134,'#fffefa');el(200,150,142,110,'#f3efe7')}
  if(dish.kind==='grain'){
    if(I.rice)pile(145,125,62,330,['#fffdf4','#eee6cf','#f8f1dc'],6,2.6);
    if(I.buck)pile(145,125,62,300,['#9a6a3c','#b07f4b','#855a33'],4.5,3.8);
    if(I.beef)pile(240,110,45,130,['#6e3f2b','#88513a','#5b3222'],8,6);
    if(I.chicken)[0,1,2,3,4].forEach(i=>{const x=205+i*17,y=96+i*7;el(x,y,14,34,'#c98f52',28);el(x,y,10,30,'#f1dcb8',28)});
    cucs(105,203);toms(235,175);
  }
  if(dish.kind==='pasta'){
    for(let i=0;i<70;i++){const x=95+rnd()*110,y=85+rnd()*90;o+=`<path d="M${x} ${y}q${rnd()*50-15} ${rnd()*40-20} ${rnd()*45} ${rnd()*20}" fill="none" stroke="${i%2?'#eec35c':'#f5d577'}" stroke-width="7" stroke-linecap="round"/>`}
    pile(160,125,38,45,['#c4452c','#d65a38'],13,9);
    I.beef?pile(160,122,34,55,['#6e3f2b','#88513a'],7,5):pile(160,122,36,20,['#f1dcb8','#e3bd88'],14,9);
    cucs(200,205);toms(260,110);
  }
  if(dish.kind==='eggs'){
    [[150,112],[222,98]].forEach(([x,y])=>{el(x,y,45,38,'#fff',rnd()*90,'stroke="#e8d9b8" stroke-width="3"');el(x+4,y,17,17,'#f6ab1f');el(x,y-5,5,4,'#ffd877')});
    o+='<rect x="90" y="158" width="84" height="76" rx="22" fill="#d4a267" stroke="#98683a" stroke-width="6" transform="rotate(-12 132 196)"/>';
    pile(132,196,28,35,['#8c5f35','#edd09a'],3,2);
    o+='<path d="M178 188l56-18-6 50z" fill="#f6cf4e" stroke="#e0b332" stroke-width="3"/>';
    cucs(235,215);toms(268,135);
  }
  if(dish.kind==='porridge'){pile(200,150,92,240,['#e6d6b3','#d9c397','#fffaf0'],6,4);slices(170,118,'#b83b33','#f7ecc6')}
  if(dish.kind==='snack'){
    for(let r=75;r>15;r-=22)o+=`<path d="M${200-r} 150a${r} ${r*.85} 0 1 1 ${r} ${r*.85}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`;
    if(I.mand)mand(165,102);
    if(I.apple)slices(I.mand?140:165,I.mand?180:130,'#b83b33','#f7ecc6');
    if(I.pear)slices(130,185,'#93a53c','#f6efc4');
    if(I.nuts)pile(240,185,34,18,['#a8713f','#8a562c'],11,7);
  }
  if(dish.kind==='syrniki'){
    [[145,115],[225,100],[185,170]].forEach(([x,y])=>{el(x,y+6,50,44,'#a9651f');el(x,y,50,43,'#dc9b3d');pile(x,y,30,16,['#c17b27','#eeb961'],10,7)});
    el(272,185,34,30,'#e7e2d6');el(272,182,28,24,'#fff');
    I.berry?pile(120,200,32,16,['#45508f','#b8344a','#5a3f7d'],10,10):slices(80,185,'#b83b33','#f7ecc6');
  }
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${dish.name}"><rect width="400" height="300" fill="#e9e8e3"/>${o}</svg>`;
}
