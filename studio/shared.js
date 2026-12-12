const $=selector=>document.querySelector(selector);
const root=$('#scene');
const all=JSON.parse($('#studioRoster').textContent);
const bySlug=new Map(all.map(agent=>[agent.slug,agent]));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const metricKeys=['height'];
const state={metric:'height'};
function readRoute(){
  const params=new URLSearchParams(location.search);
  state.agent=bySlug.get(params.get('agent'))||bySlug.get('evelyn');
  state.look=params.has('art') ? state.agent.looks.find(look=>look.file===params.get('art'))
    : state.agent.looks[Number(params.get('look'))];
  if(metricKeys.includes(params.get('metric')))state.metric=params.get('metric');
  let language=params.get('lang');
  if(!language)try{language=localStorage.getItem('zzz-agents-lang');}catch{}
  state.language=['en','ja','zh','zh-Hant'].includes(language)?language:'en';
}
readRoute();
const t=(en,ja,zh,hant)=>({en,ja,zh,'zh-Hant':hant})[state.language];
const name=d=>d['name_'+state.language]||d.display;
const metric=()=>t('Height','身長','身高','身高');
const unit=()=>t('cm','cm','厘米','厘米');
const usesHeight=scene=>scene==='tuner'||scene==='finish';
let readings;
async function loadReadings(){
  readings??=await import('./readings.js');
}
const value=agent=>readings.heights[agent.slug];
const format=n=>n==null?'—':String(Number(n.toFixed(1)));
const delta=n=>(n>0?'+':'')+format(n);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const faction=d=>d.faction?.[state.language]||d.specialty?.[state.language]||name(d);
const face=d=>'character_images/faces/'+d.official+'.webp';
const portrait=d=>d.stage;
const profile=d=>(state.language==='en'?'':state.language+'/')+'characters/'+d.slug+'.html';
const closeLabel=()=>t('Close','閉じる','关闭','關閉');
function focusStyle(focus,share=.23,eyes=.35){
  const [dx,y,faceWidth]=focus;
  const ratio=share*320/faceWidth;
  return `--height:${ratio*100}%;--x:${50+dx/320*100}%;--y:${y/320*100}%;--eyes:${eyes*100}%`;
}
function metrics(){
  return `<div class="metrics"><strong>${metric()}</strong></div>`;
}
const lookTitle=look=>look.label==='Original outfit'?t('Original outfit','初期衣装','初始服装','初始服裝'):outfitName(look.label)||t('Standard','通常衣装','默认服装','初始服裝');
const lookIndex=scene=>Math.max(scene==='wardrobe'?1:0,state.agent.looks.indexOf(state.look));
function route(scene){
  const params=new URLSearchParams({lang:state.language,agent:state.agent.slug});
  if(usesHeight(scene))params.set('metric',state.metric);
  else if(lookIndex(scene))params.set('look',lookIndex(scene));
  return '?'+params+'#'+scene;
}
function sync(){
  history.replaceState(null,'',route(root.dataset.scene));
  $('.brand').href='index.html#'+new URLSearchParams({lang:state.language,agent:state.agent.slug});
  document.querySelectorAll('a[data-scene]').forEach(a=>a.href=route(a.dataset.scene));
  for(const link of root.querySelectorAll('[data-gallery]')){
    const params=new URLSearchParams({lang:state.language,agent:state.agent.slug});
    const look=state.agent.looks[lookIndex(root.dataset.scene)];
    if(look)params.set('art',look.file);
    link.href='stage.html?'+params+'#'+link.dataset.gallery;
  }
}
function pick(records,choose,heading=t('Select an agent','エージェントを選択','选择代理人','選擇代理人')){
  const dialog=$('#picker');
  dialog.innerHTML=`<div class="dialog-head"><h2 id="pickTitle">${esc(heading)}</h2><button class="close" aria-label="${closeLabel()}">×</button></div>
    <input type="search" aria-label="${t('Search','検索','搜索','搜尋')}" placeholder="${t('Search by name or faction','名前・陣営で検索','搜索姓名或阵营','搜尋姓名或陣營')}">
    <div class="result-list"></div>`;
  const input=dialog.querySelector('input'),list=dialog.querySelector('.result-list');
  function filter(){
    const q=input.value.trim().toLowerCase();
    list.innerHTML=records.filter(d=>[d.slug,d.display,d.name_ja,d.name_zh,d['name_zh-Hant'],faction(d)].some(s=>s?.toLowerCase().includes(q))).map(d=>
      `<button data-id="${d.slug}"><img loading="lazy" src="${face(d)}" alt=""><span>${esc(name(d))}</span></button>`).join('')||
      `<p>${t('No matches','該当なし','没有匹配的代理人','沒有匹配的代理人')}</p>`;
    list.scrollTop=0;
  }
  dialog.querySelector('.close').onclick=()=>dialog.close();
  list.onclick=e=>{
    const button=e.target.closest('[data-id]');
    if(button){dialog.close();choose(bySlug.get(button.dataset.id));}
  };
  input.oninput=filter;
  input.onkeydown=e=>{if(e.key==='Enter') list.querySelector('button')?.click();};
  filter();dialog.showModal();input.focus();
}
function animate(el,frames,ms=165){
  if(motion.matches)return;
  el.getAnimations().forEach(a=>a.cancel());
  return el.animate(frames,{duration:ms,easing:'cubic-bezier(.15,.75,.35,1)'});
}
export { $,root,all,bySlug,motion,metricKeys,state,t,name,metric,unit,value,format,delta,esc,faction,face,portrait,profile,readRoute,usesHeight,loadReadings,lookTitle,lookIndex,closeLabel,focusStyle,metrics,route,sync,pick,animate };
