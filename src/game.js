/* ===================== игровой слой =====================
   очки и уровни, дневная цель, заморозка серии, магазин оформлений, достижения,
   карта пути, блиц, слово дня, итоги недели, продолжение урока, варианты порядка слов */

const XPV={mc:2,listen:2,gap:3,pairs:3,odd:3,tone:3,mw:3,fix:3,sent:2,build:4,typed:5,stype:6};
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
  {id:'plum',t:'Цветущая слива',zh:'梅',p:400,sw:['#873787','#f1ddf1','#221622','#dd9be0']},
  {id:'azure',t:'Небесная лазурь',zh:'青',p:350,sw:['#1c6fb8','#dcecfa','#111c28','#7cc0f7']},
  {id:'tea',t:'Чайная церемония',zh:'茶',p:350,sw:['#6b7a1f','#eef0d6','#1b1d10','#c9d66b']},
  {id:'sunset',t:'Закат над рекой',zh:'霞',p:450,sw:['#c2551a','#fde6d3','#24150d','#ff9d5c']}];
const PSKINS=[{id:'',t:'Роза',zh:'粉',sw:['#fdeaf2','#d22d6a','#2a1721','#ff8ab5']},{id:'lavender',t:'Лаванда',zh:'紫',sw:['#e7dcfb','#7a4fd0','#1f172e','#b99bf5']},
  {id:'peach',t:'Персик',zh:'桃',sw:['#ffe1cd','#e0602b','#2a1b13','#ffa477']},{id:'mint',t:'Мята',zh:'绿',sw:['#d2f4ea','#12927a','#132421','#6fe0c4']},{id:'sky',t:'Небо',zh:'天',sw:['#d5ebfb','#2385d6','#13202c','#7cc0f7']}];
const BGS=[
  {id:'waves',t:'Морские волны',zh:'海',p:200},
  {id:'lattice',t:'Оконная решётка',zh:'窗',p:200},
  {id:'clouds',t:'Облака удачи',zh:'云',p:250},
  {id:'bamboo',t:'Бамбуковая роща',zh:'竹',p:300},
  {id:'mountains',t:'Горы в тумане',zh:'山',p:400},
  {id:'lanterns',t:'Праздник фонарей',zh:'灯',p:400},
  {id:'wall',t:'Ночь над Великой стеной',zh:'城',p:600},
  {id:'stars',t:'Звёздное небо',zh:'夜',p:250},
  {id:'coinsbg',t:'Старинные монеты',zh:'币',p:300},
  {id:'fans',t:'Веера',zh:'扇',p:350}];
const FXS=[
  {id:'star',t:'Звёздочки',zh:'星',p:150},
  {id:'petal',t:'Лепестки сливы',zh:'花',p:250},
  {id:'coins',t:'Золотые монеты',zh:'钱',p:300},
  {id:'firework',t:'Фейерверк',zh:'炮',p:450},
  {id:'snow',t:'Снегопад',zh:'雪',p:200},
  {id:'hao',t:'Иероглиф «хорошо»',zh:'好',p:300},
  {id:'lantern',t:'Летящие фонарики',zh:'灯',p:400}];
