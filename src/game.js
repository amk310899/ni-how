/* ===================== игровой слой =====================
   очки и уровни, дневная цель, заморозка серии, магазин оформлений, достижения,
   карта пути, блиц, слово дня, итоги недели, продолжение урока, варианты порядка слов */

const XPV={mc:2,listen:2,gap:3,pairs:3,build:4,typed:5,stype:6};
const RANKS=[['新手','xīnshǒu','новичок'],['学生','xuésheng','ученик'],['好学生','hǎo xuésheng','прилежный ученик'],['读书人','dúshūrén','книгочей'],
  ['旅行者','lǚxíngzhě','путешественник'],['翻译','fānyì','переводчик'],['老师','lǎoshī','учитель'],['高手','gāoshǒu','мастер'],
  ['专家','zhuānjiā','знаток'],['学者','xuézhě','учёный'],['大师','dàshī','великий мастер'],['汉语通','Hànyǔ tōng','знаток китайского']];
const lvlOf=xp=>{let n=1;while(xp>=100*n*(n+1))n++;return n};
const lvlBase=n=>100*(n-1)*n;
const rankOf=n=>RANKS[Math.min(n,RANKS.length)-1];
const gStat=(k,n)=>{state.stat[k]=(state.stat[k]||0)+(n===undefined?1:n)};
const dayRow=d=>{const x=state.days[d]||[];return [x[0]||0,x[1]||0,x[2]||0,x[3]||0,x[4]||0]};
const COIN='<i class="coin"></i>';

/* ---------- сообщения по очереди ---------- */
const toastQ=[];let toastBusy=false;
function toast(t){toastQ.push(t);if(!toastBusy)toastNext()}
function toastNext(){const t=toastQ.shift();if(t===undefined){toastBusy=false;return}toastBusy=true;pkToast(t);setTimeout(toastNext,2300)}

/* ---------- очки ---------- */
function addXP(n){
  n=Math.round(n);if(n<=0)return;
  const d=today(),before=dayRow(d)[2],l0=lvlOf(state.xp);
  state.xp+=n;state.coins+=n;tick(2,n);
  if(before<state.goal&&before+n>=state.goal){gStat('goalDays');toast('Дневная цель выполнена: '+state.goal+' очков');fxBurst('coins')}
  const l1=lvlOf(state.xp);
  if(l1>l0){const r=rankOf(l1);state.coins+=l1*10;toast('Уровень '+l1+': '+r[0]+' · '+r[2]+' · +'+(l1*10)+' монет')}
  checkAch();save();
}

/* ---------- серия с заморозкой: один пропуск за 7 дней не обрывает серию ---------- */
function streakInfo(){
  let d=today(),n=0,fr=null;
  if(!state.days[d])d--;
  for(let guard=0;guard<4000;guard++){
    if(state.days[d]){n++;d--;continue}
    if(state.days[d-1]&&(fr===null||fr-d>=7)){fr=d;d--;continue}
    break;
  }
  return {n,frozen:fr!==null&&today()-fr<7,freezeDay:fr};
}

/* ---------- оформление из магазина ---------- */
const SKINS=[
  {id:'jade',t:'Нефрит',zh:'玉',p:300,sw:['#0f7a5c','#d9f1e8','#13231e','#5fd3ac']},
  {id:'lantern',t:'Красный фонарь',zh:'红',p:300,sw:['#b93223','#fbe1dc','#261715','#ff8a73']},
  {id:'ink',t:'Тушь и рисовая бумага',zh:'墨',p:350,sw:['#2a2a2a','#f4f2ea','#1b1b1b','#e8e3d3']},
  {id:'gold',t:'Императорское золото',zh:'金',p:500,sw:['#8f6200','#f6e7bd','#211c11','#f2c14e']},
  {id:'plum',t:'Цветущая слива',zh:'梅',p:400,sw:['#873787','#f1ddf1','#221622','#dd9be0']}];
const PSKINS=[{id:'',t:'Роза',zh:'粉',sw:['#fdeaf2','#d22d6a','#2a1721','#ff8ab5']},{id:'lavender',t:'Лаванда',zh:'紫',sw:['#e7dcfb','#7a4fd0','#1f172e','#b99bf5']},
  {id:'peach',t:'Персик',zh:'桃',sw:['#ffe1cd','#e0602b','#2a1b13','#ffa477']},{id:'mint',t:'Мята',zh:'绿',sw:['#d2f4ea','#12927a','#132421','#6fe0c4']},{id:'sky',t:'Небо',zh:'天',sw:['#d5ebfb','#2385d6','#13202c','#7cc0f7']}];
const BGS=[
  {id:'waves',t:'Морские волны',zh:'海',p:200},
  {id:'lattice',t:'Оконная решётка',zh:'窗',p:200},
  {id:'clouds',t:'Облака удачи',zh:'云',p:250},
  {id:'bamboo',t:'Бамбуковая роща',zh:'竹',p:300},
  {id:'mountains',t:'Горы в тумане',zh:'山',p:400},
  {id:'lanterns',t:'Праздник фонарей',zh:'灯',p:400},
  {id:'wall',t:'Ночь над Великой стеной',zh:'城',p:600}];
const FXS=[
  {id:'star',t:'Звёздочки',zh:'星',p:150},
  {id:'petal',t:'Лепестки сливы',zh:'花',p:250},
  {id:'coins',t:'Золотые монеты',zh:'钱',p:300},
  {id:'firework',t:'Фейерверк',zh:'炮',p:450}];
