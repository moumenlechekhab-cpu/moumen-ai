/* ميزات الدراسة: تصوير التمرين، BEM/BAC، بطاقات الحفظ، الدارجة، البحث والمفضلة */
(()=>{
const el=(tag,props={},kids=[])=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
document.head.append(el('style',{textContent:`
#chips{flex-wrap:wrap}
.xm{position:fixed;inset:0;z-index:90;background:#0009;display:flex;align-items:center;justify-content:center;padding:16px}
.xc{background:#151c33;color:#eef;border-radius:16px;padding:18px;width:100%;max-width:440px;max-height:85vh;overflow:auto;direction:rtl;line-height:1.8}
.xc button,.xc select,.xc input,#xsearch{font:inherit;border-radius:10px;border:1px solid #8886;padding:8px 12px}
.xc button{background:#3b5bdb;color:#fff;cursor:pointer;margin:4px}
.xc select,.xc input{width:100%;margin:5px 0;background:#fff;color:#111}
.flash{min-height:150px;display:flex;align-items:center;justify-content:center;text-align:center;border:1px solid #8886;border-radius:14px;padding:16px;margin:10px 0}
#xsearch{margin:6px 0;background:transparent;color:inherit;width:100%;box-sizing:border-box}`}));

function modal(title){
  const body=el('div'),close=el('button',{textContent:'إغلاق'});
  const m=el('div',{className:'xm'},[el('div',{className:'xc'},[el('h3',{textContent:title}),body,close])]);
  close.onclick=()=>m.remove();document.body.append(m);
  return {body,close:()=>m.remove()};
}
function chip(text,fn){const b=el('button',{className:'chip2',type:'button',textContent:text,onclick:fn});$('chips').append(b);return b}
function ask(text){if(busy){toast('انتظر انتهاء الرد');return}$('inp').value=text;send()}

/* 1) صوّر التمرين */
const cam=el('input',{type:'file',accept:'image/*',hidden:true});cam.setAttribute('capture','environment');document.body.append(cam);
cam.onchange=async()=>{await addFiles([...cam.files]);cam.value='';
  $('inp').value='اشرح لي هذا التمرين خطوة بخطوة. أعطني تلميحاً ودعني أحاول قبل أن تعطيني الجواب النهائي.';$('inp').focus()};
chip('📷 صوّر التمرين',()=>cam.click());

/* 2) مراجعة BEM والبكالوريا */
chip('🎓 BEM / BAC',()=>{
  const m=modal('مراجعة الامتحان');
  const sel=a=>el('select',{},a.map(x=>el('option',{textContent:x})));
  const level=sel(['شهادة التعليم المتوسط BEM','البكالوريا']);
  const subj=sel(['الرياضيات','الفيزياء','العلوم الطبيعية','اللغة العربية','الفرنسية','الإنجليزية','التاريخ والجغرافيا','الفلسفة','التربية الإسلامية']);
  const lesson=el('input',{placeholder:'اسم الدرس (اختياري)'});
  const go=el('button',{textContent:'ابدأ',onclick:()=>{m.close();
    ask(`أنا أحضّر ${level.value} في الجزائر، مادة ${subj.value}${lesson.value?'، درس '+lesson.value:''}. اسألني سؤالاً واحداً في كل مرة، وانتظر جوابي، ثم صحّحه واشرح الخطأ.`)}});
  m.body.append(level,subj,lesson,go);
});

/* 3) بطاقات الحفظ */
chip('🃏 بطاقات',()=>{
  const m=modal('بطاقات الحفظ');
  const inp=el('input',{placeholder:'موضوع الدرس، أو اتركه فارغاً لاستعمال المحادثة'});
  const go=el('button',{textContent:'أنشئ البطاقات'});m.body.append(inp,go);
  go.onclick=async()=>{
    const chat=getChat(),hist=!inp.value&&chat?chat.messages.slice(-6).map(x=>x.text).join('\n').slice(-5000):'';
    const src=inp.value||hist;if(!src){toast('اكتب موضوعاً');return}
    go.disabled=true;go.textContent='جارٍ الإنشاء...';
    try{
      const out=await streamChat([{role:'user',parts:[{text:'أنشئ 8 بطاقات مراجعة عن النص التالي. أجب بمصفوفة JSON فقط بالشكل [{"q":"سؤال","a":"جواب"}] دون أي كلام آخر.\n'+src}]}],undefined,()=>{});
      const cards=JSON.parse(out.slice(out.indexOf('['),out.lastIndexOf(']')+1)).filter(c=>c.q&&c.a);
      if(!cards.length)throw 0;
      play(m.body,cards);
    }catch(e){go.disabled=false;go.textContent='أعد المحاولة';toast((e&&e.message)||'تعذّر إنشاء البطاقات')}
  };
});
function play(box,queue){
  const card=el('div',{className:'flash'}),row=el('div'),left=el('small');box.replaceChildren(left,card,row);
  const show=()=>{
    if(!queue.length){card.textContent='أحسنت! حفظت كل البطاقات';row.replaceChildren();left.textContent='';return}
    const c=queue[0];left.textContent='المتبقي: '+queue.length;card.textContent=c.q;
    row.replaceChildren(el('button',{textContent:'أظهر الجواب',onclick:()=>{card.textContent=c.a;
      row.replaceChildren(el('button',{textContent:'عرفتها ✓',onclick:()=>{queue.shift();show()}}),
        el('button',{textContent:'أعدها ↻',onclick:()=>{queue.push(queue.shift());show()}}))}}));
  };show();
}

/* 4) الدارجة الجزائرية */
const dz=chip('🇩🇿 دارجة',()=>{cfg.darija=!cfg.darija;S.set('cfg',cfg);dz.classList.toggle('on',cfg.darija);toast(cfg.darija?'الشرح بالدارجة':'رجعنا للغة العادية')});
dz.classList.toggle('on',!!cfg.darija);
const baseContents=buildContents;
buildContents=async c=>{const out=await baseContents(c);const last=out[out.length-1];
  if(cfg.darija&&last)last.parts.push({text:'(أجب بالدارجة الجزائرية وبالحروف العربية.)'});return out};

/* 5) البحث والمفضلة */
const search=el('input',{id:'xsearch',placeholder:'🔍 ابحث في المحادثات'});
const favBtn=el('button',{className:'sbtn',textContent:'⭐ المفضلة'});
$('list').before(favBtn,search);
function filter(){const q=search.value.trim().toLowerCase();
  const list=chats.filter(c=>c.messages.length&&!c.inc).sort((a,b)=>(b.u||b.id)-(a.u||a.id));
  [...$('list').children].forEach((d,i)=>{const c=list[i];
    d.style.display=!q||(c&&(c.title+' '+c.messages.map(x=>x.text).join(' ')).toLowerCase().includes(q))?'':'none'})}
search.oninput=filter;
const baseList=renderList;renderList=()=>{baseList();filter()};
const baseActions=addActions;
addActions=(b,text,isLast)=>{baseActions(b,text,isLast);
  b._acts.append(el('button',{type:'button',textContent:'⭐ حفظ',onclick:()=>{
    const f=S.get('favs',[]);if(!f.includes(text)){f.unshift(text);S.set('favs',f.slice(0,100))}toast('أضيف إلى المفضلة')}}))};
favBtn.onclick=()=>{closeSide();const m=modal('المفضلة');
  const draw=()=>{const f=S.get('favs',[]);
    m.body.replaceChildren(...(f.length?f.map((t,i)=>el('div',{className:'flash'},[el('div',{},[
      el('div',{textContent:t,style:'white-space:pre-wrap;text-align:start'}),
      el('button',{textContent:'حذف',onclick:()=>{f.splice(i,1);S.set('favs',f);draw()}})])])):[el('p',{textContent:'لا توجد أجوبة محفوظة بعد.'})]))};draw()};
/* فيديو التعريف */
function intro(){
  const v=el('video',{src:'intro.mp4',muted:true,autoplay:true,playsInline:true,controls:true,style:'max-width:100%;max-height:82vh;border-radius:16px'});
  const btn=el('button',{type:'button',textContent:'تخطّي',style:'font:inherit;margin-top:12px;padding:10px 40px;border:0;border-radius:30px;background:#4c6ef5;color:#fff;cursor:pointer'});
  const box=el('div',{className:'xm',style:'flex-direction:column;z-index:200;background:#060a16'},[v,btn]);
  const done=()=>{S.set('introSeen',1);box.remove()};
  btn.onclick=done;v.onended=()=>{btn.textContent='ابدأ الآن'};v.onerror=()=>box.remove();
  document.body.append(box);
}
$('list').before(el('button',{className:'sbtn',textContent:'▶️ شرح الميزات',onclick:()=>{closeSide();intro()}}));
if(!S.get('introSeen',0))intro();
renderAll();
})();