/* наряды: рисунок вокруг точки (0,0); головной убор садится на макушку, шарф на шею, очки на глаза (d — половина расстояния между глазами) */
const ACC=[
  {id:'plum',slot:'head',t:'Цветок сливы',zh:'梅',p:150,svg:'<g transform="translate(-19 7)">'+[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-4.4" rx="3.2" ry="4.4" fill="#f29ac0" stroke="#d2648f" stroke-width=".6" transform="rotate(${a})"/>`).join('')+'<circle r="2" fill="#f2c94c"/></g>'},
  {id:'douli',slot:'head',t:'Соломенная шляпа',zh:'斗笠',p:200,svg:'<path d="M-31 6Q0-27 31 6Q0 14-31 6Z" fill="#d9b36a" stroke="#9a7430" stroke-width="1.2"/><path d="M-21 2Q0 8 21 2M-11-9Q0-5 11-9M0-17V10M-11-9L-19 8M11-9L19 8" fill="none" stroke="#b08a3e" stroke-width=".9"/>'},
  {id:'cap',slot:'head',t:'Шапка с помпоном',zh:'帽',p:250,svg:'<path d="M-23 7Q-23-16 0-16Q23-16 23 7Z" fill="#3f8ad6"/><path d="M-14-8Q0-14 14-8M-19 0Q0-7 19 0" fill="none" stroke="#2c6cb0" stroke-width="1.4"/><rect x="-25" y="3" width="50" height="7.4" rx="3.7" fill="#f3f0ec" stroke="#cfc8bf" stroke-width=".6"/><circle cx="0" cy="-18.6" r="5.2" fill="#f3f0ec" stroke="#cfc8bf" stroke-width=".6"/>'},
  {id:'phones',slot:'head',t:'Наушники',zh:'耳机',p:300,svg:'<path d="M-33 30Q-37-3 0-4Q37-3 33 30" fill="none" stroke="#2b2f3a" stroke-width="3.4" stroke-linecap="round"/><rect x="-40" y="22" width="10" height="17" rx="4.6" fill="#e4483c" stroke="#a51c1c" stroke-width=".8"/><rect x="30" y="22" width="10" height="17" rx="4.6" fill="#e4483c" stroke="#a51c1c" stroke-width=".8"/>'},
  {id:'crown',slot:'head',t:'Корона',zh:'冠',p:600,svg:'<path d="M-15 4L-18-13L-8-5L0-17L8-5L18-13L15 4Z" fill="#f2c94c" stroke="#a87b12" stroke-width="1.2" stroke-linejoin="round"/><path d="M-14 0H14" stroke="#a87b12" stroke-width=".9"/><circle cx="0" cy="-5" r="2.4" fill="#d6392b"/><circle cx="-9" cy="-3" r="1.6" fill="#3f8ad6"/><circle cx="9" cy="-3" r="1.6" fill="#3f8ad6"/>'},
  {id:'bow',slot:'neck',t:'Галстук-бабочка',zh:'领结',p:150,svg:'<path d="M0 2L-12-5V9ZM0 2L12-5V9Z" fill="#2a5fb0" stroke="#1d4a8e" stroke-width=".8" stroke-linejoin="round"/><circle cx="0" cy="2" r="2.8" fill="#1d4a8e"/>'},
  {id:'scarf',slot:'neck',t:'Красный шарф',zh:'围巾',p:200,svg:'<path d="M-23-4Q0 8 23-4L25 3Q0 16-25 3Z" fill="#d6392b" stroke="#a51c1c" stroke-width=".8"/><path d="M9 7L13 24L21 22L17 6Z" fill="#c22e22" stroke="#a51c1c" stroke-width=".8"/><path d="M13.6 20l6-1.4M-14 3q14 6 28 0" fill="none" stroke="#f08a7c" stroke-width=".9"/>'},
  {id:'bell',slot:'neck',t:'Колокольчик',zh:'铃',p:250,svg:'<path d="M-21-3Q0 9 21-3" fill="none" stroke="#c0392b" stroke-width="2.6" stroke-linecap="round"/><circle cx="0" cy="8" r="5.4" fill="#f2c94c" stroke="#a87b12" stroke-width="1"/><path d="M-3.4 9h6.8M0 9v3.4" stroke="#a87b12" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="-1.6" cy="5.6" rx="1.6" ry=".9" fill="#fff" opacity=".6"/>'},
  {id:'glasses',slot:'face',t:'Круглые очки',zh:'眼镜',p:200,svg:d=>`<circle cx="${-d}" r="6.8" fill="#fff" fill-opacity=".12" stroke="#2b2b2b" stroke-width="1.5"/><circle cx="${d}" r="6.8" fill="#fff" fill-opacity=".12" stroke="#2b2b2b" stroke-width="1.5"/><path d="M${-d+6.8} 0H${d-6.8}M${-d-6.8} -1l-5-2M${d+6.8} -1l5-2" stroke="#2b2b2b" stroke-width="1.5" stroke-linecap="round"/>`},
  {id:'shades',slot:'face',t:'Тёмные очки',zh:'墨镜',p:350,svg:d=>`<rect x="${-d-7.4}" y="-5" width="14.8" height="10.4" rx="4" fill="#17191f"/><rect x="${d-7.4}" y="-5" width="14.8" height="10.4" rx="4" fill="#17191f"/><path d="M${-d+7} -2H${d-7}M${-d-7.4} -2l-5-2M${d+7.4} -2l5-2" stroke="#17191f" stroke-width="1.8" stroke-linecap="round"/><path d="M${-d-4} -2.4l4 5M${d-4} -2.4l4 5" stroke="#fff" stroke-width="1.2" opacity=".35" stroke-linecap="round"/>`}];
/* бустеры: расходуются на ближайшем уроке */
const BOOSTS=[
  {id:'x2',t:'Двойные очки на урок',zh:'倍',p:120,d:'Все очки следующего урока умножаются на два.',has:()=>state.boost,take:()=>{state.boost=1}},
  {id:'life',t:'Запасная жизнь',zh:'命',p:80,d:'Следующий урок начнётся с четырьмя жизнями.',has:()=>state.xlife,take:()=>{state.xlife=1}},
  {id:'box',t:'Сундук',zh:'箱',p:100,d:'Случайная награда: от 15 до 150 монет или бонус.',has:()=>state.chest,take:()=>{state.chest=1}}];
const myChar=()=>CHARS.find(c=>c.id===state.char)||CHARS[0];
// рисунок персонажа с надетыми вещами; wear заменяет надетое (для примерки в магазине)
function charSVG(c,wear){
  c=c||myChar();const a=Object.assign({},state.acc,wear),A=c.a;
  const put=(slot,k)=>{const x=ACC.find(i=>i.id===a[slot]),p=A[k];if(!x||!p)return '';return `<g transform="translate(${p[0]} ${p[1]})${k==='f'?'':` scale(${p[2]})`}">${typeof x.svg==='function'?x.svg(p[2]):x.svg}</g>`};
  return c.svg.replace('<!--H-->',put('face','f')+put('head','h')).replace('<!--N-->',put('neck','n'));
}
const rarity=p=>p>=1000?['leg','легендарный']:p>=500?['epic','эпический']:p>=300?['rare','редкий']:['','']; 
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
  if(kind==='snow')for(let k=0;k<22;k++){const x=R(0,W),dx=R(-40,40);
    put('fx-snow',x,-12,[{transform:'translate(0,0)',opacity:0},{opacity:.95,offset:.1},{transform:`translate(${dx}px,${Hh*.6}px)`,opacity:.9,offset:.65},{transform:`translate(${-dx}px,${Hh+20}px)`,opacity:0}],R(2200,3600))}
  if(kind==='hao')for(let k=0;k<7;k++){
    put('fx-hao',R(20,W-50),R(Hh*.3,Hh*.8),[{transform:'translateY(20px) scale(.4)',opacity:0},{transform:'translateY(0) scale(1.15)',opacity:1,offset:.3},{transform:'translateY(-70px) scale(1)',opacity:0}],R(1100,1700),['好','棒','赞','对'][k%4])}
  if(kind==='lantern')for(let k=0;k<9;k++){const x=R(10,W-30),dx=R(-30,30);
    put('fx-lantern',x,Hh+10,[{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.12},{transform:`translate(${dx}px,${-Hh*.6}px)`,opacity:.95,offset:.7},{transform:`translate(${dx*1.6}px,${-Hh-40}px)`,opacity:0}],R(2600,4000))}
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
  if(r&&r.items&&r.pos<r.items.length)return {k:'lesson',t:'Продолжить урок',s:'задание '+(r.done+1)+' из '+r.total,go:()=>go('lesson',{resume:true})};
  if(r&&!r.items&&r.ws)return {k:'lesson',t:'Продолжить урок',s:'слово '+((r.intro||0)+1)+' из '+r.ws.length,go:()=>go('lesson',{resume:true})};
  const due=dueList(),t=target(),q=queue(),more=q.length>0;
  if(due.length)return {k:'review',t:'Повторить слова',s:Math.min(20,due.length)+' из '+due.length+' на сегодня',go:()=>go('review','srs')};
  if(examDueNow(more))return {k:'exam',t:'Мини-экзамен',s:Math.min(EXAM,examPool().length)+' слов без подсказок',go:()=>go('exam')};
  if(t<=MAXL&&!state.scr[t])return {k:'screen',t:'Проверить, что уже знаю',s:LVNAME[t],go:()=>go('screen',t)};
  if(more)return {k:'lesson',t:'Новый урок',s:q.slice(0,LESSON).map(w=>w.hz).join(' · '),go:()=>go('lesson')};
  const g=GR.find(g=>!state.gr[g.id]);
  if(g)return {t:'Грамматика',s:g.t,go:()=>go('gram',g)};
  return {t:'Блиц на время',s:'60 секунд',go:()=>go('blitz')};
}
function heroHTML(){
  const d=today(),x=dayRow(d),g=state.goal,p=Math.min(1,x[2]/g),C=2*Math.PI*44,lv=lvlOf(state.xp),r=rankOf(lv),b0=lvlBase(lv),b1=lvlBase(lv+1);
  return `<div class="card hero">
    <div class="ring${p>=1?' full':''}" title="Дневная цель"><svg viewBox="0 0 104 104"><circle class="tr" cx="52" cy="52" r="44"/><circle class="pr" cx="52" cy="52" r="44" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-p)).toFixed(1)}"/></svg>
      <div class="rc"><b>${x[2]}</b><span>из ${g} очков</span><span>${p>=1?'цель дня есть':'цель дня'}</span></div></div>
    <div class="hinfo"><div class="rank"><span class="zh">${r[0]}</span><b>Уровень ${lv}</b><span class="muted small">${esc(r[1])} · ${esc(r[2])}</span></div>
      <div class="xpbar"><i style="width:${(100*(state.xp-b0)/(b1-b0)).toFixed(1)}%"></i></div>
      <div class="muted small">${state.xp-b0} из ${b1-b0} очков до уровня ${lv+1}</div></div>
    <div class="hstats"><span><b>${streak()}</b> дн. подряд${streakInfo().frozen?' · пропуск прощён':''}</span><span><b>${x[0]}</b> новых сегодня</span><span><b>${x[1]}</b> повторено</span></div>
    <div class="row"><button class="btn" data-g="rewards">${COIN} ${state.coins} · Магазин и награды</button></div></div>`;
}

/* ---------- слово дня ---------- */
function wodPick(){const L=BK.extra.filter(x=>x[3]<=6&&x[0].length>=2&&x[2].length>3);if(!L.length)return null;return L[(today()*7919)%L.length]}
function wodHTML(){
  const x=wodPick();if(!x)return '';const have=state.custom.some(c=>c.hz===x[0]);
  return `<div class="wodline"><span class="eyebrow">Слово дня</span><button class="wodw" data-g="wodopen" data-hz="${esc(x[0])}"><span class="zh">${esc(x[0])}</span><span class="py">${esc(x[1])}</span><span class="wru">${esc(x[2].split(/[;,]/)[0])}</span></button>${have?'':`<button class="btn sm ghost" data-g="wodadd" data-hz="${esc(x[0])}" aria-label="Добавить в мои слова">+ в мои</button>`}</div>`;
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
// панда-путник сидит над текущей остановкой
const pandaWalker=(x,y)=>`<g class="trav chr"><g transform="translate(${x-27} ${y}) scale(.45)">${charSVG()}</g></g>`;
function mapHTML(T,ths){
  const W=360,dy=104,top=170,n=ths.length,Hh=top+n*dy+190;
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
  // крупные декорации: готовые рисунки, ставятся в нужную точку
  const D=MAPART.D.map(s=>(x,y)=>`<g transform="translate(${x} ${y-2}) scale(.9)">${s}</g>`);
  const wv=(x,y,d)=>`<path class="wave" style="animation-delay:${-(d||0)}s" d="M${x-9} ${y}q4.5-4 9 0q4.5 4 9 0"/>`;
  const cloud=(x,y,s,c)=>`<g class="mcl${c||''}"><g class="mcloud" transform="translate(${x+22*s} ${y+10*s}) scale(${s*.9})">${MAPART.cloud}</g></g>`;
  // небо: солнце с лучами, облака, птицы, дальние горы
  let sky=`<defs><linearGradient id="mapsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--soft)"/><stop offset="1" style="stop-color:var(--soft);stop-opacity:0"/></linearGradient>${MAPART.defs}</defs>
    <rect x="0" y="0" width="${W}" height="${top+60}" fill="url(#mapsky)"/>
    <g class="msun"><circle cx="296" cy="42" r="34" fill="url(#mGlow)"/><g class="mrays"><path d="M296 8v10M296 66v10M262 42h10M320 42h10M272 18l7 7M313 59l7 7M272 66l7-7M313 25l7-7" stroke="#f3b33d" stroke-width="2.4" stroke-linecap="round" opacity=".75"/></g><circle cx="296" cy="42" r="17" fill="url(#mSun)"/></g>
    <g class="mmoon"><circle cx="296" cy="42" r="30" fill="url(#mGlow)" opacity=".5"/><circle cx="296" cy="42" r="16" fill="#f4efd9"/><circle cx="289" cy="38" r="3.4" fill="#d9d2b4" opacity=".7"/><circle cx="300" cy="48" r="2.4" fill="#d9d2b4" opacity=".7"/><circle cx="302" cy="36" r="1.6" fill="#d9d2b4" opacity=".7"/>
      <g fill="#f6e7a8"><circle cx="40" cy="20" r="1.3"/><circle cx="96" cy="44" r="1"/><circle cx="150" cy="16" r="1.4"/><circle cx="208" cy="30" r="1"/><circle cx="248" cy="12" r="1.2"/><circle cx="330" cy="86" r="1"/><circle cx="20" cy="70" r="1.1"/></g></g>
    ${cloud(22,22,1.25)}${cloud(196,54,.9,' b')}${cloud(112,14,.7,' b')}
    <g class="mbird"><path d="M0 70q5-6 10 0q5-6 10 0M26 60q4-5 8 0q4-5 8 0M14 84q4-5 8 0q4-5 8 0"/></g>
    <g opacity=".55"><path d="M0 ${top-34}l34-52 28 30 34-58 46 52 30-34 44 54 34-46 52 46 58-36v60H0z" fill="url(#mMt)"/><path d="M96 ${top-114}l-11 19 7-4 4 7 5-9 6 6zM62 ${top-86}l-8 13 6-3 3 5 4-7 4 4zM216 ${top-88}l-9 15 6-3 4 5 4-7 4 4zM294 ${top-82}l-8 11 6-3 3 4 4-5z" fill="#fff"/></g>
    <path d="M0 ${top-22}l50-34 44 22 56-40 60 36 50-26 100 42v20H0z" fill="url(#mMt)" opacity=".4"/>`;
  // рельеф: холмы, реки с мостами, трава, цветы, камни
  const flower=(x,y,c,s)=>`<g transform="translate(${x} ${y}) scale(${s||1})"><path d="M0 2v6" stroke="#4aa873" stroke-width="1.2" stroke-linecap="round"/><g fill="${c}"><circle cx="0" cy="-2.6" r="1.9"/><circle cx="2.5" cy="-.8" r="1.9"/><circle cx="1.5" cy="2" r="1.9"/><circle cx="-1.5" cy="2" r="1.9"/><circle cx="-2.5" cy="-.8" r="1.9"/></g><circle cx="0" cy="0" r="1.3" fill="#f6d36b"/></g>`;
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
        :kind===3?flower(xx,yy,'#f08fb5')+flower(xx+7,yy+4,'#f6c14a',.8)
        :kind===4?flower(xx,yy,'#8fb4f5')+flower(xx-6,yy+3,'#f6f1e6',.8)
        :`<ellipse cx="${xx}" cy="${yy}" rx="6.5" ry="4" fill="url(#mStone)"/><ellipse cx="${xx-1.5}" cy="${yy-1.2}" rx="2.6" ry="1.2" fill="#fff" opacity=".45"/><ellipse cx="${xx+7}" cy="${yy+2}" rx="4" ry="2.6" fill="url(#mStone)"/>`;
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
  const done=cur>=n,tr=done?pandaWalker(endX+70,endY-10):pandaWalker(X(cur),Y(cur)-80);
  return `<div class="pmap"><svg viewBox="0 0 ${W} ${Hh}" role="group" aria-label="Карта тем">
    <g class="deco">${sky}${land}</g>
    <text class="tzh" x="180" y="${top-112}">路</text><text class="title" x="180" y="${top-92}">Путь по темам ${LVNAME[T]}</text>
    <path class="roadedge" d="${road}"/><path class="road" d="${road}"/>${walked?`<path class="walked" d="${walked}"/>`:''}<path class="dash" d="${road}"/>
    <g class="deco">${over}${deco}</g>
    <g class="deco" transform="translate(${endX} ${endY+34}) scale(.82)">${MAPART.big}</g>
    <text class="title" x="180" y="${endY+92}">${done?'Все темы уровня пройдены':'Финиш: '+LVNAME[T]}</text>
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
let rwTab='shop',shopTab='char';
function vRewards(tab){
  if(tab)rwTab=tab;
  const lv=lvlOf(state.xp),r=rankOf(lv),b0=lvlBase(lv),b1=lvlBase(lv+1),si=streakInfo();
  const tag=x=>{const r=rarity(x.p);return r[0]?`<span class="rar ${r[0]}">${r[1]}</span>`:''};
  const buyBtn=(x,kind)=>state.coins>=x.p?`<button class="btn" data-g="buy" data-kind="${kind}" data-id="${x.id}"><span class="price">${COIN} ${x.p}</span></button>`:`<button class="btn" disabled><span class="price">${COIN} ${x.p}</span></button><span class="lack">не хватает ${x.p-state.coins}</span>`;
  const item=(x,kind)=>{const oid=kind==='acc'?'acc-'+x.id:x.id,own=state.own.includes(oid)||(kind==='char'&&x.p===0),on=kind==='acc'?state.acc[x.slot]===x.id:(state[kind]||'')===x.id,rc=rarity(x.p)[0];
    const prev=kind==='skin'?`<div class="sprev sk"><span style="background:${x.sw[1]}"></span><span style="background:${x.sw[0]}"></span><span style="background:${x.sw[2]}"></span><span style="background:${x.sw[3]}"></span></div>`
      :kind==='bg'?`<div class="sprev" data-bgprev="${x.id}"><span class="zh">${x.zh}</span></div>`
      :kind==='char'?`<div class="sprev ch"><svg viewBox="0 0 120 130">${charSVG(x)}</svg></div>`
      :kind==='acc'?`<div class="sprev ch"><svg viewBox="0 0 120 130">${charSVG(myChar(),{[x.slot]:x.id})}</svg></div>`
      :`<div class="sprev fxp"><span class="zh">${x.zh}</span></div>`;
    const act=kind==='char'?`<button class="btn${on?'':' primary'}" data-g="use" data-kind="char" data-id="${x.id}" ${on?'disabled':''}>${on?'Выбран':'Выбрать'}</button>`
      :`<button class="btn${on?'':' primary'}" data-g="use" data-kind="${kind}" data-id="${x.id}">${on?'Снять':kind==='acc'?'Надеть':'Применить'}</button>`;
    return `<div class="sitem${on?' on':''}${rc?' r-'+rc:''}${own?' own':''}">${on?'<span class="worn">выбрано</span>':''}${prev}<b>${esc(x.t)}${kind==='char'||kind==='acc'?` <span class="muted" style="font-family:var(--font-zh);font-weight:400">${x.zh}</span>`:''}</b>${tag(x)}
      ${own?act:buyBtn(x,kind)}${kind==='fx'?`<button class="btn ghost" data-g="fxtry" data-id="${x.id}">Показать</button>`:''}</div>`};
  const grid=(L,kind)=>`<div class="shopgrid">${L.map(x=>item(x,kind)).join('')}</div>`;
  const slotName={head:'На голову',neck:'На шею',face:'Очки'};
  const cnt=(L,pre)=>L.filter(x=>state.own.includes((pre||'')+x.id)||x.p===0).length+'/'+L.length;
  const tabs=[['char','Персонажи',cnt(CHARS)],['acc','Наряды',cnt(ACC,'acc-')],['skin','Палитры',cnt(SKINS)],['bg','Фоны',cnt(BGS)],['fx','Эффекты',cnt(FXS)],['boost','Бустеры','']];
  const body=shopTab==='char'?`<p class="muted small" style="margin:0">Персонаж идёт по карте тем, сидит рядом на уроках и встречает на экране загрузки. Нажми на него на витрине, он ответит.</p>${grid(CHARS,'char')}`
    :shopTab==='acc'?`<p class="muted small" style="margin:0">Наряды подходят любому персонажу. Можно надеть по одной вещи на голову, на шею и на глаза${myChar().a.f?'':' (журавлю очки не подходят)'}.</p>${['head','neck','face'].map(sl=>`<h3>${slotName[sl]}</h3>${grid(ACC.filter(x=>x.slot===sl),'acc')}`).join('')}`
    :shopTab==='skin'?(UI.pick?`<h3>Палитры пикми режима · бесплатно</h3><div class="shopgrid">${PSKINS.map(x=>{const on=!state.skin&&(state.pskin||'')===x.id;return `<div class="sitem${on?' on':''}"><div class="sprev sk"><span style="background:${x.sw[0]}"></span><span style="background:${x.sw[1]}"></span><span style="background:${x.sw[2]}"></span><span style="background:${x.sw[3]}"></span></div><b>${esc(x.t)}</b><button class="btn${on?'':' primary'}" data-g="pskin" data-id="${x.id}" ${on?'disabled':''}>${on?'Выбрана':'Применить'}</button></div>`}).join('')}</div><h3>Обычные палитры</h3>`:'')+grid(SKINS,'skin')
    :shopTab==='bg'?grid(BGS,'bg')
    :shopTab==='fx'?`${UI.pick?'<p class="muted small" style="margin:0">В пикми режиме сердечки идут по умолчанию. Выбранный эффект заменит их, а дождь из сердечек за серию из 10 верных ответов останется.</p>':''}${grid(FXS,'fx')}`
    :`<p class="muted small" style="margin:0">Бустеры одноразовые и тратятся на ближайшем уроке.</p><div class="shopgrid">${BOOSTS.map(x=>`<div class="sitem${x.has()?' on':''}">${x.has()?'<span class="worn">активен</span>':''}<div class="sprev fxp"><span class="zh">${x.zh}</span></div><b>${esc(x.t)}</b><span class="muted small">${esc(x.d)}</span>${x.has()?'<button class="btn" disabled>Уже куплен</button>':state.coins>=x.p?`<button class="btn" data-g="boost" data-id="${x.id}"><span class="price">${COIN} ${x.p}</span></button>`:`<button class="btn" disabled><span class="price">${COIN} ${x.p}</span></button><span class="lack">не хватает ${x.p-state.coins}</span>`}</div>`).join('')}</div>`;
  const shop=`<div class="showcase" id="showcase"><button class="stage chr big" data-g="poke" aria-label="Твой персонаж"><svg viewBox="0 0 120 130" aria-hidden="true">${charSVG()}</svg></button>
      <div class="sinfo"><div class="eyebrow">Твой персонаж</div><b>${esc(myChar().t)} <span class="muted" style="font-family:var(--font-zh);font-weight:400">${myChar().zh}</span></b>
      <div class="purse">${COIN} <span>${state.coins}</span></div><div class="muted small">Монеты идут вместе с очками. Купленное остаётся навсегда и переносится с прогрессом.</div></div></div>
    <div class="stabs" role="tablist">${tabs.map(t=>`<button data-g="stab" data-tab="${t[0]}" aria-pressed="${shopTab===t[0]}">${t[1]}${t[2]?`<i>${t[2]}</i>`:''}</button>`).join('')}</div>${body}`;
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
  if(g==='pairs'||g==='tones'){go(g);return}
  if(g==='boss'){go('boss',b.dataset.th);return}
  if(g==='hearts'){state.noHearts=!state.noHearts;save();vSettings();return}
  if(g==='chest'){const m=state.chest;if(!m)return;state.chest=0;const r=Math.random();let t;
    if(r<.1){state.boost=1;t='Бонус: двойные очки на весь следующий урок'}
    else{const n=(r<.15?150:r<.4?60+Math.floor(Math.random()*41):15+Math.floor(Math.random()*26))*m;state.coins+=n;t='+'+n+' монет'+(r<.15?' · джекпот':'')}
    save();fxBurst('coins');const c=b.closest('.chestcard');c.classList.add('open');c.querySelector('b').textContent=t;c.querySelector('.muted').textContent='Награда уже на счёте.';b.remove();return}
  if(g==='ap'){go('ap');return}
  if(g==='wodopen'){openWord(b.dataset.hz);return}
  if(g==='wodadd'){if(bkAdd(b.dataset.hz)){b.outerHTML='<span class="chip">в моих словах</span>';checkAch();save()}return}
  if(g==='fxtry'){fxBurst(b.dataset.id);return}
  if(g==='poke'){bsay('poke');buddy('yay');return}
  if(g==='stab'){shopTab=b.dataset.tab;vRewards();return}
  if(g==='boost'){const x=BOOSTS.find(i=>i.id===b.dataset.id);if(!x||x.has()||state.coins<x.p)return;state.coins-=x.p;x.take();save();toast('Куплено: '+x.t);vRewards();bsay('buy','#showcase');return}
  if(g==='buy'){const k=b.dataset.kind,L=k==='skin'?SKINS:k==='bg'?BGS:k==='char'?CHARS:k==='acc'?ACC:FXS,x=L.find(i=>i.id===b.dataset.id),oid=k==='acc'?'acc-'+x.id:x.id;
    if(!x||state.own.includes(oid)||state.coins<x.p)return;state.coins-=x.p;state.own.push(oid);if(k==='acc')state.acc[x.slot]=x.id;else state[k]=x.id;applyLook();checkAch();save();
    if(k==='fx')fxBurst(x.id);toast('Куплено: '+x.t);vRewards();bsay('buy','#showcase');return}
  if(g==='use'&&b.dataset.kind==='acc'){const x=ACC.find(i=>i.id===b.dataset.id);if(!x||!state.own.includes('acc-'+x.id))return;state.acc[x.slot]=state.acc[x.slot]===x.id?'':x.id;save();vRewards();return}
  if(g==='use'){const k=b.dataset.kind;if(k==='char'){if(b.dataset.id&&!state.own.includes(b.dataset.id))return;state.char=b.dataset.id;save();vRewards();return}
    if(!state.own.includes(b.dataset.id))return;state[k]=state[k]===b.dataset.id?'':b.dataset.id;applyLook();save();vRewards();return}
  if(g==='goal'){state.goal=+b.dataset.v;save();vSettings();return}
  if(g==='rate'){state.rate=+b.dataset.v;save();vSettings();return}
  if(g==='bighz'){state.bigHz=!state.bigHz;applyLook();save();vSettings();return}
  if(g==='mapmode'){state.listView=!state.listView;save();go('home');return}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('mnode')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});

/* ---------- личные тренировки по урокам учебника ---------- */
const apTitle=()=>String.fromCharCode(...AP.title.map(c=>c^7));
let apOpen='';
function vAp(){
  const row=l=>{const r=state.ap[l.id]||{},open=apOpen===l.id;
    const list=!open?'':`<div class="dict">${l.w.map(h=>WM.get(h)).filter(Boolean).map(w=>`<div class="drow"><span class="hz">${esc(w.hz)}</span><span class="py">${esc(w.py)}</span><span class="ru">${esc(w.ru)}</span></div>`).join('')}</div>
      ${l.gr.map(g=>`<div class="gnote"><b>${linkHz(g.t)}</b> <span class="muted">${esc(g.m)}</span><div class="small">${linkHz(g.r)}</div></div>`).join('')}`;
    return `<div class="aprow"><div class="apt"><b>Урок ${l.n}${l.t?'. '+esc(l.t):''}</b><span class="muted small">${l.w.length} слов${l.gr.length?' · '+l.gr.length+' структур':''}${r.n?' · пройдено раз: '+r.n+' · лучший результат '+r.best+'%':''}${r.c?' · карточки: '+r.c+' раз':''}</span></div>
      <div class="row"><button class="btn sm" data-act="apcards" data-id="${l.id}">По карточкам</button><button class="btn sm primary" data-act="apgo" data-id="${l.id}" data-mode="all">${l.gr.length?'Всё вместе':'Тренировать'}</button>${l.gr.length?`<button class="btn sm" data-act="apgo" data-id="${l.id}" data-mode="w">Слова</button><button class="btn sm" data-act="apgo" data-id="${l.id}" data-mode="g">Структуры</button>`:''}<button class="btn sm ghost" data-act="aplist" data-id="${l.id}">${open?'Скрыть список':'Список'}</button></div>${list}</div>`};
  view.innerHTML=`<div class="row" style="justify-content:space-between"><h1>${esc(apTitle())}</h1><button class="btn ghost sm" data-act="apback">К тренировкам</button></div>
    <div class="card"><p class="muted" style="margin:0 0 10px">Слова и структуры по урокам учебника. Каждый запуск собирает новый набор заданий: выбор перевода, пары, аудирование, набор с клавиатуры, пропуски и сборка предложений. Слова с ошибками попадаются чаще.</p>
      <div class="row"><button class="btn primary" data-act="apgo" data-id="mix" data-mode="all">Случайная смесь по всем урокам</button></div></div>
    ${['HSK 3','HSK 4'].map(g=>`<div class="card"><h3>${g} · уроки ${g==='HSK 3'?'11–20':'1–10'}</h3>${AP.L.filter(l=>l.g===g).map(row).join('')}</div>`).join('')}`;
  H.apback=()=>go('train');
  H.aplist=b=>{apOpen=apOpen===b.dataset.id?'':b.dataset.id;const y=document.getElementById('main').scrollTop;vAp();document.getElementById('main').scrollTop=y};
  H.apgo=b=>apRun(b.dataset.id,b.dataset.mode);
  H.apcards=b=>apCards(b.dataset.id);
}
function apRun(id,mode){
  const mix=id==='mix',Ls=mix?AP.L:[AP.L.find(l=>l.id===id)];
  const ws=[...new Set(Ls.flatMap(l=>l.w))].map(h=>WM.get(h)).filter(Boolean),grs=Ls.flatMap(l=>l.gr);
  if(!grs.length&&mode==='g')mode='all';
  const items=[];
  if(mode!=='g'){
    // слова: сначала те, где уже были ошибки, остальные случайно
    const pick=shuffle(ws).sort((a,b)=>errs(b)-errs(a)).slice(0,mode==='w'||!grs.length?10:7);
    pick.forEach((w,i)=>{const k=i%4;items.push(k===0?{type:'mc',dir:'zr',w}:k===1?{type:'mc',dir:'rz',w}:k===2&&canListen()?{type:'listen',w}:k===3&&state.typed?{type:'typed',w}:{type:'mc',dir:i%2?'rz':'zr',w})});
    const pw=shuffle(ws).slice(0,5);if(pw.length>=3)items.push({type:'pairs',ws:pw,tries:2});
    pickSents(pick,new Set(pick.map(w=>w.hz)),mode==='w'||!grs.length?4:2).forEach((s,k)=>{const w=pick.find(x=>s.zh.includes(x.hz));
      items.push(k%3===0&&w?{type:'gap',w,s,opts:[w.hz].concat(distract(w,3).map(x=>x.hz).filter(h=>!s.zh.includes(h))).slice(0,4)}:{type:'build',dir:k%2?'rz':'zr',s})});
  }
  const gs=mode==='w'?[]:mix?shuffle(grs).slice(0,3):grs;
  if(gs.length){
    const keys=[...new Set(AP.L.flatMap(l=>l.gr).flatMap(g=>g.k))].filter(q=>WM.get(q));
    gs.forEach((g,gi)=>{shuffle(g.x.map(x=>({zh:x[0],ru:x[1],lv:4}))).slice(0,mode==='g'?2:1).forEach((s,k)=>{
      const key=g.k.find(q=>s.zh.includes(q)&&WM.get(q)),t=(gi+k)%3;
      if(t===0&&key)items.push({type:'gap',gram:true,w:WM.get(key),s,opts:[key].concat(shuffle(keys.filter(q=>q!==key&&!s.zh.includes(q)&&!g.k.includes(q))).slice(0,3))});
      else if(t===1&&state.typed&&s.zh.length<=6)items.push({type:'stype',s});
      else items.push({type:'build',dir:(gi+k)%2?'zr':'rz',s})})});
  }
  const L=Ls[0],name=mix?'смесь':'урок '+L.n,start=()=>runTasks({title:apTitle()+' · '+name,items:mixTypes(items),retry:true,exam:false,
    onAnswer:(w,ok)=>mark(w,ok,true),onQuit:()=>{save();go('ap')},
    onDone:(res,sres,log)=>{const ok=log.filter(x=>x.ok).length,pct=log.length?Math.round(100*ok/log.length):0,r=state.ap[id]||{n:0,best:0};
      state.ap[id]={n:r.n+1,best:Math.max(r.best,pct)};addXP(10);save();
      view.innerHTML=`<div class="card next"><div class="eyebrow">${esc(apTitle())} · ${name}</div><div class="score">${pct}%</div><p class="muted">Верных ответов: ${ok} из ${log.length}. Лучший результат: ${state.ap[id].best}%.</p>
        <div class="row"><button class="btn primary big" data-act="apagain">Ещё раз, с новым набором</button><button class="btn ghost" data-act="apback">К урокам</button></div></div>`;
      H={apagain:()=>apRun(id,mode),apback:()=>go('ap')};if(pct>=90)fxBurst(state.fx||'star')}});
  if(!gs.length||mix){start();return}
  // перед заданиями на структуры короткая памятка
  taskOn=false;
  view.innerHTML=`<div class="row" style="justify-content:space-between"><div class="eyebrow">${esc(apTitle())} · ${name} · структуры</div><button class="btn ghost sm" data-act="apback">Выйти</button></div>
    ${gs.map(g=>`<div class="card"><h3 style="margin:0 0 4px">${linkHz(g.t)}</h3><div class="muted">${esc(g.m)}</div><p style="margin:8px 0">${linkHz(g.r)}</p>${g.x.map(exHTML).join('')}</div>`).join('')}
    <div class="row"><button class="btn primary big" data-act="apstart">К заданиям</button></div>`;
  document.getElementById('main').scrollTop=0;
  H={apstart:start,apback:()=>go('ap')};
}

/* ---------- спутник: выбранный персонаж сидит в углу занятия и реагирует на ответы ---------- */
const buddyHTML=()=>`<button class="buddy chr" id="buddy" data-g="poke" aria-label="Персонаж"><svg viewBox="0 0 120 130" aria-hidden="true">${charSVG()}</svg></button>`;
function buddy(m){const b=document.getElementById('buddy');if(!b)return;b.classList.remove('yay','sad','combo');void b.offsetWidth;b.classList.add(m)}

/* ---------- сундук за урок ---------- */
const CHEST='<svg class="chest" viewBox="0 0 64 56" aria-hidden="true"><path class="lid" d="M6 24q0-18 26-18t26 18z" fill="#b5722b" stroke="#6b3d12" stroke-width="2"/><rect x="6" y="24" width="52" height="26" rx="3" fill="#9a5d20" stroke="#6b3d12" stroke-width="2"/><path d="M6 32h52" stroke="#e2b13c" stroke-width="3"/><rect x="27" y="26" width="10" height="12" rx="2" fill="#f2c94c" stroke="#8a6a12" stroke-width="1.5"/></svg>';
const chestHTML=()=>state.chest?`<div class="card chestcard">${CHEST}<div><b>${state.chest>1?'Золотой сундук':'Сундук за урок'}</b><div class="muted small">${state.chest>1?'Награда удвоена.':'Монеты или бонус.'}</div></div><button class="btn primary" data-g="chest">Открыть</button></div>`:'';

/* ---------- новые задания: тоны и лишнее слово ---------- */
const TONES=['āáǎà','ēéěè','īíǐì','ōóǒò','ūúǔù','ǖǘǚǜ'];
// три неверных варианта пиньиня: те же слоги, но у одного или двух другой тон
function toneVars(py){
  const pos=[];[...py].forEach((c,i)=>{const g=TONES.find(t=>t.includes(c));if(g)pos.push([i,g])});
  const out=new Set();
  for(let k=0;k<60&&pos.length&&out.size<3;k++){const a=[...py];shuffle(pos).slice(0,pos.length>1&&Math.random()<.4?2:1).forEach(([i,g])=>{a[i]=g[Math.floor(Math.random()*4)]});if(a.join('')!==py)out.add(a.join(''))}
  return out.size===3?[...out]:null;
}
const toneItem=w=>{const v=toneVars(w.py);return v?{type:'tone',w,vars:v,key:w.py}:null};
// три слова одной темы (хотя бы одно из ws) и одно знакомое слово из другой; служебные и свои слова тему не задают
function oddItem(ws){
  const okT=w=>!'BM'.includes(w.th)&&!w.custom,pool=ALL.filter(w=>okT(w)&&(isKnown(w)||ws.includes(w)));
  for(const b of shuffle(ws.filter(okT))){
    const g=[b].concat(shuffle(pool.filter(w=>w.th===b.th&&w!==b)).slice(0,2));if(g.length<3)continue;
    const o=shuffle(pool.filter(w=>w.th!==b.th&&isKnown(w)&&Math.abs(w.lv-b.lv)<=1))[0];if(!o)continue;
    return {type:'odd',ws:g.concat([o]),o,th:b.th,key:o.hz};
  }
  return null;
}

/* ---------- босс темы: все слова темы изучены, остаётся победить стража ---------- */
function bossReady(){
  const T=Math.min(target(),MAXL);
  return [...THO].filter(th=>th!=='B'&&!state.boss[T+th]&&(ws=>ws.length>=6&&ws.every(isKnown)&&ws.some(w=>st(w)!=='k'))(ALL.filter(w=>w.lv===T&&w.th===th&&!w.custom)));
}
function bossCard(){
  const b=bossReady();if(!b.length)return '';
  return `<div class="card side"><div class="eyebrow">Босс темы${b.length>1?' · ждут боя: '+b.length:''}</div><h3>Страж темы «${esc(TH[b[0]])}»</h3><p class="muted">Все слова темы изучены. Десять заданий без подсказок и три жизни. За победу золотой сундук.</p><div class="row"><button class="btn primary" data-g="boss" data-th="${b[0]}">В бой</button></div></div>`;
}
function vBoss(th){
  const T=Math.min(target(),MAXL),pick=shuffle(ALL.filter(w=>w.lv===T&&w.th===th&&!w.custom)).slice(0,10);if(pick.length<6){go('home');return}
  const set=new Set(pick.map(w=>w.hz)),foe=CHARS.find(c=>c.id===(state.char==='dragon-black'?'dragon-red':'dragon-black'));
  const items=pick.map((w,k)=>{const m=k%5,s=m===3&&easiest(SENT.filter(s=>s.lv<=T&&s.zh.includes(w.hz)),set)[0];
    return s?{type:'gap',w,s}:m===1?{type:'mc',dir:'rz',w}:m===2&&toneItem(w)||(m===4&&canListen()?{type:'listen',w}:{type:'mc',dir:'zr',w})});
  const od=oddItem(pick);if(od)items.push(od);
  runTasks({title:'Босс темы',boss:{name:'Страж темы «'+TH[th]+'»',svg:foe.svg},hearts:true,items:mixTypes(items),retry:false,newSet:new Set(),exam:true,onAnswer:(w,ok)=>mark(w,ok,true),onQuit:()=>go('home'),onFail:()=>go('boss',th),onDone:()=>{
    state.boss[T+th]=1;state.chest=2;addXP(20);save();fxBurst(state.fx||'star');
    view.innerHTML=`<div class="card next">${DONE}<div class="eyebrow">Победа</div><h2>Страж темы «${esc(TH[th])}» повержен</h2>${cheerHTML('done')}${chestHTML()}<div class="row"><button class="btn primary big" data-act="home2">На главную</button></div></div>`;
    H={home2:()=>go('home')};
  }});
}

/* ---------- пары на время ---------- */
let pairsT=0;
function vPairs(){
  clearInterval(pairsT);
  let pool=ALL.filter(w=>isKnown(w)&&!w.custom);if(pool.length<36)pool=ALL.filter(w=>w.lv<=Math.max(1,Math.min(target(),MAXL)));
  const start=()=>{
    const ws=shuffle(pool).filter((w,i,a)=>a.findIndex(x=>gloss(x)===gloss(w)||x.ru===w.ru)===i).slice(0,18);
    let round=0,pen=0,sel=null,left=0,miss=0;const t0=Date.now(),sec=()=>(Date.now()-t0)/1000+pen;
    const draw=()=>{const g=ws.slice(round*6,round*6+6),L=shuffle(g),R=shuffle(g);left=g.length;sel=null;
      view.innerHTML=`<div class="row" style="justify-content:space-between"><div class="eyebrow">Пары на время · раунд ${round+1} из 3</div><div class="row"><span class="bscore" id="pt">${sec().toFixed(1)}</span><button class="btn ghost" data-act="pquit" style="min-height:40px;padding:8px 14px">Выйти</button></div></div>
        <div class="card task"><div class="pairs"><div class="col">${L.map(w=>`<button class="pair zh" data-act="ppl" data-hz="${esc(w.hz)}">${esc(w.hz)}</button>`).join('')}</div>
        <div class="col">${R.map(w=>`<button class="pair" data-act="ppr" data-hz="${esc(w.hz)}">${esc(w.ru.length>34?gloss(w):w.ru)}</button>`).join('')}</div></div></div>`};
    const end=()=>{clearInterval(pairsT);const t=+sec().toFixed(1),rec=!state.pbest||t<state.pbest;if(rec)state.pbest=t;addXP(rec?20:10);save();
      view.innerHTML=`<div class="card next"><div class="eyebrow">Пары собраны</div><div class="score">${t} с</div><p class="muted">${rec?'Новый рекорд. ':'Рекорд: '+state.pbest+' с. '}Ошибок: ${miss}${miss?' (по 3 секунды штрафа)':''}.</p>
        <div class="row"><button class="btn primary big" data-act="pagain">Ещё раз</button><button class="btn ghost" data-act="pquit">К тренировкам</button></div></div>`;
      if(rec)fxBurst(state.fx||'star')};
    pairsT=setInterval(()=>{if(current!=='pairs'){clearInterval(pairsT);return}const e=document.getElementById('pt');if(e)e.textContent=sec().toFixed(1)},100);
    H.ppl=b=>{view.querySelectorAll('.pair.sel').forEach(x=>x.classList.remove('sel'));sel=b;b.classList.add('sel')};
    H.ppr=b=>{if(!sel)return;
      if(sel.dataset.hz===b.dataset.hz){[sel,b].forEach(x=>{x.classList.remove('sel','no');x.classList.add('ok');x.disabled=true});sel=null;left--;
        if(!left){round++;if(round<3)draw();else end()}}
      else{miss++;pen+=3;const a=sel;[a,b].forEach(x=>{x.classList.remove('no');void x.offsetWidth;x.classList.add('no')});a.classList.remove('sel');sel=null}};
    H.pagain=()=>vPairs();
    draw();
  };
  view.innerHTML=`<div class="card next"><div class="eyebrow">Пары на время</div><h2>18 пар в три раунда</h2><p class="muted">Сначала нажми иероглиф, потом его перевод. Время идёт без остановки, ошибка добавляет 3 секунды. ${state.pbest?'Лучшее время: '+state.pbest+' с.':''}</p>
    <div class="row"><button class="btn primary big" data-act="pstart">Старт</button><button class="btn ghost" data-act="pquit">Назад</button></div></div>`;
  H.pstart=start;H.pquit=()=>{clearInterval(pairsT);go('train')};
}

/* ---------- тренировка тонов ---------- */
function vTones(ws){
  let pool=ws&&ws.length?ws:ALL.filter(isKnown);if(pool.length<10&&!(ws&&ws.length))pool=ALL.filter(w=>w.lv<=Math.max(1,Math.min(target(),MAXL)));
  const items=shuffle(pool).map(toneItem).filter(Boolean).slice(0,10);if(!items.length){go('train');return}
  runTasks({title:'Тоны',items,retry:false,newSet:new Set(),exam:true,onAnswer:(w,ok)=>mark(w,ok,true),onQuit:()=>{save();go('train')},onDone:res=>{
    save();const all=[...res.values()],pass=all.filter(Boolean).length;
    view.innerHTML=`<div class="card next"><div class="eyebrow">Тоны</div><div class="score">${pass} / ${all.length}</div><div class="row"><button class="btn primary big" data-act="again">Ещё 10 слов</button><button class="btn ghost" data-act="back">К тренировкам</button></div></div>`;
    H={again:()=>go('tones',ws),back:()=>go('train')};
  }});
}

/* ---------- сценка: диалог по ролям, свои реплики выбираешь сам ---------- */
function playScene(d,onDone){
  if(!state.dlg[d.id]){state.dlg[d.id]=1;addXP(5)}save();H={};taskOn=true;
  const txt=l=>l[1].join(''),alt=shuffle(DLG.filter(x=>x!==d&&x.lv<=d.lv).flatMap(x=>x.l));
  const av=`<svg viewBox="0 0 120 130" aria-hidden="true">${charSVG()}</svg>`;
  let k=0,good=0,asked=0;
  const line=(x,i)=>`<div class="dl ${x[0]==='B'?'b':''}"><span class="sp${x[0]==='A'?' av':''}">${x[0]==='A'?av:'Ты'}</span><div class="dbody">
    <div class="zhline left">${x[1].map(t=>tokHTML(t,null,true)).join('')}</div><div class="dru" hidden>${esc(x[2])}</div>
    <div class="row"><button class="say" data-act="dsay" data-k="${i}">Слушать</button><button class="say" data-act="dru">Перевод</button><button class="say" data-flag="${esc(txt(x)+' | '+x[2])}">Отметить ошибку</button></div></div></div>`;
  function draw(){
    while(k<d.l.length&&d.l[k][0]==='A')k++; // реплики собеседника появляются сами
    const x=d.l[k],end=k>=d.l.length;let ask='';
    if(!end){const opts=shuffle([x].concat(alt.filter((y,i,a)=>txt(y)!==txt(x)&&a.findIndex(z=>txt(z)===txt(y))===i).slice(0,2)));asked++;
      window.__it={type:'scene',key:txt(x)};
      ask=`<div class="card task"><div class="muted small" style="text-align:center">Твоя реплика. Выбери ту, что подходит по смыслу</div><div class="opts one">${opts.map(y=>`<button class="opt" data-act="spick" data-k="${esc(txt(y))}"><span class="zh" style="font-family:var(--font-zh);font-size:20px">${esc(txt(y))}</span></button>`).join('')}</div></div>`}
    view.innerHTML=`<div><div class="eyebrow">Сценка · ${esc(TH[d.th])} · ${LVNAME[d.lv]}</div><h2>${esc(d.t)}</h2></div>
      <div class="card dlg">${d.l.slice(0,k).map(line).join('')}</div>${ask}
      ${end?`<div class="card next"><div class="eyebrow">Сценка сыграна</div><p class="muted">Верных реплик с первого раза: ${good} из ${asked}. Нажми на слово в диалоге, чтобы увидеть пиньинь и перевод.</p><div class="row"><button class="btn primary big" data-act="ddone">Дальше</button></div></div>`:''}`;
    const m=document.getElementById('main');m.scrollTop=m.scrollHeight;
    if(k&&d.l[k-1][0]==='A')auto(txt(d.l[k-1]));
  }
  let busy=false,slip=-1;
  H.spick=b=>{if(busy)return;const x=d.l[k],ok=b.dataset.k===txt(x);
    if(!ok){b.classList.add('no');b.disabled=true;slip=k;return} // можно выбирать, пока не найдёшь верную
    busy=true;b.classList.add('ok');if(slip!==k){good++;addXP(2)}setTimeout(()=>{busy=false;k++;draw()},450)};
  H.dsay=b=>speak(txt(d.l[+b.dataset.k]));
  H.dru=b=>{const el=b.closest('.dbody').querySelector('.dru');el.hidden=!el.hidden};
  H.ddone=()=>{try{speechSynthesis.cancel()}catch(e){};taskOn=false;onDone()};
  draw();
}

/* ---------- реплики персонажа: короткая фраза по-китайски с пиньинем и переводом ---------- */
const SAY={
  start:[['开始吧','kāishǐ ba','начнём'],['一起学吧','yìqǐ xué ba','давай учиться вместе'],['准备好了吗','zhǔnbèi hǎo le ma','готов?']],
  ok:[['对了','duì le','верно'],['很好','hěn hǎo','очень хорошо'],['真棒','zhēn bàng','здорово'],['不错','búcuò','неплохо'],['没错','méi cuò','точно']],
  combo:[['太棒了','tài bàng le','великолепно'],['厉害','lìhai','круто'],['你真聪明','nǐ zhēn cōngming','ты такой умный'],['继续','jìxù','так держать']],
  no:[['没关系','méi guānxi','ничего страшного'],['再想想','zài xiǎngxiang','подумай ещё'],['慢慢来','mànmàn lái','не торопись'],['加油','jiāyóu','давай, ты сможешь']],
  last:[['小心','xiǎoxīn','осторожно'],['别着急','bié zháojí','не спеши']],
  boss:[['我们一起打','wǒmen yìqǐ dǎ','бьёмся вместе'],['别怕','bié pà','не бойся']],
  done:[['辛苦了','xīnkǔ le','ты хорошо потрудился'],['太好了','tài hǎo le','отлично'],['明天见','míngtiān jiàn','до завтра']],
  fail:[['再来一次','zài lái yí cì','ещё разок'],['别放弃','bié fàngqì','не сдавайся']],
  buy:[['谢谢','xièxie','спасибо'],['我很喜欢','wǒ hěn xǐhuan','мне очень нравится'],['好看吗','hǎokàn ma','красиво?']],
  poke:[['你好','nǐ hǎo','привет'],['今天学什么','jīntiān xué shénme','что учим сегодня?'],['我饿了','wǒ è le','я проголодался'],['哈哈','hāhā','ха-ха']]};
// у каждого вида своя фраза на нажатие
const SAYK={panda:['我想吃竹子','wǒ xiǎng chī zhúzi','хочу бамбука'],redpanda:['我想睡觉','wǒ xiǎng shuìjiào','хочу спать'],tiger:['我是小老虎','wǒ shì xiǎo lǎohǔ','я тигрёнок'],rabbit:['我跑得很快','wǒ pǎo de hěn kuài','я быстро бегаю'],crane:['我会飞','wǒ huì fēi','я умею летать'],dragon:['我是龙','wǒ shì lóng','я дракон']};
const pickSay=k=>{const L=k==='poke'&&Math.random()<.4?[SAYK[myChar().k]]:SAY[k];return L[Math.floor(Math.random()*L.length)]};
const sayHTML=x=>`<b class="zh">${x[0]}</b><i>${x[1]} · ${x[2]}</i>`;
let sayT=0;
function bsay(k,sel){
  const host=document.querySelector(sel||'#buddy')||document.querySelector('#showcase');if(!host)return;
  document.querySelectorAll('.bubble.live').forEach(e=>e.remove());
  const e=document.createElement('span');e.className='bubble live';e.setAttribute('role','status');e.innerHTML=sayHTML(pickSay(k));
  const box=host.id==='buddy'?host.parentNode:host;box.style.position='relative';box.appendChild(e);clearTimeout(sayT);sayT=setTimeout(()=>e.remove(),2600);
}
// персонаж с репликой на итоговых экранах
const cheerHTML=k=>`<div class="cheer"><span class="chr big ${k==='fail'?'':'happy'}"><svg viewBox="0 0 120 130" aria-hidden="true">${charSVG()}</svg></span><span class="bubble">${sayHTML(pickSay(k))}</span></div>`;

/* ---------- упрощённый режим «По карточкам»: все слова урока, вправо — запомнил, влево — карточка вернётся в конец ---------- */
function apCards(id){
  const L=AP.L.find(l=>l.id===id);if(!L){go('ap');return}
  const all=L.w.map(h=>WM.get(h)).filter(Boolean),deck=shuffle(all);let done=0,busy=false;const again=new Set();
  taskOn=true;
  const finish=()=>{
    taskOn=false;const r=state.ap[id]||{n:0,best:0};state.ap[id]=Object.assign(r,{c:(r.c||0)+1});addXP(Math.min(20,all.length));save();
    const nx=AP.L[AP.L.indexOf(L)+1];
    view.innerHTML=`<div class="card next">${DONE}<div class="eyebrow">Урок ${L.n} · по карточкам</div><h2>Все ${all.length} слов пройдены</h2>${cheerHTML('done')}
      <p class="muted">С первого раза: ${all.length-again.size}. Возвращались ещё раз: ${again.size}.</p>
      <div class="row">${nx?`<button class="btn primary big" data-act="apnext">Следующий урок: ${nx.g}, урок ${nx.n}</button>`:''}<button class="btn" data-act="aprepeat">Ещё раз этот урок</button><button class="btn ghost" data-act="apback">К урокам</button></div></div>`;
    H={apnext:()=>apCards(nx.id),aprepeat:()=>apCards(id),apback:()=>go('ap')};
  };
  function draw(){
    if(!deck.length){finish();return}
    const w=deck[0];
    view.innerHTML=`<div class="row" style="justify-content:space-between"><div><div class="eyebrow">${L.g} · урок ${L.n} · по карточкам</div><h2>Запомнил слово?</h2></div><button class="btn ghost sm" data-act="apquit">Выйти</button></div>
    <div class="row" style="justify-content:space-between"><span class="muted small">Запомнено ${done} из ${all.length}${deck.length>all.length-done?'':''}</span><span class="muted small">осталось карточек: ${deck.length}</span></div>
    <div class="prog"><i style="width:${100*done/all.length}%"></i></div>
    <div class="deck"><div class="swipe flipc" id="sw" tabindex="0" role="button" aria-label="Перевернуть карточку">
      <span class="tag no">ЕЩЁ РАЗ</span><span class="tag yes">ЗАПОМНИЛ</span>
      <div class="fc-in">
        <div class="face front"><div class="hz${long(w.hz)}">${esc(w.hz)}</div><span class="hint">Нажми, чтобы перевернуть</span></div>
        <div class="face back"><div class="hzs">${esc(w.hz)}</div><div class="py">${esc(w.py)}</div><div class="ru${w.ru.length>45?' long':''}">${esc(w.ru)}</div><button class="say" data-act="apsay">Произнести</button><span class="hint">Вправо: запомнил. Влево: покажу ещё раз</span></div>
      </div></div></div>
    <div class="swipebtns two"><button class="btn bad" data-act="apno">← Ещё раз</button><button class="btn good" data-act="apyes">Запомнил →</button></div>`;
    const el=document.getElementById('sw'),yesT=el.querySelector('.yes'),noT=el.querySelector('.no');let x0=null,dx=0,moved=false;
    el.addEventListener('pointerdown',e=>{if(e.target.closest('[data-act]'))return;x0=e.clientX;dx=0;moved=false;el.setPointerCapture(e.pointerId);el.style.transition='none'});
    el.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;if(Math.abs(dx)>8)moved=true;el.style.transform=`translateX(${dx}px) rotate(${dx/22}deg)`;yesT.style.opacity=Math.max(0,Math.min(1,dx/90));noT.style.opacity=Math.max(0,Math.min(1,-dx/90))});
    const up=()=>{if(x0===null)return;x0=null;if(Math.abs(dx)>90){decide(dx>0);return}
      el.style.transition='transform .2s';el.style.transform='';yesT.style.opacity=0;noT.style.opacity=0;
      if(!moved){el.classList.toggle('flip');if(el.classList.contains('flip'))auto(w.hz)}};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    el.addEventListener('keydown',e=>{if(e.key==='ArrowRight')decide(true);if(e.key==='ArrowLeft')decide(false);if(e.key===' '||e.key==='Enter'){e.preventDefault();el.classList.toggle('flip')}});
    el.focus({preventScroll:true});
  }
  function decide(k){
    if(busy||!deck.length)return;busy=true;const el=document.getElementById('sw');
    if(el){el.style.transition='transform .22s ease-in,opacity .22s';el.style.transform=`translateX(${k?560:-560}px) rotate(${k?20:-20}deg)`;el.style.opacity=0;const tg=el.querySelector(k?'.yes':'.no');if(tg)tg.style.opacity=1}
    setTimeout(()=>{busy=false;const w=deck.shift();if(k){done++;buddy('yay')}else{again.add(w.hz);deck.push(w)}draw()},200);
  }
  H={apyes:()=>decide(true),apno:()=>decide(false),apsay:()=>speak(deck[0].hz),apquit:()=>{taskOn=false;go('ap')}};
  draw();
}

/* ---------- счётные слова 量词 ---------- */
const MWALL=[...new Set(Object.values(MW).flat())];
// задание: число или 这/那 + ? + существительное; неверные варианты не подходят к этому слову
function mwItem(w){
  const ok=MW[w.hz];if(!ok)return null;
  const bad=shuffle(MWALL.filter(m=>!ok.includes(m))).slice(0,3);
  const n=['一','两','三','这','那','几'][Math.floor(Math.random()*6)];
  return {type:'mw',w,n,opts:[ok[0]].concat(bad),key:ok[0]};
}
function vMw(ws){
  let pool=(ws&&ws.length?ws:ALL).filter(w=>MW[w.hz]);if(pool.length<10)pool=ALL.filter(w=>MW[w.hz]&&w.lv<=Math.max(2,Math.min(target(),MAXL)));
  const items=shuffle(pool).slice(0,10).map(mwItem).filter(Boolean);
  runTasks({title:'Счётные слова',items,retry:true,newSet:new Set(),exam:false,onAnswer:(w,ok)=>mark(w,ok,true),onQuit:()=>{save();go('train')},onDone:res=>{
    save();const all=[...res.values()],pass=all.filter(Boolean).length;
    view.innerHTML=`<div class="card next">${DONE}<div class="eyebrow">Счётные слова</div><div class="score">${pass} / ${all.length}</div>
      <p class="muted">Главное: 个 — универсальное, 本 — книги, 张 — плоское, 条 — длинное и гибкое, 件 — одежда и дела, 只 — животные, 辆 — машины, 家 — заведения, 位 — вежливо о людях.</p>
      <div class="row"><button class="btn primary big" data-act="again">Ещё 10</button><button class="btn ghost" data-act="back">К тренировкам</button></div></div>`;
    H={again:()=>go('mwq',ws),back:()=>go('train')};
  }});
}

/* ---------- цепочка дракона 词语接龙: следующее слово начинается с последнего иероглифа ---------- */
let chainT=0;
function vChain(){
  clearInterval(chainT);
  const T=Math.max(2,Math.min(target(),MAXL)),mine=ALL.filter(w=>!w.custom&&w.lv<=T);
  const bot=ALL.filter(w=>!w.custom).concat(BK.extra.filter(x=>x[3]<=6&&!WM.get(x[0])).map(x=>({hz:x[0],py:x[1],ru:bkShort(x[2]),lv:x[3]})));
  const starts=c=>w=>w.hz[0]===c;
  const view0=()=>{view.innerHTML=`<div class="card next"><div class="eyebrow">Цепочка дракона · 词语接龙</div><h2>Продолжи цепочку слов</h2>
    <p class="muted">Каждое следующее слово начинается с последнего иероглифа предыдущего: 学生 → 生日 → 日本. Ходишь ты и дракон по очереди. На ход 15 секунд. Если дракону нечем ответить, ты получаешь бонус и новое слово.</p>
    <p class="muted">Рекорд: ${state.chainBest||0} слов.</p><div class="row"><button class="btn primary big" data-act="cstart">Начать</button><button class="btn ghost" data-act="cback">Назад</button></div></div>`;
    H={cstart:start,cback:()=>go('train')}};
  function start(){
    const used=new Set(),chain=[];let score=0,left=15,last=null,busy=false;
    const first=shuffle(mine.filter(w=>w.hz.length===2&&mine.some(starts(w.hz[1]))))[0];push(first,'bot');
    function push(w,who){used.add(w.hz);chain.push({w,who});last=w}
    const fresh2=()=>shuffle(mine.filter(x=>!used.has(x.hz)&&x.hz.length===2&&mine.some(w=>starts(x.hz[1])(w)&&!used.has(w.hz))))[0];
    function opts(){
      const c=last.hz[last.hz.length-1],good=shuffle(mine.filter(w=>starts(c)(w)&&!used.has(w.hz)));
      if(!good.length)return null;
      // ловушки: слова, где этот иероглиф стоит не первым
      const trap=shuffle(mine.filter(w=>w.hz.includes(c)&&w.hz[0]!==c&&!used.has(w.hz))).slice(0,2);
      const other=shuffle(mine.filter(w=>w.hz[0]!==c&&!used.has(w.hz)&&w.hz.length===2)).slice(0,3-trap.length);
      return shuffle([good[0]].concat(trap,other));
    }
    function draw(){
      const o=opts();
      if(!o){const nw=fresh2();if(!nw){end('Слова закончились!');return}toast('На «'+last.hz.slice(-1)+'» знакомых слов нет, дракон начинает заново');push(nw,'bot');draw();return}
      const c=last.hz.slice(-1);
      view.innerHTML=`<div class="row" style="justify-content:space-between"><div class="row" style="gap:8px">${buddyHTML()}<div class="eyebrow">Цепочка · ${score} слов</div></div><div class="row"><span class="bscore" id="ct">${left}</span><button class="btn ghost" data-act="cquit" style="min-height:40px;padding:8px 14px">Выйти</button></div></div>
        <div class="card chain">${chain.slice(-6).map(x=>`<div class="clink ${x.who}"><span class="zh">${esc(x.w.hz.slice(0,-1))}<b>${esc(x.w.hz.slice(-1))}</b></span><span class="py">${esc(x.w.py)}</span><span class="small">${esc(gloss(x.w))}</span></div>`).join('<span class="carrow" aria-hidden="true">↓</span>')}</div>
        <div class="card task"><div class="muted small" style="text-align:center">Слово на <b class="zh">${esc(c)}</b> (${esc(CH[c]?CH[c][0]:HZI[c]?HZI[c][4]:'')})</div>
        <div class="opts">${o.map(w=>`<button class="opt" data-act="cpick" data-k="${esc(w.hz)}"><span class="hz">${esc(w.hz)}</span><span class="py">${esc(w.py)}</span></button>`).join('')}</div></div>`;
      window.__it={type:'chain',key:o.find(w=>w.hz[0]===c).hz};
    }
    function tick(){left--;const e=document.getElementById('ct');if(e)e.textContent=left;if(current!=='chain'){clearInterval(chainT);return}if(left<=0)end('Время вышло.')}
    function end(why){
      clearInterval(chainT);taskOn=false;window.__it=null;const rec=score>(state.chainBest||0);if(rec)state.chainBest=score;addXP(Math.min(30,score*2));save();
      view.innerHTML=`<div class="card next"><div class="eyebrow">Цепочка дракона</div><div class="score">${score} слов</div><p class="muted">${esc(why)} ${rec?'Новый рекорд!':'Рекорд: '+state.chainBest+'.'}</p>${cheerHTML(score>=5?'done':'fail')}
        <div class="card dict" style="margin:0">${chain.map(x=>`<div class="drow" data-w="${esc(x.w.hz)}" role="button" tabindex="0"><span class="hz">${esc(x.w.hz)}</span><span class="py">${esc(x.w.py)}</span><span class="ru">${esc(x.w.ru)}</span></div>`).join('')}</div>
        <div class="row"><button class="btn primary big" data-act="cagain">Ещё раз</button><button class="btn ghost" data-act="cback">К тренировкам</button></div></div>`;
      H={cagain:start,cback:()=>go('train')};
    }
    H={cquit:()=>{clearInterval(chainT);taskOn=false;go('train')},cpick:b=>{
      if(busy)return;const w=WM.get(b.dataset.k),c=last.hz.slice(-1);
      if(w.hz[0]!==c){b.classList.add('no');buddy('sad');bsay('no');setTimeout(()=>end('Слово '+w.hz+' не начинается с '+c+'.'),700);busy=true;return}
      busy=true;b.classList.add('ok');push(w,'me');score++;buddy(score%5?'yay':'combo');if(score%5===0)bsay('combo');
      setTimeout(()=>{busy=false;const d=last.hz.slice(-1),rs=shuffle(bot.filter(x=>starts(d)(x)&&!used.has(x.hz))),reply=rs.find(x=>mine.some(w=>starts(x.hz.slice(-1))(w)&&!used.has(w.hz)))||rs[0];
        if(!reply){score+=2;toast('Дракону нечем ответить: +2');const nw=fresh2();if(!nw){end('Слова закончились!');return}push(nw,'bot')}
        else push(reply,'bot');
        left=15;draw()},500);
    }};
    taskOn=true;draw();clearInterval(chainT);chainT=setInterval(tick,1000);
  }
  view0();
}

/* ---------- пробный экзамен HSK 3.0: разделы и время по официальной структуре; устной части нет ---------- */
const MOCK={1:[['Аудирование',12*60,{listen:10,lsent:10}],['Чтение',20*60,{mc:10,gap:6,rsent:4}]],
  2:[['Аудирование',17*60,{listen:10,lsent:15}],['Чтение',25*60,{mc:8,gap:9,rsent:8}],['Письмо',10*60,{build:10}]],
  3:[['Аудирование',23*60,{listen:8,lsent:22}],['Чтение',30*60,{gap:8,fix:8,rsent:14}],['Письмо',20*60,{build:6,stype:4}]],
  4:[['Аудирование',20*60,{listen:6,lsent:26}],['Чтение',30*60,{gap:10,fix:8,rsent:14}],['Письмо',25*60,{build:3,stype:3}]]};
let mockLv=0,mockShort=true;
const zad=n=>n+' '+(n%10===1&&n%100!==11?'задание':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'задания':'заданий');
const mockN=(plan,k)=>Object.values(plan).reduce((a,c)=>a+Math.max(1,Math.round(c*k)),0);
function mockItems(lv,plan,k){
  const W=shuffle(ALL.filter(w=>w.lv===lv)),S0=SENT.filter(s=>s.lv===lv&&s.zh.length>=3&&s.zh.length<=12);
  const S=shuffle(S0.length>=40?S0:SENT.filter(s=>s.lv<=lv&&s.lv>=lv-1&&s.zh.length>=3&&s.zh.length<=12));
  let wi=0,si=0;const nw=()=>W[wi++%W.length],ns=()=>S[si++%S.length];
  const dist=s=>[...new Set(shuffle(S.filter(x=>x.ru!==s.ru&&Math.abs(x.zh.length-s.zh.length)<=3)).map(x=>x.ru))].slice(0,3);
  const out=[];
  for(const [t,c] of Object.entries(plan))for(let i=0,n=Math.max(1,Math.round(c*k)),guard=0;i<n&&guard<200;guard++){
    let it=null;
    if(t==='listen')it=canListen()?{type:'listen',w:nw()}:{type:'mc',dir:'zr',w:nw()};
    else if(t==='mc')it={type:'mc',dir:i%2?'rz':'zr',w:nw()};
    else if(t==='gap'){const s=ns(),w=s.zh.map(x=>WM.get(x)).filter(x=>x&&x.lv>=Math.max(1,lv-1))[0];if(w)it={type:'gap',w,s}}
    else if(t==='lsent'||t==='rsent'){const s=ns(),d=dist(s);if(d.length===3)it=t==='lsent'&&canListen()?{type:'sent',l:1,s,d}:{type:'sent',s,d}}
    else if(t==='fix'){const g=shuffle(GR.filter(g=>g.lv<=lv&&g.lv>=lv-1&&g.wr))[0];if(g)it=fixItem(g)}
    else if(t==='build')it={type:'build',dir:'rz',s:ns()};
    else if(t==='stype')it={type:'stype',s:ns()};
    if(it){out.push(it);i++}
  }
  return shuffle(out);
}
function vMock(){
  if(!mockLv)mockLv=Math.min(Math.max(1,state.level||1),MAXL);
  const P=MOCK[mockLv],k=mockShort?1/3:1,M=state.mock||{};
  view.innerHTML=`<div class="row" style="justify-content:space-between"><h1>Пробный экзамен</h1><button class="btn ghost sm" data-act="back">К тренировкам</button></div>
  <p class="muted">Разделы, число заданий и время — как в новом экзамене HSK 3.0. Типы заданий наши: перевод на слух и при чтении, пропуски, поиск правильного предложения, сборка и набор фраз. Устной части нет. Ответы не разбираются по ходу — итог в конце.</p>
  <div class="tabs q4">${[1,2,3,4].map(l=>`<button data-act="mlv" data-lv="${l}" aria-pressed="${l===mockLv}">${LVNAME[l]}${M[l]!=null?' · '+M[l]+'%':''}</button>`).join('')}</div>
  <div class="seg" style="margin-top:6px"><button data-act="mshort" data-v="1" aria-pressed="${mockShort}">Короткий (треть)</button><button data-act="mshort" data-v="0" aria-pressed="${!mockShort}">Полный</button></div>
  <div class="card"><h3>${LVNAME[mockLv]}: ${P.length} раздела</h3>${P.map(x=>`<div class="row" style="justify-content:space-between"><b>${x[0]}</b><span class="muted">${zad(mockN(x[2],k))} · ${Math.max(1,Math.round(x[1]*k/60))} мин</span></div>`).join('')}</div>
  <div class="row"><button class="btn primary big" data-act="mgo">Начать экзамен</button></div>
  <p class="muted small">Ориентир — 60% по каждому разделу. Официального проходного балла для HSK 3.0 не опубликовано.</p>`;
  H={back:()=>go('train'),mlv:b=>{mockLv=+b.dataset.lv;vMock()},mshort:b=>{mockShort=b.dataset.v==='1';vMock()},mgo:()=>mockRun(mockLv,k)};
}
function mockRun(lv,k){
  const P=MOCK[lv],R=[];let i=0;
  const sec=()=>{
    if(i>=P.length){mockEnd(lv,R);return}
    const [t,lim,plan]=P[i],items=mockItems(lv,plan,k),sec_=Math.max(60,Math.round(lim*k));
    view.innerHTML=`<div class="card next"><div class="eyebrow">Раздел ${i+1} из ${P.length}</div><h2>${t}</h2><p class="muted">${zad(items.length)}, ${Math.round(sec_/60)} мин. Когда время выйдет, раздел закончится сам; оставшиеся задания пойдут в минус.</p><div class="row"><button class="btn primary big" data-act="sgo">Начать раздел</button></div></div>`;
    H={sgo:()=>runTasks({title:'Экзамен · '+t,items,retry:false,silent:true,exam:true,newSet:new Set(),limit:sec_,
      onAnswer:(w,ok)=>mark(w,ok,true),onQuit:()=>{taskOn=false;go('mock')},
      onDone:(res,sres,log,timeout)=>{R.push({t,ok:log.filter(x=>x.ok).length,n:items.length,timeout:!!timeout});i++;sec()}})};
  };
  sec();
}
function mockEnd(lv,R){
  taskOn=false;const ok=R.reduce((a,r)=>a+r.ok,0),n=R.reduce((a,r)=>a+r.n,0),pct=Math.round(100*ok/n),pass=R.every(r=>r.ok/r.n>=.6);
  state.mock=state.mock||{};state.mock[lv]=Math.max(state.mock[lv]||0,pct);addXP(Math.round(pct/5));save();
  view.innerHTML=`<div class="card next">${pass?DONE:''}<div class="eyebrow">Пробный экзамен ${LVNAME[lv]}</div><div class="score">${pct}%</div>
    <div>${R.map(r=>`<div class="row" style="justify-content:space-between"><b>${r.t}</b><span>${r.ok} из ${r.n} · ${Math.round(100*r.ok/r.n)}%${r.timeout?' · время вышло':''}${r.ok/r.n<.6?' · ниже 60%':''}</span></div>`).join('')}</div>
    <p class="muted">${pass?'Все разделы не ниже 60%.':'Подтяни разделы ниже 60%: аудирование — тренировка «Аудирование» и диалоги; чтение — грамматика; письмо — сборка фраз и «Письмо к экзамену».'}</p>
    <div class="row"><button class="btn primary big" data-act="again">Ещё раз</button><button class="btn ghost" data-act="back">К тренировкам</button></div></div>`;
  H={again:()=>go('mock'),back:()=>go('train')};
}

/* ---------- рассказы по уровням с вопросами (тексты свои, слова только из словаря уровня) ---------- */
let stLv=0;
function vStories(){
  if(!stLv)stLv=Math.min(Math.max(1,state.level||1),MAXL);const D=state.story||{};
  view.innerHTML=`<div class="row" style="justify-content:space-between"><h1>Рассказы</h1><button class="btn ghost" data-act="back">К тренировкам</button></div>
  <p class="muted">Короткие тексты только из слов своего уровня. Нажми на слово — увидишь перевод. После текста — вопросы на понимание.</p>
  <div class="tabs q4">${[1,2,3,4].map(l=>`<button data-act="slv" data-lv="${l}" aria-pressed="${l===stLv}">${LVNAME[l]}</button>`).join('')}</div>
  <div class="glist">${STORY.filter(x=>x.lv===stLv).map(x=>`<button class="grow" data-act="st" data-id="${x.id}"><span><b>${esc(x.t)}</b><br><span class="muted small">${x.l.length} предложений · ${x.q.length} вопроса</span></span><span class="muted small">${D[x.id]!=null?D[x.id]+' из '+x.q.length:''}</span></button>`).join('')}</div>`;
  H={back:()=>go('train'),slv:b=>{stLv=+b.dataset.lv;vStories()},st:b=>go('story',STORY.find(x=>x.id===b.dataset.id))};
}
function vStory(x){
  if(!x){go('stories');return}
  const Q=x.q.map(q=>({q:q[0],ok:q[1],o:shuffle(q.slice(1))})),ans={};
  view.innerHTML=`<div class="row" style="justify-content:space-between"><div><div class="eyebrow">Рассказ · ${LVNAME[x.lv]}</div><h2>${esc(x.t)}</h2></div><button class="btn ghost sm" data-act="back">К списку</button></div>
  <div class="card">${x.l.map(l=>`<div class="zhline left stl">${l[0].map(t=>tokHTML(t,null,true)).join('')}<span class="tpunct">。</span></div>`).join('')}
    <div class="row"><button class="say" data-act="splay">Слушать</button><button class="say" data-act="sru">Перевод</button></div>
    <div class="dru" hidden>${x.l.map(l=>esc(l[1])).join(' ')}</div></div>
  <div class="card"><h3>Вопросы</h3>${Q.map((q,i)=>`<div class="sq" data-i="${i}"><p><b>${i+1}. ${esc(q.q)}</b></p><div class="opts one">${q.o.map(o=>`<button class="opt" data-act="sa" data-i="${i}" data-k="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`).join('')}
    <div class="row"><button class="btn primary big" data-act="scheck" disabled>Проверить</button></div><div id="sres"></div></div>`;
  H={back:()=>{try{speechSynthesis.cancel()}catch(e){}go('stories')},
    splay:()=>speak(x.l.map(l=>l[0].join('')).join('。')),
    sru:()=>{const e=view.querySelector('.dru');e.hidden=!e.hidden},
    sa:b=>{const i=+b.dataset.i;ans[i]=b.dataset.k;view.querySelectorAll(`.opt[data-i="${i}"]`).forEach(o=>o.setAttribute('aria-pressed',o===b));
      view.querySelector('[data-act=scheck]').disabled=Object.keys(ans).length<Q.length},
    scheck:b=>{let n=0;Q.forEach((q,i)=>{view.querySelectorAll(`.opt[data-i="${i}"]`).forEach(o=>{o.disabled=true;if(o.dataset.k===q.ok)o.classList.add('ok');else if(o.dataset.k===ans[i])o.classList.add('no')});if(ans[i]===q.ok)n++});
      state.story=state.story||{};const first=state.story[x.id]==null;state.story[x.id]=Math.max(state.story[x.id]||0,n);if(first)addXP(5+n*2);save();b.remove();
      const nx=STORY.filter(y=>y.lv===x.lv)[STORY.filter(y=>y.lv===x.lv).indexOf(x)+1];
      document.getElementById('sres').innerHTML=`<p><b>${n} из ${Q.length}</b> ${n===Q.length?'— всё понял.':'— перечитай текст и посмотри перевод.'}</p><div class="row">${nx?'<button class="btn primary" data-act="snext">Следующий рассказ</button>':''}<button class="btn ghost" data-act="back">К списку</button></div>`;
      H.snext=()=>go('story',nx)}};
}
/* ---------- чэнъюи: свои разборы; режим «угадай смысл по иероглифам» ---------- */
let cyQ='';
function vCy(){
  const K=state.cy||{},f=cyQ.trim().toLowerCase(),L=CY.filter(c=>!f||c[0].includes(f)||c[1].replace(/[^a-z ]/gi,'').toLowerCase().includes(f)||c[3].toLowerCase().includes(f)||c[2].toLowerCase().includes(f));
  view.innerHTML=`<div class="row" style="justify-content:space-between"><h1>Чэнъюи</h1><button class="btn ghost" data-act="back">К тренировкам</button></div>
  <p class="muted">Устойчивые выражения из четырёх иероглифов. В экзамене HSK их немного, но в речи и текстах — постоянно. Сначала смотри буквальный смысл по иероглифам, потом переносный.</p>
  <div class="row"><button class="btn primary big" data-act="cyq">Угадай смысл · 10</button></div>
  <input class="search" id="cyf" placeholder="Поиск: иероглифы, пиньинь, смысл" value="${esc(cyQ)}">
  <div class="cyl">${L.map(c=>`<details class="card cy"><summary><span class="zh" style="font-family:var(--font-zh);font-size:22px">${esc(c[0])}</span> <span class="py">${esc(c[1])}</span>${K[c[0]]?' <span class="muted small">· знаю</span>':''}<br><span class="muted small">${esc(c[3])}</span></summary>
    <p class="muted small">Буквально: ${c[0].split('').map((h,i)=>`<span class="ch hzw" data-w="${esc(h)}">${esc(h)}</span> ${esc(c[2].split(' · ')[i]||'')}`).join(' · ')}</p>
    ${c[4]?`<p><span class="zh" style="font-family:var(--font-zh)">${esc(c[4])}</span><br><span class="muted small">${esc(c[5])}</span></p>`:''}
    <div class="row"><button class="say" data-act="cysay" data-k="${esc(c[0])}">Слушать</button></div></details>`).join('')||'<p class="muted">Ничего не нашлось.</p>'}</div>`;
  const inp=document.getElementById('cyf');inp.oninput=()=>{cyQ=inp.value;const p=inp.selectionStart;vCy();const n=document.getElementById('cyf');n.focus();n.setSelectionRange(p,p)};
  H={back:()=>go('train'),cysay:b=>{const c=CY.find(x=>x[0]===b.dataset.k);speak(c[4]||c[0])},cyq:cyQuiz};
}
function cyQuiz(){
  const K=state.cy||{},pool=shuffle(CY).sort((a,b)=>(K[a[0]]?1:0)-(K[b[0]]?1:0)).slice(0,10);
  const items=pool.map(c=>({type:'sent',p:'Угадай смысл по иероглифам',s:{zh:[c[0]],ru:c[3]},sub:c[1]+' · '+c[2],d:shuffle(CY.filter(x=>x!==c)).slice(0,3).map(x=>x[3]),cy:c[0]}));
  runTasks({title:'Чэнъюи',items,retry:true,newSet:new Set(),onQuit:()=>go('cy'),
    onDone:(res,sres,log)=>{state.cy=state.cy||{};
      // первые 10 записей лога — первый проход по pool (повторы ошибок идут в конец)
      const ok=log.filter(r=>r.ok).length;pool.forEach((c,i)=>{if(log[i]&&log[i].ok)state.cy[c[0]]=1});save();
      view.innerHTML=`<div class="card next"><div class="eyebrow">Чэнъюи</div><div class="score">${ok} из ${log.length}</div><p class="muted">Выражение отмечается «знаю», если угадано с первого раза.</p><div class="row"><button class="btn primary big" data-act="again">Ещё 10</button><button class="btn ghost" data-act="back">К списку</button></div></div>`;
      H={again:cyQuiz,back:()=>go('cy')}}});
}