function applyLook(){
  const r=document.documentElement;
  const set=(k,v)=>{if(v)r.setAttribute(k,v);else r.removeAttribute(k)};
  set('data-skin',state.skin);set('data-pskin',state.pskin);set('data-bg',state.bg);set('data-bighz',state.bigHz?'1':'');
}
function fxBurst(kind){
  if(!kind||matchMedia('(prefers-reduced-motion: reduce)').matches||!document.body.animate)return;
  let box=document.getElementById('fx');if(!box){box=document.createElement('div');box.id='fx';document.body.appendChild(box)}
  const W=innerWidth,Hh=innerHeight,R=(a,b)=>a+Math.random()*(b-a);
  const put=(cls,x,y,frames,dur,txt)=>{const e=document.createElement('i');e.className=cls;if(txt)e.textContent=txt;e.style.left=x+'px';e.style.top=y+'px';box.appendChild(e);
    const a=e.animate(frames,{duration:dur,easing:'cubic-bezier(.2,.6,.3,1)',fill:'forwards'});a.onfinish=()=>e.remove();setTimeout(()=>e.remove(),dur+400)};
  if(kind==='petal')for(let k=0;k<18;k++){const x=R(0,W),dx=R(-70,70),rot=R(180,720);
    put('fx-petal',x,-20,[{transform:'translate(0,0) rotate(0deg)',opacity:0},{opacity:.95,offset:.1},{transform:`translate(${dx}px,${Hh*.55}px) rotate(${rot/2}deg)`,opacity:.9,offset:.6},{transform:`translate(${-dx/2}px,${Hh+40}px) rotate(${rot}deg)`,opacity:0}],R(2400,3800))}
  if(kind==='coins')for(let k=0;k<16;k++){const dx=R(-W*.42,W*.42),up=R(Hh*.35,Hh*.7);
    put('fx-coin',W/2-8,Hh-10,[{transform:'translate(0,0) scale(.6)',opacity:0},{opacity:1,offset:.08},{transform:`translate(${dx*.6}px,${-up}px) scale(1.1)`,opacity:1,offset:.5},{transform:`translate(${dx}px,40px) scale(.9)`,opacity:0}],R(1500,2300))}
  if(kind==='star')for(let k=0;k<14;k++){
    put('fx-star',R(10,W-30),R(60,Hh*.75),[{transform:'scale(0) rotate(0deg)',opacity:0},{transform:'scale(1.3) rotate(90deg)',opacity:1,offset:.35},{transform:'scale(0) rotate(200deg)',opacity:0}],R(900,1600),'★')}
  if(kind==='firework')for(let b=0;b<3;b++){const cx=R(W*.2,W*.8),cy=R(Hh*.15,Hh*.5),col=['#f2c14e','#ff7a59','#7fb2ff','#8fe0b0','#f29ac0'][Math.floor(R(0,5))];
    setTimeout(()=>{for(let k=0;k<20;k++){const an=k/20*Math.PI*2,rr=R(60,130);const e=document.createElement('i');e.className='fx-spark';e.style.left=cx+'px';e.style.top=cy+'px';e.style.background=col;box.appendChild(e);
      const a=e.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(an)*rr}px,${Math.sin(an)*rr}px) scale(1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(an)*rr*1.15}px,${Math.sin(an)*rr*1.15+30}px) scale(.3)`,opacity:0}],{duration:1100,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'});a.onfinish=()=>e.remove()}},b*260)}
}

/* ---------- достижения ---------- */
const learnedN=()=>ALL.filter(w=>'lm'.includes(st(w))).length;
const themesDone=()=>{const m={};for(const w of ALL){const k=w.lv+'|'+w.th,x=m[k]||(m[k]={n:0,k:0,own:0});x.n++;if(isKnown(w))x.k++;if('m'===st(w))x.own++}return Object.values(m).filter(x=>x.n===x.k&&x.own>0).length};
const A=(id,zh,t,d,c,cur,need)=>({id,zh,t,d,c,cur,need});
const ACH=[
  A('w10','十','Первые шаги','Выучить 10 слов',30,learnedN,10),
  A('w50','五','Полсотни','Выучить 50 слов',60,learnedN,50),
  A('w100','百','Сотня','Выучить 100 слов',120,learnedN,100),
  A('w250','多','Словарный запас','Выучить 250 слов',250,learnedN,250),
  A('w500','半','Полтысячи','Выучить 500 слов',500,learnedN,500),
  A('w1000','千','Тысяча','Выучить 1000 слов',1000,learnedN,1000),
  A('s3','三','Три дня подряд','Заниматься 3 дня подряд',30,()=>streakInfo().n,3),
  A('s7','周','Неделя подряд','Заниматься 7 дней подряд',80,()=>streakInfo().n,7),
  A('s14','坚','Две недели','Заниматься 14 дней подряд',160,()=>streakInfo().n,14),
  A('s30','月','Месяц подряд','Заниматься 30 дней подряд',400,()=>streakInfo().n,30),
  A('g7','标','Цель за целью','Выполнить дневную цель 7 раз',100,()=>state.stat.goalDays||0,7),
  A('e1','考','Первый экзамен','Пройти мини-экзамен',40,()=>state.stat.exams||0,1),
  A('e10','试','Экзаменатор','Пройти 10 мини-экзаменов',200,()=>state.stat.exams||0,10),
  A('ep','满','Без единой ошибки','Сдать мини-экзамен без ошибок',150,()=>state.stat.perfExam||0,1),
  A('gr1','法','Первая структура','Изучить грамматическую структуру',40,()=>Object.keys(state.gr).length,1),
  A('gr10','文','Грамматист','Изучить 10 структур',150,()=>Object.keys(state.gr).length,10),
  A('gr30','通','Знаток грамматики','Изучить 30 структур',400,()=>Object.keys(state.gr).length,30),
  A('d5','话','Собеседник','Прочитать 5 диалогов',50,()=>Object.keys(state.dlg).length,5),
  A('d20','谈','Душа компании','Прочитать 20 диалогов',200,()=>Object.keys(state.dlg).length,20),
  A('wr10','笔','Первые черты','Написать 10 иероглифов от руки',50,()=>state.stat.write||0,10),
  A('wr50','书','Каллиграф','Написать 50 иероглифов от руки',250,()=>state.stat.write||0,50),
  A('t50','打','Быстрые пальцы','50 верных ответов с клавиатуры',100,()=>state.stat.typed||0,50),
  A('b50','句','Строитель фраз','Собрать 50 предложений без ошибок',120,()=>state.stat.build||0,50),
  A('th1','题','Тема закрыта','Полностью пройти одну тему',60,themesDone,1),
  A('th5','路','Пять остановок','Полностью пройти 5 тем',250,themesDone,5),
  A('bz20','快','Молния','Набрать 20 очков в блице',80,()=>state.blitz||0,20),
  A('bz35','电','Скорость света','Набрать 35 очков в блице',250,()=>state.blitz||0,35),
  A('c5','我','Свой словарь','Добавить 5 своих слов',40,()=>state.custom.length,5),
  A('l5','升','Пятый уровень','Достичь 5 уровня',100,()=>lvlOf(state.xp),5),
  A('l10','高','Десятый уровень','Достичь 10 уровня',400,()=>lvlOf(state.xp),10),
  A('buy1','买','Первая покупка','Купить что-нибудь в магазине',20,()=>state.own.length,1)];
let achLock=false;
function checkAch(){
  if(achLock)return;achLock=true;
  let got=false;
  try{for(const a of ACH){if(state.ach[a.id])continue;let v=0;try{v=a.cur()}catch(e){}
    if(v>=a.need){state.ach[a.id]=today();state.coins+=a.c;got=true;toast('Достижение: '+a.t+' · +'+a.c+' монет')}}}finally{achLock=false}
  if(got)save();
}

/* ---------- что делать дальше: одна кнопка ---------- */
function contPlan(){
  if(state.level===null)return {t:'Выбрать уровень',go:()=>go('pick')};
  const r=state.resume;
  if(r&&r.items&&r.pos<r.items.length)return {t:'Продолжить урок',s:'задание '+(r.done+1)+' из '+r.total,go:()=>go('lesson',{resume:true})};
  const due=dueList(),t=target(),q=queue(),more=q.length>0;
  if(due.length)return {t:'Повторить слова',s:Math.min(20,due.length)+' из '+due.length+' на сегодня',go:()=>go('review','srs')};
  if(examDueNow(more))return {t:'Мини-экзамен',s:Math.min(EXAM,examPool().length)+' слов без подсказок',go:()=>go('exam')};
  if(t<=MAXL&&!state.scr[t])return {t:'Проверить, что уже знаю',s:LVNAME[t],go:()=>go('screen',t)};
  if(more)return {t:'Новый урок',s:q.slice(0,LESSON).map(w=>w.hz).join(' · '),go:()=>go('lesson')};
  const g=GR.find(g=>!state.gr[g.id]);
  if(g)return {t:'Грамматика',s:g.t,go:()=>go('gram',g)};
  return {t:'Блиц на время',s:'60 секунд',go:()=>go('blitz')};
}
function heroHTML(){
  const d=today(),x=dayRow(d),g=state.goal,p=Math.min(1,x[2]/g),C=2*Math.PI*44,lv=lvlOf(state.xp),r=rankOf(lv),b0=lvlBase(lv),b1=lvlBase(lv+1),c=contPlan();
  return `<div class="card hero">
    <div class="ring${p>=1?' full':''}" title="Дневная цель"><svg viewBox="0 0 104 104"><circle class="tr" cx="52" cy="52" r="44"/><circle class="pr" cx="52" cy="52" r="44" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-p)).toFixed(1)}"/></svg>
      <div class="rc"><b>${x[2]}</b><span>из ${g} очков</span><span>${p>=1?'цель дня есть':'цель дня'}</span></div></div>
    <div class="hinfo"><div class="rank"><span class="zh">${r[0]}</span><b>Уровень ${lv}</b><span class="muted small">${esc(r[1])} · ${esc(r[2])}</span></div>
      <div class="xpbar"><i style="width:${(100*(state.xp-b0)/(b1-b0)).toFixed(1)}%"></i></div>
      <div class="muted small">${state.xp-b0} из ${b1-b0} очков до уровня ${lv+1} · ${COIN} ${state.coins} монет</div></div>
    <div class="row"><button class="btn primary big" data-g="cont">${esc(c.t)}${c.s?`<span class="contsub">${esc(c.s)}</span>`:''}</button><button class="btn" data-g="rewards">Магазин и награды</button></div></div>`;
}

/* ---------- слово дня ---------- */
function wodPick(){const L=BK.extra.filter(x=>x[3]<=6&&x[0].length>=2&&x[2].length>3);if(!L.length)return null;return L[(today()*7919)%L.length]}
function wodHTML(){
  const x=wodPick();if(!x)return '';const have=state.custom.some(c=>c.hz===x[0]);
  return `<div class="card side wod"><div class="eyebrow">Слово дня · HSK ${x[3]}</div><div class="py">${esc(x[1])}</div><div class="zh">${esc(x[0])}</div><div>${esc(x[2])}</div>
    <div class="row"><button class="btn sm" data-g="wodopen" data-hz="${esc(x[0])}">Открыть карточку</button>${have?'<span class="chip">в моих словах</span>':`<button class="btn sm" data-g="wodadd" data-hz="${esc(x[0])}">В мои слова</button>`}</div></div>`;
}

/* ---------- итоги недели ---------- */
const weekId=d=>Math.floor((d+3)/7);            // неделя с понедельника
const dow=d=>((d+3)%7+7)%7;                      // 0 = понедельник … 6 = воскресенье
function wkRoll(){const w=weekId(today());if(!state.wk||state.wk.w!==w)state.wk={w,err:{}}}
function weekHTML(){
  wkRoll();const t=today(),mon=t-dow(t),rows=[0,1,2,3,4,5,6].map(i=>dayRow(mon+i)),mx=Math.max(state.goal,...rows.map(r=>r[2]));
  const S=k=>rows.reduce((a,r)=>a+r[k],0),acc=S(4)?Math.round(100*S(3)/S(4)):null,act=rows.filter((r,i)=>state.days[mon+i]).length;
  const hard=Object.entries(state.wk.err).sort((a,b)=>b[1]-a[1]).filter(e=>WM.get(e[0])).slice(0,3);
  const N=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  return `<div class="wbars">${rows.map((r,i)=>`<div class="${r[2]>=state.goal?'goal':''}${mon+i===t?' today':''}"><span>${r[2]||''}</span><i style="height:${Math.round(100*r[2]/mx)}%"></i>${N[i]}</div>`).join('')}</div>
  <p class="muted small" style="margin:6px 0 10px">Очки по дням. Зелёный столбик: дневная цель ${state.goal} выполнена.</p>
  <div class="wstat"><div><b>${S(0)}</b><span>новых слов</span></div><div><b>${S(1)}</b><span>повторено</span></div><div><b>${S(2)}</b><span>очков</span></div><div><b>${acc===null?'—':acc+'%'}</b><span>верных ответов</span></div><div><b>${act} из 7</b><span>дней с занятиями</span></div></div>
  ${hard.length?`<p style="margin:12px 0 0"><span class="muted small">Самые трудные слова недели</span><br>${hard.map(e=>`<span class="hzw" role="button" tabindex="0" data-w="${e[0]}" style="font-family:var(--font-zh);font-size:22px">${e[0]}</span> <span class="muted small">${esc(gloss(WM.get(e[0])))} · ошибок: ${e[1]}</span>`).join('<br>')}</p>`:''}`;
}
function weekCard(){if(dow(today())!==6)return '';return `<div class="card side"><div class="eyebrow">Итоги недели</div><h3>Как прошла неделя</h3>${weekHTML()}</div>`}

/* ---------- карта пути ---------- */
const PANDA=`<defs><radialGradient id="pdH" cx=".5" cy=".38" r=".68"><stop offset=".58" stop-color="#ffffff"/><stop offset="1" stop-color="#e3ded7"/></radialGradient><radialGradient id="pdB" cx=".5" cy=".3" r=".75"><stop offset=".5" stop-color="#fcfbf9"/><stop offset="1" stop-color="#d9d3cb"/></radialGradient><linearGradient id="pdK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d3835"/><stop offset="1" stop-color="#1e1b19"/></linearGradient></defs>
<ellipse cx="60" cy="124" rx="40" ry="4.5" fill="#000" opacity=".14"/>
<ellipse cx="33" cy="109" rx="17.5" ry="13" fill="url(#pdK)" transform="rotate(-18 33 109)"/><ellipse cx="87" cy="109" rx="17.5" ry="13" fill="url(#pdK)" transform="rotate(18 87 109)"/>
<ellipse cx="25.5" cy="113.5" rx="6.2" ry="5" fill="#6d645e"/><circle cx="19" cy="107" r="2.1" fill="#6d645e"/><circle cx="24" cy="104.6" r="2.1" fill="#6d645e"/><circle cx="29.6" cy="105" r="2.1" fill="#6d645e"/>
<ellipse cx="94.5" cy="113.5" rx="6.2" ry="5" fill="#6d645e"/><circle cx="101" cy="107" r="2.1" fill="#6d645e"/><circle cx="96" cy="104.6" r="2.1" fill="#6d645e"/><circle cx="90.4" cy="105" r="2.1" fill="#6d645e"/>
<ellipse cx="60" cy="90" rx="33" ry="30" fill="url(#pdB)"/>
<path d="M26 80Q60 58 94 80Q98 94 88 105Q81 110 77 101Q80 88 60 84Q40 88 43 101Q39 110 32 105Q22 94 26 80Z" fill="url(#pdK)"/>
<ellipse cx="60" cy="101" rx="15" ry="12.5" fill="#fff" opacity=".55"/>
<path d="M85 114L99 56" stroke="#5aa868" stroke-width="4.2" stroke-linecap="round"/><path d="M88.3 100l4 1M91.3 87.5l4 1M94.3 75l4 1" stroke="#3f8650" stroke-width="1.4" stroke-linecap="round"/>
<path d="M99 57q3-14 14-16q-1 11-14 16zM98.5 61q11-7 19-1q-9 5-19 1zM96 72q10-3 15 4q-9 2-15-4z" fill="#6cbd79"/><path d="M99 57q7-9 13-15M98.5 61q10-2 18-.5" stroke="#3f8650" stroke-width=".8" fill="none"/>
<ellipse cx="86.5" cy="100" rx="7.5" ry="6.4" fill="#2a2623"/>
<circle cx="34.5" cy="22.5" r="11.5" fill="url(#pdK)"/><circle cx="85.5" cy="22.5" r="11.5" fill="url(#pdK)"/><circle cx="34.5" cy="23.5" r="5.2" fill="#544c47"/><circle cx="85.5" cy="23.5" r="5.2" fill="#544c47"/>
<ellipse cx="60" cy="46" rx="33.5" ry="28.5" fill="url(#pdH)" stroke="#cfc8bf" stroke-width=".8"/>
<ellipse cx="46.2" cy="47" rx="7" ry="9.6" fill="#27231f" transform="rotate(32 46.2 47)"/><ellipse cx="73.8" cy="47" rx="7" ry="9.6" fill="#27231f" transform="rotate(-32 73.8 47)"/>
<g class="peye"><circle cx="47.6" cy="45.6" r="2.8" fill="#0d0a09" stroke="#7a6e66" stroke-width=".7"/><circle cx="72.4" cy="45.6" r="2.8" fill="#0d0a09" stroke="#7a6e66" stroke-width=".7"/><circle cx="48.6" cy="44.6" r="1" fill="#fff"/><circle cx="73.4" cy="44.6" r="1" fill="#fff"/></g>
<ellipse cx="60" cy="58" rx="11.5" ry="8.6" fill="#fff"/>
<path d="M55.4 53.6q4.6-2.3 9.2 0q.6 3.5-4.6 4.7q-5.2-1.2-4.6-4.7z" fill="#1f1c1a"/><ellipse cx="59" cy="54.3" rx="1.7" ry=".7" fill="#fff" opacity=".35"/>
<path d="M60 58.3v2.3M60 60.6q-3.2 3.4-6.4.9M60 60.6q3.2 3.4 6.4.9" fill="none" stroke="#3a3532" stroke-width="1.3" stroke-linecap="round"/>
<ellipse cx="39.5" cy="58.5" rx="4.6" ry="2.6" fill="#f4a6b4" opacity=".38"/><ellipse cx="80.5" cy="58.5" rx="4.6" ry="2.6" fill="#f4a6b4" opacity=".38"/>`;
// панда-путник сидит над текущей остановкой
const pandaWalker=(x,y)=>`<g class="trav"><g transform="translate(${x-27} ${y}) scale(.45)">${PANDA}</g></g>`;
function mapHTML(T,ths){
  const W=360,dy=104,top=170,n=ths.length,Hh=top+n*dy+170;
  const info=ths.map(c=>{const ws=ALL.filter(w=>w.lv===T&&w.th===c),dn=ws.filter(isKnown).length;return {c,n:ws.length,dn,full:dn===ws.length}});
  let cur=info.findIndex(x=>!x.full);if(cur<0)cur=n;
  const X=i=>180+(i%2?1:-1)*92,Y=i=>top+i*dy;
  const rnd=(a,b)=>{const v=Math.sin(a*127.1+b*311.7+T*17.3)*43758.5453;return v-Math.floor(v)};
  const cut=s=>s.replace(/^M[\d. -]+/,'');
  const seg=i=>`M${X(i)} ${Y(i)}C${X(i)} ${Y(i)+dy*.55} ${X(i+1)} ${Y(i+1)-dy*.55} ${X(i+1)} ${Y(i+1)}`;
  const endX=180,endY=Y(n-1)+dy+10,head=`M180 ${top-74}C180 ${top-30} ${X(0)} ${top-40} ${X(0)} ${Y(0)}`,tail=`C${X(n-1)} ${Y(n-1)+dy*.55} ${endX} ${endY-50} ${endX} ${endY}`;
  let road=head;for(let i=0;i<n-1;i++)road+=cut(seg(i));road+=tail;
  let walked='';if(cur>0){walked=head;for(let i=0;i<Math.min(cur,n)-1;i++)walked+=cut(seg(i));if(cur>=n)walked+=tail}
  const roadX=(i,f)=>X(i)+(X(i+1)-X(i))*(3*f*f-2*f*f*f);
  // крупные декорации
  const D=[
    (x,y)=>`<path class="d1" d="M${x-36} ${y+20}l24-42 15 22 12-17 21 37z"/><path class="d2" d="M${x-12} ${y-22}l-8 14 7-4 4 6 4-7z"/><path class="tf" d="M${x-30} ${y+20}q-2-6-5-8M${x-30} ${y+20}q0-7 0-10M${x+26} ${y+20}q2-6 5-8"/>`,
    (x,y)=>`<path class="g1" d="M${x-18} ${y+16}l11-32 11 32zM${x+1} ${y+18}l9-26 9 26z"/><path class="g2" d="M${x-14} ${y+4}l7-20 7 20zM${x+4} ${y+8}l6-16 6 16z"/><path class="s1" d="M${x-7} ${y+16}v8M${x+10} ${y+18}v6"/>`,
    (x,y)=>`<path class="a1" d="M${x-22} ${y-2}q22-15 44 0l-5 3h-34zM${x-16} ${y-15}q16-13 32 0l-4 3h-24zM${x-10} ${y-27}q10-11 20 0l-3 3h-14z"/><path class="d2" d="M${x-14} ${y+1}h28v18h-28zM${x-10} ${y-12}h20v10h-20zM${x-5} ${y-24}h10v9h-10z"/><path class="w1" d="M${x-3} ${y+8}h6v11h-6z"/><path class="s1" d="M${x} ${y-27}v-10"/><circle class="r1" cx="${x}" cy="${y-38}" r="2.5"/>`,
    (x,y)=>`<path class="s1" style="stroke:var(--good);opacity:.65;stroke-width:4.5" d="M${x-12} ${y+24}v-48M${x+4} ${y+24}v-38M${x+16} ${y+24}v-28"/><path class="s1" style="stroke:var(--surface);opacity:.8;stroke-width:1.2" d="M${x-15} ${y+6}h6M${x-15} ${y-8}h6M${x+1} ${y+8}h6M${x+1} ${y-4}h6M${x+13} ${y+10}h6"/><path class="g2" d="M${x-12} ${y-16}q15-11 22-2q-13 0-22 2zM${x+4} ${y-8}q-15-9-22 0q13 0 22 0zM${x+16} ${y}q13-9 19-1q-11 0-19 1zM${x+4} ${y+6}q13-8 18-1q-10 0-18 1z"/>`,
    (x,y)=>`<ellipse class="wt" cx="${x}" cy="${y+10}" rx="36" ry="12"/>${wv(x-14,y+6,.4)}${wv(x+12,y+13,1.2)}<g class="mbob"><path class="d2" d="M${x-13} ${y+6}h26l-6 7h-14z"/><path class="s1" d="M${x} ${y+6}v-18"/><path class="r1" d="M${x+1} ${y-11}l13 9h-13z"/></g>`,
    (x,y)=>`<path class="r1" d="M${x-26} ${y-13}q26-7 52 0l-5 6h-42z"/><path class="d2" d="M${x-18} ${y-7}h5v28h-5zM${x+13} ${y-7}h5v28h-5z"/><path class="a1" d="M${x-21} ${y-2}h42v3.5h-42z"/><path class="w1" d="M${x-5} ${y-12}h10v5h-10z"/>`,
    (x,y)=>`<path class="s1" d="M${x-24} ${y-18}q24 11 48 0"/><g class="msway"><path class="s1" d="M${x-11} ${y-13}v5"/><ellipse class="r1" cx="${x-11}" cy="${y+1}" rx="8" ry="10"/><path class="w1" d="M${x-14} ${y+11}h6v6h-6z"/></g><g class="msway" style="animation-delay:-1.4s"><path class="s1" d="M${x+11} ${y-12}v5"/><ellipse class="r1" cx="${x+11}" cy="${y+3}" rx="7" ry="9"/><path class="w1" d="M${x+8} ${y+12}h6v5h-6z"/></g>`,
    (x,y)=>`<path class="g1" d="M${x-32} ${y+22}q32-24 64 0z"/><path class="tea" d="M${x-24} ${y+16}q24-14 48 0M${x-17} ${y+10}q17-9 34 0M${x-9} ${y+5}q9-5 18 0"/><circle class="f1" cx="${x-20}" cy="${y+19}" r="2"/><circle class="f2" cx="${x+14}" cy="${y+18}" r="2"/>`,
    (x,y)=>`<path class="a1" d="M${x-24} ${y-4}q24-17 48 0l-6 4h-36z"/><path class="d2" d="M${x-16} ${y}h32v19h-32z"/><path class="w1" d="M${x-4} ${y+7}h8v12h-8zM${x-13} ${y+4}h6v6h-6zM${x+7} ${y+4}h6v6h-6z"/><path class="s1" d="M${x+16} ${y-10}q6-8 0-14"/>`,
    (x,y)=>`<ellipse class="wt" cx="${x}" cy="${y+14}" rx="38" ry="10"/>${wv(x-16,y+15,.2)}${wv(x+14,y+17,1)}<path class="s1" style="stroke-width:4.5" d="M${x-28} ${y+10}q28-28 56 0"/><path class="s1" d="M${x-16} ${y}v10M${x} ${y-4}v14M${x+16} ${y}v10"/>`,
    (x,y)=>`<path class="d1" d="M${x-38} ${y+22}l38-58 38 58z"/><path class="d2" d="M${x} ${y-36}l-11 17 8-4 4 6 5-7 6 5z"/><path class="cloudw" d="M${x-30} ${y-2}q8-8 16-2q8-8 18 0q10-6 16 2q-25 6-50 0z"/>`,
    (x,y)=>`<path class="r1" d="M${x-24} ${y-4}q24-26 48 0z"/><path class="s1" d="M${x} ${y-4}v24"/><path class="d2" d="M${x-16} ${y+10}h32v4h-32zM${x-13} ${y+14}h3v8h-3zM${x+10} ${y+14}h3v8h-3z"/><circle class="f2" cx="${x-8}" cy="${y+7}" r="3"/><circle class="f1" cx="${x+2}" cy="${y+7}" r="3"/><circle class="g2" cx="${x+11}" cy="${y+7}" r="3"/>`,
    (x,y)=>`<path class="s1" d="M${x-4} ${y+22}v-12M${x+5} ${y+22}v-12"/><ellipse cx="${x}" cy="${y+4}" rx="13" ry="8" fill="var(--surface)" stroke="var(--muted)" stroke-width="1.4"/><path d="M${x+10} ${y}q8-14 2-22" fill="none" stroke="var(--muted)" stroke-width="3.2" stroke-linecap="round"/><circle class="r1" cx="${x+12}" cy="${y-23}" r="2.6"/><path class="d2" d="M${x-13} ${y+4}q-8 2-12 8q8 0 12-3z"/>`,
    (x,y)=>`<g class="msway"><path class="s1" d="M${x} ${y-24}q-10 22 6 46"/><path class="r1" d="M${x} ${y-40}l12 16-12 12-12-12z"/><path class="w1" d="M${x} ${y-40}v28M${x-12} ${y-24}h24" style="fill:none;stroke:var(--warn);stroke-width:1.5"/></g>`,
    (x,y)=>`<path class="d2" d="M${x-12} ${y-14}q12-9 24 0l-3 3h-18zM${x-7} ${y-11}h14v12h-14zM${x-10} ${y+1}h20v4h-20zM${x-4} ${y+5}h8v14h-8zM${x-11} ${y+19}h22v4h-22z"/><path class="w1" d="M${x-3.5} ${y-8}h7v7h-7z"/><path class="tf" d="M${x-18} ${y+23}q-2-6-5-8M${x-18} ${y+23}q0-7 0-10M${x+18} ${y+23}q2-6 5-8M${x+18} ${y+23}q0-7 0-10"/>`,
    (x,y)=>`<path class="s1" style="stroke-width:3.5" d="M${x} ${y+22}q-4-18 2-30"/><circle class="blos" cx="${x-10}" cy="${y-10}" r="11"/><circle class="blos" cx="${x+8}" cy="${y-16}" r="13"/><circle class="blos" cx="${x+14}" cy="${y-2}" r="9"/><circle class="f1" cx="${x-16}" cy="${y+14}" r="1.8"/><circle class="f1" cx="${x+20}" cy="${y+18}" r="1.8"/><circle class="f1" cx="${x-4}" cy="${y+20}" r="1.8"/>`];
  const wv=(x,y,d)=>`<path class="wave" style="animation-delay:${-(d||0)}s" d="M${x-9} ${y}q4.5-4 9 0q4.5 4 9 0"/>`;
  const cloud=(x,y,s,c)=>`<g class="mcl${c||''}"><path class="d1" transform="translate(${x} ${y}) scale(${s})" d="M0 12c0-9 14-10 16-2 4-10 22-7 20 4 10-2 12 11 2 12H4c-9 0-10-12-4-14z"/></g>`;
  // небо: солнце с лучами, облака, птицы, дальние горы
  let sky=`<defs><linearGradient id="mapsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--soft)"/><stop offset="1" style="stop-color:var(--soft);stop-opacity:0"/></linearGradient></defs>
    <rect x="0" y="0" width="${W}" height="${top+60}" fill="url(#mapsky)"/>
    <g class="mrays"><path class="w1" style="opacity:.35" d="M296 6v12M296 62v12M262 40h12M318 40h12M272 16l8 8M312 56l8 8M272 64l8-8M312 24l8-8"/></g><circle class="w1" cx="296" cy="40" r="18"/><circle cx="296" cy="40" r="12" fill="var(--warn)" opacity=".35"/>
    ${cloud(26,26,1.35)}${cloud(206,58,1,' b')}${cloud(120,18,.8,' b')}
    <g class="mbird"><path d="M0 70q5-6 10 0q5-6 10 0M26 60q4-5 8 0q4-5 8 0M14 84q4-5 8 0q4-5 8 0"/></g>
    <path class="d1" d="M0 ${top-34}l34-52 28 30 34-58 46 52 30-34 44 54 34-46 52 46 58-36v60H0z"/>
    <path class="d2" style="opacity:.2" d="M0 ${top-22}l50-34 44 22 56-40 60 36 50-26 100 42v20H0z"/>
    <path class="d2" d="M62 ${top-86}l-6 10 5-3 3 5 4-6zM96 ${top-114}l-7 12 6-4 4 6 4-7zM216 ${top-88}l-6 11 5-3 4 5 3-6z"/>`;
  // рельеф: холмы, реки с мостами, трава, цветы, камни
  let land='',over='';
  for(let i=0;i<n;i++){
    const y0=Y(i),ym=y0+dy/2;
    land+=`<ellipse class="${i%2?'hill':'hill2'}" cx="${i%2?70:290}" cy="${y0+18}" rx="${130+rnd(i,1)*50}" ry="${44+rnd(i,2)*18}"/>`;
    if(i<n-1&&i%4===2){
      // река: неровные берега, волны, кувшинки и камыш, чтобы её нельзя было спутать с дорогой
      const ry=ym+2;
      land+=`<path class="river" d="M-6 ${ry-16}C50 ${ry-34} 110 ${ry} 180 ${ry-13}S300 ${ry-30} 366 ${ry-10}V${ry+20}C310 ${ry+4} 246 ${ry+32} 180 ${ry+17}S56 ${ry+6} -6 ${ry+24}Z"/>
        <path class="bank" d="M-6 ${ry-16}C50 ${ry-34} 110 ${ry} 180 ${ry-13}S300 ${ry-30} 366 ${ry-10}M366 ${ry+20}C310 ${ry+4} 246 ${ry+32} 180 ${ry+17}S56 ${ry+6} -6 ${ry+24}"/>
        ${wv(34,ry-6,0)}${wv(82,ry+4,.7)}${wv(128,ry-2,1.4)}${wv(236,ry+8,.3)}${wv(286,ry-8,1.1)}${wv(330,ry+4,1.8)}
        <ellipse class="lily" cx="${i%8===2?70:290}" cy="${ry+6}" rx="7" ry="4"/><circle class="blos" style="opacity:.9" cx="${i%8===2?72:288}" cy="${ry+4}" r="2.4"/><ellipse class="lily" cx="${i%8===2?92:268}" cy="${ry-2}" rx="5" ry="3"/>
        <path class="reed" d="M${i%8===2?318:36} ${ry-12}v-16M${i%8===2?324:42} ${ry-10}v-20M${i%8===2?330:30} ${ry-9}v-13"/><path class="reedtop" d="M${i%8===2?322.6:40.6} ${ry-30}h2.8v9h-2.8zM${i%8===2?316.6:34.6} ${ry-28}h2.8v8h-2.8z"/>`;
      over+=`<path class="rail" d="M${150} ${ym+12}q30-22 60 0M${150} ${ym-6}q30-22 60 0"/><path class="rail2" d="M158 ${ym+7}v-18M170 ${ym+1}v-18M180 ${ym-1}v-18M190 ${ym+1}v-18M202 ${ym+7}v-18"/>`;
    }
    if(i<n-1)for(let k=0;k<9;k++){
      const f=.22+rnd(i,10+k)*.56,yy=y0+dy*f,rx=roadX(i,f);let xx=14+rnd(i,30+k)*332;
      if(Math.abs(xx-rx)<34)xx=xx<rx?rx-40-rnd(i,50+k)*30:rx+40+rnd(i,50+k)*30;if(xx<10||xx>350)continue;
      const kind=Math.floor(rnd(i,70+k)*6);
      land+=kind<3?`<path class="tf" d="M${xx} ${yy}q-2-6-5-8M${xx} ${yy}q0-7 0-10M${xx} ${yy}q2-6 5-8"/>`
        :kind===3?`<circle class="f1" cx="${xx}" cy="${yy}" r="2.2"/><circle class="f2" cx="${xx+5}" cy="${yy+3}" r="1.8"/><path class="tf" d="M${xx} ${yy+2}v5"/>`
        :kind===4?`<circle class="f3" cx="${xx}" cy="${yy}" r="2.2"/><circle class="f2" cx="${xx-5}" cy="${yy+2}" r="1.7"/>`
        :`<ellipse class="d2" cx="${xx}" cy="${yy}" rx="6" ry="3.6"/><ellipse class="d1" cx="${xx+6}" cy="${yy+2}" rx="4" ry="2.6"/>`;
    }
  }
  let deco='';
  for(let i=0;i<n;i++){const ym=Y(i)+dy/2,a=D[(i*5+T*3)%D.length],b=D[(i*5+T*3+7)%D.length],c=D[(i*5+T*3+11)%D.length],river=i<n-1&&i%4===2;
    deco+=a(i%2?40:320,Y(i)-4);                                // напротив остановки
    if(i<n-1&&!river)deco+=b(i%2?316:44,ym+6)+(rnd(i,3)>.35?c(i%2?52:308,ym+2):'');
    if(i%3===1)deco+=cloud(i%2?120:200,ym-14,.75,i%2?'':' b')}
  const wrap=s=>{const w=s.split(' '),L=[''];for(const x of w){if((L[L.length-1]+' '+x).trim().length>17&&L.length<2)L.push(x);else L[L.length-1]=(L[L.length-1]+' '+x).trim()}if(L[1]&&L[1].length>19)L[1]=L[1].slice(0,18)+'…';return L};
  const nodes=info.map((x,i)=>{const cx=X(i),cy=Y(i),R=24,C=2*Math.PI*R,p=x.dn/x.n,left=i%2===0,tx=left?cx+34:cx-34,L=wrap(TH[x.c]),lw=Math.max(...L.map(s=>s.length))*7.4+12;
    return `<g class="mnode${x.full?' full':''}${i===cur?' cur':''}" data-act="theme" data-th="${x.c}" role="button" tabindex="0" aria-label="${esc(TH[x.c])}: ${x.dn} из ${x.n}">
      <rect class="labbg" x="${left?tx-6:tx-lw+6}" y="${cy-(L.length>1?24:16)}" width="${lw}" height="${L.length>1?52:36}" rx="8"/>
      ${i===cur?`<circle class="mpulse" cx="${cx}" cy="${cy}" r="${R}"/>`:''}
      <ellipse cx="${cx}" cy="${cy+25}" rx="22" ry="5" fill="#000" opacity=".12"/>
      <circle class="base" cx="${cx}" cy="${cy}" r="${R}"/>${p>0&&!x.full?`<circle class="arc" cx="${cx}" cy="${cy}" r="${R}" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${cx} ${cy})"/>`:''}
      ${x.full?`<path d="M${cx-9} ${cy}l6 7 12-14" fill="none" stroke="var(--good)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g class="mflag"><path class="s1" d="M${cx+17} ${cy-16}v-20"/><path class="r1" style="opacity:.9" d="M${cx+17} ${cy-36}l14 6-14 6z"/></g>`:`<text class="num" x="${cx}" y="${cy}">${i+1}</text>`}
      ${L.map((s,k)=>`<text class="lab" x="${tx}" y="${cy-(L.length>1?8:0)+k*16}" text-anchor="${left?'start':'end'}">${esc(s)}</text>`).join('')}
      <text class="sub" x="${tx}" y="${cy+(L.length>1?24:16)}" text-anchor="${left?'start':'end'}">${x.dn} из ${x.n} слов</text></g>`}).join('');
  const done=cur>=n,tr=done?pandaWalker(endX+56,endY-22):pandaWalker(X(cur),Y(cur)-80);
  return `<div class="pmap"><svg viewBox="0 0 ${W} ${Hh}" role="group" aria-label="Карта тем">
    <g class="deco">${sky}${land}</g>
    <text class="tzh" x="180" y="${top-112}">路</text><text class="title" x="180" y="${top-92}">Путь по темам ${LVNAME[T]}</text>
    <path class="roadedge" d="${road}"/><path class="road" d="${road}"/>${walked?`<path class="walked" d="${walked}"/>`:''}<path class="dash" d="${road}"/>
    <g class="deco">${over}${deco}</g>
    <g class="deco" transform="translate(${endX} ${endY+22})"><ellipse cx="0" cy="34" rx="52" ry="8" fill="#000" opacity=".1"/><path class="a1" d="M-38 -8q38 -26 76 0l-8 6h-60zM-29 -32q29 -22 58 0l-6 6h-46zM-19 -54q19 -18 38 0l-5 6h-28z"/><path class="d2" d="M-27 -2h54v36h-54zM-20 -26h40v18h-40zM-12 -48h24v16h-24z"/><path class="w1" d="M-7 12h14v22h-14zM-17 -22h8v9h-8zM9 -22h8v9h-8zM-4 -44h8v8h-8z"/><path class="s1" d="M0 -54v-22"/><g class="mflag"><path class="r1" style="opacity:.95" d="M0 -76l18 8-18 8z"/></g>
      <g class="msway"><path class="s1" d="M-34 -4v6"/><ellipse class="r1" cx="-34" cy="10" rx="5" ry="7"/></g><g class="msway" style="animation-delay:-1s"><path class="s1" d="M34 -4v6"/><ellipse class="r1" cx="34" cy="10" rx="5" ry="7"/></g></g>
    <text class="title" x="180" y="${endY+80}">${done?'Все темы уровня пройдены':'Финиш: '+LVNAME[T]}</text>
    ${nodes}${tr}</svg></div>`;
}

/* ---------- варианты порядка слов, которые тоже считаются верными ---------- */
const TIMEW=new Set('今天 明天 昨天 现在 上午 下午 晚上 早上 中午 周末 明年 去年 今年 每天 最近 平时 平常 后天 前天 下周 上周 星期天 星期日 夏天 冬天 春天 秋天 小时候 以前 后来 将来 目前 刚才 白天 寒假 暑假 月末 年底 假期 下个月 上个月'.split(' '));
const SUBJW=new Set('我 你 他 她 它 您 我们 你们 他们 她们 咱们 大家 爸爸 妈妈 哥哥 姐姐 弟弟 妹妹 爷爷 奶奶 老师 孩子们 学生们 医生 经理'.split(' '));
const ALTS={'请把灯打开':['请打开灯'],'请把窗户关上':['请关上窗户'],'请把桌子擦干净':['请擦干净桌子'],'请把房间收拾干净':['请收拾干净房间'],'请把鞋脱了':['请脱了鞋'],
  '请把盐给我':['请给我盐'],'请把网址发给我':['请发给我网址'],'请把这些资料整理好':['请整理好这些资料'],'请把房间扫干净':['请扫干净房间'],'请把空调关了':['请关了空调'],
  '请给我菜单':['请给我菜单'],'我们一起去旅游吧':['咱们一起去旅游吧'],'你喝茶还是喝咖啡':['你喝咖啡还是喝茶'],'你喝红茶还是绿茶':['你喝绿茶还是红茶']};
function variants(z){
  const j=z.join(''),v=(ALTS[j]||[]).slice();
  if(z.length>=3&&((TIMEW.has(z[0])&&SUBJW.has(z[1]))||(SUBJW.has(z[0])&&TIMEW.has(z[1])))){const a=z.slice();a[0]=z[1];a[1]=z[0];v.push(a.join(''))}
  return v.filter(x=>x!==j);
}

/* ---------- сохранение незаконченного урока ---------- */
const SIDX=new Map();
function ser(v){
  if(!SIDX.size)SENT.forEach((s,i)=>SIDX.set(s,i));
  if(Array.isArray(v))return v.map(ser);
  if(v&&typeof v==='object'){
    if(v instanceof Set)return {$set:[...v]};
    if(v.hz&&WM.get(v.hz)===v)return {$w:v.hz};
    if(SIDX.has(v))return {$s:SIDX.get(v)};
    const o={};for(const k in v)o[k]=ser(v[k]);return o}
  return v;
}
function deser(v){
  if(Array.isArray(v))return v.map(deser);
  if(v&&typeof v==='object'){
    if('$w' in v){const w=WM.get(v.$w);if(!w)throw new Error('нет слова');return w}
    if('$s' in v){const s=SENT[v.$s];if(!s)throw new Error('нет фразы');return s}
    if('$set' in v)return new Set(v.$set);
    const o={};for(const k in v)o[k]=deser(v[k]);return o}
  return v;
}

/* ---------- блиц ---------- */
let blitzTimer=0;
function vBlitz(){
  clearInterval(blitzTimer);
  let pool=ALL.filter(w=>'klm'.includes(st(w)));if(pool.length<12)pool=ALL.filter(w=>w.lv<=Math.max(1,Math.min(target(),MAXL)));
  const start=()=>{
    let score=0,miss=0,left=60,busy=false,w=null;const t0=Date.now();
    const draw=()=>{w=pool[Math.floor(Math.random()*pool.length)];const opts=shuffle([w].concat(distract(w,3)));
      view.innerHTML=`<div class="blitz" style="display:flex;flex-direction:column;gap:14px"><div class="row" style="justify-content:space-between"><div class="eyebrow">Блиц · 60 секунд</div><div class="row"><span class="bscore" id="bs">${score}</span><button class="btn ghost" data-act="bquit" style="min-height:40px;padding:8px 14px">Выйти</button></div></div>
        <div class="timer${left<=10?' low':''}"><i id="bt" style="width:${100*left/60}%"></i></div>
        <div class="card task"><div class="prompt"><div class="hz${w.hz.length>3?' long':''}">${esc(w.hz)}</div></div>
        <div class="opts">${opts.map(x=>`<button class="opt" data-act="bpick" data-hz="${esc(x.hz)}">${esc(x.ru.length>60?gloss(x):x.ru)}</button>`).join('')}</div></div></div>`;busy=false};
    const end=()=>{clearInterval(blitzTimer);const rec=score>(state.blitz||0);if(rec)state.blitz=score;gStat('blitzGames');addXP(score);save();
      view.innerHTML=`<div class="card next"><div class="eyebrow">Блиц окончен</div><div class="score">${score}</div><p class="muted">${rec?'Новый рекорд. ':'Рекорд: '+state.blitz+'. '}Ошибок: ${miss}. Начислено очков: ${score}.</p>
        <div class="row"><button class="btn primary big" data-act="bagain">Ещё раз</button><button class="btn ghost" data-act="bhome">На главную</button></div></div>`;
      if(rec&&score>0)fxBurst(state.fx||'star')};
    blitzTimer=setInterval(()=>{if(current!=='blitz'){clearInterval(blitzTimer);return}left=60-Math.floor((Date.now()-t0)/1000);const b=document.getElementById('bt');if(b){b.style.width=Math.max(0,100*left/60)+'%';b.parentNode.classList.toggle('low',left<=10)}if(left<=0)end()},250);
    H.bpick=b=>{if(busy)return;busy=true;const ok=b.dataset.hz===w.hz;if(ok){score++;b.classList.add('good')}else{miss++;b.classList.add('wrong');const g=[...view.querySelectorAll('.opt')].find(x=>x.dataset.hz===w.hz);if(g)g.classList.add('good');mark(w,false)}
      setTimeout(()=>{if(current==='blitz'&&left>0)draw()},ok?140:750)};
    H.bquit=()=>{clearInterval(blitzTimer);go('train')};H.bagain=()=>vBlitz();H.bhome=()=>go('home');
    draw();
  };
  view.innerHTML=`<div class="card next"><div class="eyebrow">Блиц</div><h2>60 секунд на скорость</h2><p class="muted">Показывается слово, нужно выбрать перевод. Верный ответ: 1 очко, оно же идёт в общий счёт. Слова берутся из тех, что ты уже знаешь. Рекорд: ${state.blitz||0}.</p>
    <div class="row"><button class="btn primary big" data-act="bstart">Старт</button><button class="btn ghost" data-act="bhome">Назад</button></div></div>`;
  H.bstart=start;H.bhome=()=>go('train');
}

/* ---------- экран «Магазин и награды» ---------- */
let rwTab='shop';
function vRewards(tab){
  if(tab)rwTab=tab;
  const lv=lvlOf(state.xp),r=rankOf(lv),b0=lvlBase(lv),b1=lvlBase(lv+1),si=streakInfo();
  const item=(x,kind)=>{const own=state.own.includes(x.id),on=state[kind]===x.id;
    const prev=kind==='skin'?`<div class="sprev sk"><span style="background:${x.sw[1]}"></span><span style="background:${x.sw[0]}"></span><span style="background:${x.sw[2]}"></span><span style="background:${x.sw[3]}"></span></div>`
      :kind==='bg'?`<div class="sprev" data-bgprev="${x.id}"><span class="zh">${x.zh}</span></div>`:`<div class="sprev"><span class="zh">${x.zh}</span></div>`;
    return `<div class="sitem${on?' on':''}">${prev}<b>${esc(x.t)}</b>
      ${own?`<button class="btn${on?'':' primary'}" data-g="use" data-kind="${kind}" data-id="${x.id}">${on?'Снять':'Применить'}</button>`
        :`<button class="btn" data-g="buy" data-kind="${kind}" data-id="${x.id}" ${state.coins>=x.p?'':'disabled'}><span class="price">${COIN} ${x.p}</span></button>`}
      ${kind==='fx'?`<button class="btn ghost" data-g="fxtry" data-id="${x.id}">Показать</button>`:''}</div>`};
  const shop=`<p class="muted" style="margin:0">Монеты начисляются вместе с очками: за верные ответы, уровни и достижения. Купленное остаётся навсегда и переносится вместе с прогрессом.</p>
    ${UI.pick?`<h3>Палитры пикми режима · бесплатно</h3><div class="shopgrid">${PSKINS.map(x=>{const on=!state.skin&&(state.pskin||'')===x.id;return `<div class="sitem${on?' on':''}"><div class="sprev sk"><span style="background:${x.sw[0]}"></span><span style="background:${x.sw[1]}"></span><span style="background:${x.sw[2]}"></span><span style="background:${x.sw[3]}"></span></div><b>${esc(x.t)}</b><button class="btn${on?'':' primary'}" data-g="pskin" data-id="${x.id}" ${on?'disabled':''}>${on?'Выбрана':'Применить'}</button></div>`}).join('')}</div>
    <p class="muted small" style="margin:0">В пикми режиме сердечки идут по умолчанию. Если выбрать эффект ниже, он заменит сердечки, а дождь из сердечек за серию из 10 верных ответов останется.</p>`:''}
    <h3>Цветовые палитры</h3><div class="shopgrid">${SKINS.map(x=>item(x,'skin')).join('')}</div>
    <h3>Фоны</h3><div class="shopgrid">${BGS.map(x=>item(x,'bg')).join('')}</div>
    <h3>Эффекты за верный ответ</h3><div class="shopgrid">${FXS.map(x=>item(x,'fx')).join('')}</div>`;
  const got=ACH.filter(a=>state.ach[a.id]).length;
  const ach=`<p class="muted" style="margin:0">Получено: ${got} из ${ACH.length}. За каждое достижение начисляются монеты.</p><div class="achgrid">${ACH.map(a=>{const g=!!state.ach[a.id];let v=0;try{v=a.cur()}catch(e){}
    return `<div class="ach${g?' got':''}"><div class="medal">${a.zh}</div><div style="flex:1;min-width:0"><div class="at">${esc(a.t)}</div><div class="ad">${esc(a.d)} · ${COIN} ${a.c}</div>${g?'':`<div class="meter"><i class="k" style="width:${Math.min(100,100*v/a.need)}%"></i></div><div class="ad">${Math.min(v,a.need)} из ${a.need}</div>`}</div></div>`}).join('')}</div>`;
  const week=`<div class="card">${weekHTML()}</div>`;
  view.innerHTML=`<div class="row" style="justify-content:space-between"><h1>Магазин и награды</h1><button class="btn ghost sm" data-g="home">На главную</button></div>
  <div class="card hero"><div class="hinfo"><div class="rank"><span class="zh">${r[0]}</span><b>Уровень ${lv}</b><span class="muted small">${esc(r[1])} · ${esc(r[2])}</span></div>
    <div class="xpbar"><i style="width:${(100*(state.xp-b0)/(b1-b0)).toFixed(1)}%"></i></div>
    <div class="muted small">Всего очков: ${state.xp} · до уровня ${lv+1}: ${b1-state.xp} · серия: ${si.n} дн.${si.frozen?' (заморозка использована)':''}</div>
    <div style="font-size:20px;font-weight:700">${COIN} ${state.coins} монет</div></div></div>
  <div class="gtabs tabs">${[['shop','Магазин'],['ach','Достижения · '+got+'/'+ACH.length],['week','Неделя']].map(t=>`<button data-g="tab" data-tab="${t[0]}" aria-pressed="${rwTab===t[0]}">${t[1]}</button>`).join('')}</div>
  ${rwTab==='shop'?shop:rwTab==='ach'?ach:week}`;
  // предпросмотр фонов: тот же рисунок, что на странице
  view.querySelectorAll('[data-bgprev]').forEach(el=>{const probe=document.createElement('div');const r0=document.documentElement,old=r0.getAttribute('data-bg');
    r0.setAttribute('data-bg',el.dataset.bgprev);el.style.background=getComputedStyle(document.body,'::before').background;if(old)r0.setAttribute('data-bg',old);else r0.removeAttribute('data-bg');el.style.backgroundColor='var(--bg)'});
}

/* ---------- нажатия игрового слоя ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-g]');if(!b)return;const g=b.dataset.g;
  if(g==='cont'){contPlan().go();return}
  if(g==='rewards'){go('rewards');return}
  if(g==='look'){rwTab='shop';go('rewards');return}
  if(g==='pskin'){state.pskin=b.dataset.id;state.skin='';applyLook();save();vRewards();return}
  if(g==='home'){go('home');return}
  if(g==='tab'){vRewards(b.dataset.tab);return}
  if(g==='blitz'){go('blitz');return}
  if(g==='wodopen'){openWord(b.dataset.hz);return}
  if(g==='wodadd'){if(bkAdd(b.dataset.hz)){b.outerHTML='<span class="chip">в моих словах</span>';checkAch();save()}return}
  if(g==='fxtry'){fxBurst(b.dataset.id);return}
  if(g==='buy'){const L=b.dataset.kind==='skin'?SKINS:b.dataset.kind==='bg'?BGS:FXS,x=L.find(i=>i.id===b.dataset.id);
    if(!x||state.own.includes(x.id)||state.coins<x.p)return;state.coins-=x.p;state.own.push(x.id);state[b.dataset.kind]=x.id;applyLook();checkAch();save();
    if(b.dataset.kind==='fx')fxBurst(x.id);toast('Куплено: '+x.t);vRewards();return}
  if(g==='use'){const k=b.dataset.kind;if(!state.own.includes(b.dataset.id))return;state[k]=state[k]===b.dataset.id?'':b.dataset.id;applyLook();save();vRewards();return}
  if(g==='goal'){state.goal=+b.dataset.v;save();vSettings();return}
  if(g==='rate'){state.rate=+b.dataset.v;save();vSettings();return}
  if(g==='bighz'){state.bigHz=!state.bigHz;applyLook();save();vSettings();return}
  if(g==='mapmode'){state.listView=!state.listView;save();go('home');return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('mnode')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
