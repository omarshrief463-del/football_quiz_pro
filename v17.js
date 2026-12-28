// Football Quiz Pro 17: map, lifelines, penalties, daily, mistake review
(()=>{
const css=document.createElement('style');
css.textContent=`
.v16-menu{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
.v16-menu button,.v16-life button,.v16-node{font:inherit;color:inherit;cursor:pointer;border:1px solid var(--line);background:var(--panel2)}
.v16-menu button{min-height:76px;border-radius:16px;font-weight:700}
.v16-menu button:first-child{grid-column:1/-1;border-color:var(--gold)}
.v16-menu .v16-new{display:inline-block;margin-inline-start:6px;padding:2px 6px;border-radius:6px;background:var(--gold);color:#171717;font-size:10px;font-weight:900;vertical-align:middle}
.v16-map{display:flex;flex-direction:column;gap:12px;margin:14px 0}
.v16-node{width:68%;padding:12px;border-radius:40px;align-self:flex-start}
.v16-node:nth-child(even){align-self:flex-end}
.v16-node:disabled{opacity:.4;cursor:default}
.v16-node b{display:block;color:var(--gold)}
.v16-life{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:18px 0 4px;padding:10px;border:1px solid #7e6a3b;border-radius:18px;background:#090c0de8}.v16-life button{aspect-ratio:1/1;min-height:0!important;border-radius:50%!important;border-color:#806d3e!important;background:#101412!important;color:#f4df9d!important;font-size:21px!important;font-weight:900!important}.v16-life button::first-line{font-size:21px}.v16-life button small{display:block;font-size:10px;color:#f0ead8;margin-top:4px}
.v16-life.is-no-assist,.v16-life[hidden],.v16-life[aria-hidden="true"]{display:none!important}
.v16-life button{flex:1;min-height:44px;border-radius:12px}
.v16-life button:disabled{opacity:.35}
.v16-shots{text-align:center;font-size:26px;letter-spacing:6px}
.answer.correct{animation:v16pop .4s}
@keyframes v16pop{50%{transform:scale(1.05)}}
@media(prefers-reduced-motion:reduce){.answer.correct{animation:none}}

.v16-map-group{padding:14px;border:1px solid #34496e;border-radius:19px;background:linear-gradient(145deg,#172844,#101a30);box-shadow:0 8px 22px #0002}
.v16-map-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:11px;padding-bottom:9px;border-bottom:1px solid #34496e}
.v16-map-head b{font-size:15px;color:#f3f6ff}.v16-map-head small{font-size:11px;color:#8ee7df;background:#203653;border:1px solid #3b597c;border-radius:99px;padding:5px 9px}
.v16-map-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
.v16-node{display:flex;align-items:center;gap:9px;width:100%;min-width:0;min-height:76px;padding:10px;border-radius:15px;text-align:right;background:linear-gradient(145deg,#203655,#15233d);border:1px solid #3b5279;color:#f4f7ff}
.v16-node:disabled{opacity:.62;filter:saturate(.65)}.v16-node-num{display:grid;place-items:center;flex:0 0 34px;width:34px;height:34px;border-radius:11px;background:#2a4262;color:#8ee7df;font-weight:900;font-size:13px}
.v16-node-copy{display:flex;flex:1;min-width:0;flex-direction:column;gap:3px}.v16-node-copy b{font-size:12px;color:#f4f7ff}.v16-node-copy small{font-size:9px;color:#aebed8;line-height:1.4}.v16-node-stars{font-size:12px;letter-spacing:2px;color:#e8c66e}.v16-node-lock,.v16-node-go{font-size:15px}
@media(max-width:360px){.v16-map-grid{grid-template-columns:1fr}.v16-node{min-height:68px}}
#stages{display:flex!important;flex-direction:column;gap:14px;max-height:none!important;overflow:visible!important}`;
document.head.append(css);

const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e;};
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const home=$('home'), hero=home.querySelector('.hero');
const menu=el('div','v16-menu','<button data-go="map">🗺️ مشوار البطولة</button><button data-go="pen">🥅 ضربات الترجيح</button><button data-go="daily">📅 تحدي اليوم</button><button data-go="review"></button><button data-go="history">📚 سجل الجولات</button><button data-go="weekly">🏆 بطولة الأسبوع <span class="v16-new">NEW</span></button>');
const map=el('div','v16-map hidden');
const historyPanel=el('section','card hidden'); historyPanel.style.margin='14px 0';
const weeklyPanel=el('section','card hidden'); weeklyPanel.style.margin='14px 0';
hero.after(menu,map,historyPanel,weeklyPanel);
const hub=$('fqpSeasonHub'); if(hub)$('stages').after(hub);
const life=el('div','v16-life fqp-life-bar','<button data-l="half">✂️<small>50:50 · 10 عملات</small></button><button data-l="swap">⏭️<small>تخطي · 10 عملات</small></button><button data-l="crowd">👥<small>الجمهور · 10 عملات</small></button><button data-l="time">⏱️<small>وقت إضافي · 10 عملات</small></button>');
const noAssistBadge=el('span','new-tag hidden','قفل المساعدات');
const hud=el('div','fqp-game-hud','<div class="fqp-game-stat"><span>🟢 <b id="fqpHudCorrect">0</b></span><span>🔴 <b id="fqpHudWrong">0</b></span></div><div class="fqp-timer-ring" id="fqpTimerRing"><b id="fqpHudTime">30</b><small>sec</small></div><div class="fqp-game-stat"><span>🪙 <b id="fqpHudCoins">0</b></span><span>▣ <b id="fqpHudScore">0</b></span></div>');
$('game').insertBefore(hud,$('game').firstElementChild);
$('roundLabel').after(noAssistBadge);
const shots=el('div','v16-shots');
$('answers').before(shots); $('answers').after(life);
let round=null, used={}, kicks=[];
const weekId=()=>{const d=new Date(),day=(d.getUTCDay()+6)%7;d.setUTCDate(d.getUTCDate()-day);return d.toISOString().slice(0,10);};
const weeklyQuestions=()=>{const key=weekId();const hash=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};return [...BANK].sort((a,b)=>hash(key+'|'+a.q)-hash(key+'|'+b.q)).slice(0,10);};
function renderWeekly(){const d=load(),key=weekId(),rows=Array.isArray(d.weeklyTournamentHistory)?d.weeklyTournamentHistory:[],best=rows.find(x=>x.week===key);weeklyPanel.innerHTML=`<h3>🏆 بطولة الأسبوع <span class="v16-new">NEW</span></h3><p class="muted">10 أسئلة موحّدة لكل اللاعبين خلال الأسبوع. تُحفظ نتيجتك وأفضل محاولة على هذا الجهاز. الترتيب العالمي العام موجود في زر الترتيب العالمي ويعتمد على الجولات الموثقة بالخادم.</p><div class="admin-tile"><b>أسبوع يبدأ ${key}</b><span>أفضل نتيجة: ${best?best.correct+'/10':'لم تشارك بعد'} · المحاولات: ${best?.attempts||0}</span><span>شارة البطولة: ${best?.badge||'لم تُكتسب بعد'}</span></div><button class="btn" id="fqpStartWeekly" type="button">ابدأ بطولة الأسبوع</button><h4>سجل البطولات السابقة</h4>${rows.length?rows.slice(0,8).map(x=>`<div class="admin-tile" style="margin:7px 0"><b>${x.week}</b><span>${x.correct}/10 صحيحة · ${x.badge||'مشاركة'}</span></div>`).join(''):'<p class="muted">ستظهر نتائجك السابقة هنا بعد إكمال أول بطولة.</p>'}`;weeklyPanel.querySelector('#fqpStartWeekly')?.addEventListener('click',()=>custom('weekly',weeklyQuestions()));}
const reviewPool=()=>{const w=load().wrong||[];return BANK.filter(q=>w.includes(q.q));};
const label=()=>menu.querySelector('[data-go=review]').textContent=`🔁 مراجعة أخطائي (${reviewPool().length})`;
function custom(kind,list){
  secureMode=false; mode=kind; currentStage=0; category='الكل';
  questions=list; index=0; score=0; correct=0;
  $('hintBtn').disabled=false; $('next').disabled=false;
  home.classList.add('hidden'); $('result').classList.add('hidden'); $('game').classList.remove('hidden');
  playSound('start'); showQuestion();
}
function drawMap(){
  const d=load(), stars=d.stars||{};
  map.innerHTML='';
  const names=['دوري التأسيس','دوري المنافسة','دوري المحترفين','دوري النخبة','دوري الأساطير','دوري القمة'];
  for(let g=0;g<6;g++){
    const section=el('section','v16-map-group');
    const from=g*5+1,to=from+4;
    section.innerHTML=`<div class="v16-map-head"><b>${names[g]}</b><small>المراحل ${from}–${to}</small></div>`;
    const grid=el('div','v16-map-grid');
    for(let n=from;n<=to;n++){
      const s=Math.max(0,Math.min(3,Number(stars[n])||0)),locked=n>Math.max(1,Number(d.unlockedStage)||1);
      const b=el('button','v16-node',`<span class="v16-node-num">${String(n).padStart(2,'0')}</span><span class="v16-node-copy"><b>المرحلة ${n}</b><small>${locked?'مقفولة · أكمل المرحلة السابقة':'متاحة للعب'}</small><span class="v16-node-stars">${'★'.repeat(s)}${'☆'.repeat(3-s)}</span></span>${locked?'<span class="v16-node-lock">🔒</span>':'<span class="v16-node-go">←</span>'}`);
      b.disabled=locked;b.setAttribute('aria-label',`المرحلة ${n}${locked?' مقفولة':' متاحة'}`);b.onclick=()=>startStage(n);grid.append(b);
    }
    section.append(grid);map.append(section);
  }
}
menu.onclick=e=>{
  const go=e.target.closest('button')?.dataset.go;
  if(go==='map'){drawMap();map.classList.toggle('hidden');}
  if(go==='pen'){kicks=[];custom('pen',shuffle(BANK.slice()).slice(0,5));}
  if(go==='daily'){secureMode=false;start('الكل',true);}
  if(go==='review'){
    const list=shuffle(reviewPool()).slice(0,10);
    if(list.length)custom('review',list);else $('notice').textContent='مفيش أخطاء للمراجعة دلوقتي.';
  }
  if(go==='history'){renderHistory();historyPanel.classList.toggle('hidden');historyPanel.scrollIntoView({behavior:'smooth',block:'nearest'});}
  if(go==='weekly'){renderWeekly();weeklyPanel.classList.toggle('hidden');weeklyPanel.scrollIntoView({behavior:'smooth',block:'nearest'});}
};
const isNoAssistRound=()=>mode==='blitz' || /تحدي السرعة|بدون مساعدات/.test(($('roundLabel').textContent||'')+' '+($('hintBtn').textContent||''));
const updateHud=()=>{const ring=$('fqpTimerRing');if($('fqpHudCorrect'))$('fqpHudCorrect').textContent=correct;if($('fqpHudWrong'))$('fqpHudWrong').textContent=Math.max(0,index+1-correct-(answered?0:1));if($('fqpHudTime'))$('fqpHudTime').textContent=$('time').textContent;if($('fqpHudCoins'))$('fqpHudCoins').textContent=load().coins||0;if($('fqpHudScore'))$('fqpHudScore').textContent=score;if(ring)ring.style.setProperty('--timer-pct',Math.max(0,Math.min(100,(Number($('time').textContent)||0)/(mode==='blitz'?10:30)*100))+'%');};
const hudTimeObserver=new MutationObserver(updateHud);hudTimeObserver.observe($('time'),{childList:true,characterData:true,subtree:true});
const lifeState=()=>{
  const noAssist=isNoAssistRound();
  const blocked=noAssist||mode==='pen'||secureMode;
  life.hidden=blocked; life.inert=blocked;
  life.setAttribute('aria-hidden',String(blocked));
  life.style.setProperty('display',blocked?'none':'flex','important');
  life.style.pointerEvents=blocked?'none':'auto';
  noAssistBadge.classList.toggle('hidden',!noAssist);
  noAssistBadge.textContent=noAssist?'بدون مساعدات':'';
  life.querySelectorAll('button').forEach(b=>{
    const k=b.dataset.l;
    b.disabled=blocked||answered||used[k]||(k==='swap'&&mode==='daily');
  });
  $('hintBtn').disabled=blocked;
  if(noAssist)$('hintBtn').textContent='⚡ بدون مساعدات';
};
// Keep the round controls in sync without observing the hint button itself.
// Observing hintBtn attributes while lifeState() writes its disabled attribute
// can create a self-triggering MutationObserver loop and freeze the whole app.
const roundLabelObserver=new MutationObserver(()=>lifeState());
roundLabelObserver.observe($('roundLabel'),{childList:true,characterData:true,subtree:true});
lifeState();
function renderHistory(){
  const rows=load().recentRounds||[];
  historyPanel.innerHTML=`<h3>📚 سجل آخر الجولات <span class="v16-new">NEW</span></h3>${rows.length?rows.map(r=>`<div class="admin-tile" style="margin:8px 0"><b>${r.label}</b><span>${r.correct}/${r.total} صحيحة · ${r.score} نقطة · ${r.date}</span></div>`).join(''):'<p class="muted">لسه مفيش جولات مكتملة. العب جولة وهتظهر هنا.</p>'}`;
}
const baseShow=showQuestion;
showQuestion=function(){
  if(round!==questions){round=questions;used={};}
  baseShow();
  if(mode==='pen'){seconds=8;$('time').textContent=seconds;$('roundLabel').textContent=`ضربة ${index+1} / 5`;}
  shots.textContent=mode==='pen'?[0,1,2,3,4].map(i=>kicks[i]||'⚪').join(''):'';
  lifeState();updateHud();
};
life.addEventListener('click',async e=>{
  if(isNoAssistRound()){e.preventDefault();e.stopImmediatePropagation();lifeState();return;}
  const b=e.target.closest('button'); if(!b||b.disabled||answered||secureMode||mode==='blitz'||mode==='pen')return;
  const k=b.dataset.l, q=questions[index];
  const swapTarget=k==='swap'?shuffle(BANK.filter(x=>x.d===q.d&&!questions.includes(x)))[0]:null;
  if(k==='swap'&&!swapTarget){$('feedback').textContent='لا يوجد سؤال بديل متاح الآن.';return;}
  b.disabled=true;
  // Every lifeline is paid with 10 coins; server wallet is authoritative for signed-in players.
  const wallet=load();
  try{
    if(typeof accountUser!=='undefined'&&accountUser){const paid=await apiCall('/api/economy/use-hint',{method:'POST',body:JSON.stringify({lifeline:k})});wallet.coins=Math.max(0,Number(paid.wallet?.coins)||0);wallet.hints=Math.max(0,Number(paid.wallet?.hints)||0);}
    else{wallet.coins=Math.max(0,Number(wallet.coins)||0);if(wallet.coins<10){b.disabled=false;$('feedback').textContent='رصيدك غير كافٍ. تحتاج 10 عملات لاستخدام المساعدة.';return;}wallet.coins-=10;}
    save(wallet);
  }catch(err){b.disabled=false;$('feedback').textContent=err.message||'رصيد العملات غير كافٍ.';return;}
  if(k==='half')shuffle([...document.querySelectorAll('.answer')].filter(x=>+x.dataset.i!==q.k)).slice(0,2).forEach(x=>{x.disabled=true;x.style.visibility='hidden';});
  if(k==='time'){seconds+=15;$('time').textContent=seconds;document.querySelector('.timer').classList.remove('danger');}
  if(k==='crowd'){if(localStorage.getItem('fqp-crowd')!=='off')playSound('crowd');const q=questions[index],correctPct=48+Math.floor(Math.random()*35),rest=100-correctPct,other=[Math.floor(rest*.38),Math.floor(rest*.32),0];other[2]=rest-other[0]-other[1];let vals=[],oi=0;for(let n=0;n<4;n++)vals.push(n===q.k?correctPct:other[oi++]);$('feedback').textContent='تصويت الجمهور: '+vals.map((v,i)=>String.fromCharCode(65+i)+' '+v+'%').join(' · ');$('feedback').style.color='#e5c76b';used[k]=true;lifeState();return;}
  if(k==='swap'){
    used.swap=true;questions[index]=swapTarget;showQuestion();return;
  }
  used[k]=true;lifeState();
},true);
const baseChoose=choose;
choose=function(i){
  if(secureMode||answered)return baseChoose(i);
  const q=questions[index];
  baseChoose(i);
  if(localStorage.getItem('fqp-vibration')!=='off'&&navigator.vibrate)navigator.vibrate(i===q.k?[35,25,45]:70);
  updateHud();
  const d=load(), wrong=new Set(d.wrong||[]);
  i===q.k?wrong.delete(q.q):wrong.add(q.q);
  d.wrong=[...wrong];save(d);
  if(mode==='pen'){
    kicks[index]=i===q.k?'⚽':'❌';
    shots.textContent=[0,1,2,3,4].map(n=>kicks[n]||'⚪').join('');
    $('feedback').textContent=(i===q.k?'جووول! ':'ضاعت الضربة. ')+(i===q.k?'':`الإجابة: ${q.a[q.k]}`);
  }
  lifeState();
};
const baseFinish=finish;
const baseNext=next;next=function(){baseNext();setTimeout(updateHud,0);};
finish=function(){
  const stage=currentStage, ratio=correct/questions.length;
  const finishedMode=mode, finishedCorrect=correct, finishedTotal=questions.length, finishedScore=score;
  baseFinish();
  const dHist=load();dHist.recentRounds=Array.isArray(dHist.recentRounds)?dHist.recentRounds:[];
  const modeNames={blitz:'تحدي السرعة',daily:'تحدي اليوم',pen:'ضربات الترجيح',review:'مراجعة الأخطاء',weekly:'بطولة الأسبوع'};
  dHist.recentRounds.unshift({label:modeNames[finishedMode]||(stage?'المرحلة '+stage:'جولة عادية'),correct:finishedCorrect,total:finishedTotal,score:finishedScore,date:new Date().toLocaleDateString('ar-EG')});dHist.recentRounds=dHist.recentRounds.slice(0,10);save(dHist);
  if(finishedMode==='weekly'){const d=load(),key=weekId();d.weeklyTournamentHistory=Array.isArray(d.weeklyTournamentHistory)?d.weeklyTournamentHistory:[];let entry=d.weeklyTournamentHistory.find(x=>x.week===key);const previous=entry?.correct||0;const badge=finishedCorrect>=9?'🏆 بطل الأسبوع':finishedCorrect>=7?'🥇 نجم الأسبوع':finishedCorrect>=5?'🥈 مشارك متميز':'مشارك';if(!entry){entry={week:key,correct:finishedCorrect,attempts:1,badge};d.weeklyTournamentHistory.unshift(entry);}else{entry.attempts=(entry.attempts||0)+1;if(finishedCorrect>previous){entry.correct=finishedCorrect;entry.badge=badge;}}d.weeklyTournamentHistory=d.weeklyTournamentHistory.slice(0,12);save(d);$('resultTitle').textContent=finishedCorrect>=9?'🏆 بطل الأسبوع!':finishedCorrect>=7?'🥇 أداء رائع!':'انتهت بطولة الأسبوع';$('resultText').textContent=`نتيجتك ${finishedCorrect}/10. أفضل نتيجة لك هذا الأسبوع: ${entry.correct}/10. ${entry.badge}. النتيجة محفوظة على هذا الجهاز.`;}
  if(stage){
    const s=ratio>=.9?3:ratio>=.8?2:ratio>=.7?1:0, d=load();
    d.stars={...d.stars,[stage]:Math.max(d.stars?.[stage]||0,s)};save(d);
    $('resultText').textContent+=` نجومك: ${'★'.repeat(s)}${'☆'.repeat(3-s)}`;
  }
  if(mode==='pen'){$('resultTitle').textContent=correct>=3?'كسبت الترجيحات!':'الحارس كسب المرة دي';$('resultText').textContent=`سجلت ${correct} من 5 ${kicks.join('')}`;}
  if(mode==='review'){$('resultTitle').textContent='خلصت المراجعة';$('resultText').textContent=`صححت ${correct} من ${questions.length}، وباقي ${reviewPool().length} للمراجعة.`;}
  label();map.classList.add('hidden');
};
$('secureRoundBtn')?.addEventListener('click',()=>{life.classList.add('hidden');noAssistBadge.classList.add('hidden');shots.textContent='';});
new MutationObserver(()=>{if(!home.classList.contains('hidden'))label();}).observe(home,{attributes:true});
label();
})();
