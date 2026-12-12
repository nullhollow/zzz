import { $, root, all, bySlug, metricKeys, state, t, name, metric, unit, value, format, esc, face, portrait, focusStyle, metrics, sync, pick, animate } from './shared.js';

let squad=[];
function finish(){
  const starters=['kafka','miyabi','evelyn','remielle'].map(slug=>bySlug.get(slug));
  if(!squad.length)squad=starters;
  if(!squad.includes(state.agent))squad=[state.agent,...squad.slice(0,3)];
  root.innerHTML=`<section class="finish">
    <div class="finish-top"><h1>${t('Photo finish','順位レース','排位赛','排位賽')}</h1>
      ${metrics()}
    </div>
    <p class="rank-guide"></p>
    <div id="folds"></div>
    <div id="focusLine"></div>
    <div class="finish-actions"><button class="quiet" id="swap"></button><button class="quiet" id="near"></button><a class="action" id="compare"></a></div>
    </section>`;
  const folds=$('#folds');
  const order=(key=state.metric)=>squad.slice().sort((a,b)=>{
    const left=value(a,key),right=value(b,key);
    if(left==null)return right==null?0:1;
    return right==null?-1:right-left;
  });
  function rank(d,key){
    const n=value(d,key);
    return n==null?null:1+squad.filter(p=>value(p,key)!=null&&value(p,key)>n).length;
  }
  function mount(){
    folds.innerHTML=squad.map(d=>`<button data-id="${d.slug}" class="fold" aria-label="${esc(name(d))}">
      <div class="fold-crop"><img src="${portrait(d)}" alt="" style="${focusStyle(d.focus,.185,.36)}"></div>
      <div class="place"></div><div class="score"><strong>${esc(name(d))}</strong><b></b></div></button>`).join('');
  }
  function update(){
    const active=state.agent,sorted=order();
    const cards=[...folds.querySelectorAll('button')];
    const start=cards.map(card=>card.getBoundingClientRect());
    for(const card of cards){
      card.getAnimations().forEach(a=>a.cancel());
      const d=bySlug.get(card.dataset.id),n=value(d),r=rank(d,state.metric);
      card.style.order=sorted.indexOf(d);
      card.setAttribute('aria-pressed',String(d===active));
      card.querySelector('.place').textContent=r==null?'—':'#'+r;
      const number=n==null?'—':format(n)+' '+unit();
      card.querySelector('.score b').textContent=number;
      card.setAttribute('aria-label',[name(d),metric(state.metric),number,r?'#'+r:''].join(' '));
    }
    const end=cards.map(card=>card.getBoundingClientRect());
    const shear=new DOMMatrix(getComputedStyle(folds).transform).c;
    cards.forEach((card,i)=>{
      const dx=start[i].x-end[i].x,dy=start[i].y-end[i].y;
      if(dx||dy)animate(card,[{translate:`${dx-shear*dy}px ${dy}px`},{translate:'0 0'}],195);
    });
    for(const button of root.querySelectorAll('[data-metric]'))button.setAttribute('aria-pressed',String(button.dataset.metric===state.metric));
    $('#focusLine').innerHTML=`<h2>${esc(name(active))}</h2>`+metricKeys.map(key=>
      `<div><span>${metric(key)}</span><b>${format(value(active,key))}</b></div>`).join('')+`<span>${unit()}</span>`;
    $('#swap').textContent=t('Replace','入れ替え','换人','換人')+' · '+name(active);
    $('#near').textContent=t('Find closest 3','近い3人を選ぶ','找最接近的三人','找最接近的三人');
    $('#near').disabled=value(active)==null;
    const link=$('#compare');
    link.href='index.html#'+new URLSearchParams({lang:state.language,c:sorted.map(d=>d.slug).join(','),agent:active.slug});
    link.textContent=t('Send to comparison','比較に送る','加入对比','加入比較')+' ↗';
    $('.rank-guide').textContent=t('Tallest first','身長の高い順','按身高从高到低排列','按身高從高到低排列');
    sync();
  }
  function select(e){
    const b=e.target.closest('[data-id]');if(!b)return;
    state.agent=bySlug.get(b.dataset.id);update();
    animate($('#focusLine'),[{translate:'0 6px'},{translate:'0 0'}]);
  }
  folds.onclick=select;
  $('#near').onclick=()=>{
    const anchor=value(state.agent);
    const gap=d=>Math.abs(value(d)-anchor);
    const near=all.filter(d=>d!==state.agent&&value(d)!=null).sort((a,b)=>gap(a)-gap(b)).slice(0,3);
    squad=[state.agent,...near];mount();update();
  };
  $('#swap').onclick=()=>pick(all.filter(d=>!squad.includes(d)),next=>{
    squad[squad.indexOf(state.agent)]=next;state.agent=next;mount();update();
  });
  mount();update();
}
export {finish};