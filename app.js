const el=id=>document.getElementById(id);
const key='vselennaya-year-2026-v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
let step=Number.isInteger(saved.step)?Math.max(-1,Math.min(40,saved.step)):-1;
let name=typeof saved.name==='string'?saved.name:'';
const answers=questions.map((_,i)=>typeof saved.answers?.[i]==='string'?saved.answers[i]:'');
const topics=sections.flatMap(([t,n])=>Array(n).fill(t));
function save(){try{localStorage.setItem(key,JSON.stringify({name,step,answers}))}catch{el('status').textContent='Браузер не смог сохранить черновик. Скачайте PDF перед закрытием страницы.'}}
function show(){
 const intro=step===-1,end=step===40,editing=!intro&&!end;
 el('meta').textContent=intro?'Личная тетрадь · 40 вопросов':end?'Тетрадь готова':topics[step]+' · '+(step+1)+' из 40';
 el('progress').hidden=!editing;el('progress').value=step+1;
 el('title').textContent=intro?'Мой год':end?'Ваш год в Ваших словах':questions[step];
 el('note').textContent=intro?'Вспомните, каким был для Вас этот год. Можно отвечать в своём темпе и пропускать вопросы. В конце Вы получите тетрадь с ответами и местом для записей от руки.':end?'Ответов в тетради: '+answers.filter(a=>a.trim()).length+' из 40. Скачайте PDF на телефон или распечатайте на листах A4.':'';
 el('note').hidden=editing;
 el('entry').hidden=!editing;el('name').hidden=!intro;el('name').value=name;el('entry').value=answers[step]||'';
 el('label').hidden=end;el('label').htmlFor=intro?'name':'entry';el('label').textContent=intro?'Имя и фамилия · по желанию':'Ваш ответ';
 el('skip').hidden=!editing||!!answers[step]?.trim();el('back').hidden=intro;
 el('next').textContent=intro?'Начать':end?'Скачать PDF':step===39?'Завершить':'Далее';
 el('status').textContent=intro?'Черновик хранится в этом браузере. Ответы остаются на Вашем устройстве.':'';
}
function move(i){step=i;show();save();el('title').focus();window.scrollTo(0,0)}
el('name').oninput=e=>{name=e.target.value;save()};
el('entry').oninput=e=>{answers[step]=e.target.value;el('skip').hidden=!!answers[step].trim();save()};
el('back').onclick=()=>move(step-1);el('skip').onclick=()=>move(step+1);
const load=src=>new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)});
async function download(){
 const logo=await fetch('logo.jpg').then(r=>r.blob()).then(b=>new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=fail;r.readAsDataURL(b)}));
 if(!window.pdfMake)await load('pdfmake.js');
 if(!window.pdfMake.vfs)await load('fonts.js');
 const content=[];let i=0;
 for(const [section,count] of sections){
 content.push({text:section,fontSize:22,color:'#244452',margin:[0,0,0,15],pageBreak:i?'before':undefined});
 for(let j=0;j<count;j++,i++){
 const question={text:[{text:String(i+1).padStart(2,'0')+'   ',color:'#806930'},questions[i]],bold:true,fontSize:12,margin:[0,0,0,6]};
 const lines=Array.from({length:answers[i].trim()?1:4},()=>({canvas:[{type:'line',x1:0,y1:16,x2:490,y2:16,lineWidth:.5,lineColor:'#a5b1b5'}],margin:[0,0,0,3]}));
 if(answers[i].trim()){content.push({stack:[question,{text:answers[i],fontSize:11,lineHeight:1.35}],margin:[0,0,0,2]},...lines)}else{content.push({unbreakable:true,stack:[question,...lines]})}
 content.push({text:' ',fontSize:8});
 }}
 const doc={pageSize:'A4',pageMargins:[49,85,49,45],info:{title:'Мой год — личная тетрадь'},header:()=>({margin:[49,24,49,0],columns:[{image:logo,width:32},{width:'*',text:'Вселенная Сверхрезультатов\nМой год · 2026 / 2027',fontSize:10,margin:[10,2,8,0]},{width:185,text:name.trim()||'Имя и фамилия __________________',alignment:'right',fontSize:10}]}),footer:(p,n)=>({text:p+' / '+n,alignment:'right',margin:[0,8,49,0],fontSize:9,color:'#536872'}),defaultStyle:{color:'#20353f'},content};
 await new Promise((ok,fail)=>{try{pdfMake.createPdf(doc).getBlob(blob=>{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Мой год — личная тетрадь.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000);ok()})}catch(e){fail(e)}});
}
el('next').onclick=async()=>{if(step<40)return move(step+1);el('next').disabled=true;el('status').textContent='Готовим PDF…';try{await download();el('status').textContent='PDF готов. Файл можно сохранить или отправить на печать.'}catch{el('status').textContent='Не удалось создать PDF. Попробуйте ещё раз.'}finally{el('next').disabled=false}};
show();
