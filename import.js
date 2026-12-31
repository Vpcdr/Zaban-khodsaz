/* eng3000 ver120Meta — import.js : افزودن محتوا (جمله/واژه) از متن یا فایل، بدون دست‌زدن به کد */
SEC_TITLES['import']='افزودن محتوا';
var KU='eng3000_user',_uApplied=false;
function userData(){var u=Store.get(KU,{s:{},w:{}});u.s=u.s||{};u.w=u.w||{};return u;}
function userWords(code,ex){var seen={};(ex||WORDS[code]||[]).forEach(function(w){seen[w.en.toLowerCase()]=1;});return (userData().w[code]||[]).map(function(w,i){return{id:1000+i+1,en:w.en,fa:w.fa,emoji:w.emoji||'🔤',pos:w.pos||'n'};}).filter(function(w){return !seen[w.en.toLowerCase()];});}
function applyUser(){
  if(_uApplied||!window.CUR)return;_uApplied=true;
  var U=userData(),C=window.CUR;
  C.lessons.forEach(function(l){
    var a=U.s[l.code]||[],seen={},add=0;
    DATA.forEach(function(x){if(x.lesson===l.code)seen[x.en.toLowerCase()]=1;});
    a.forEach(function(x,i){if(seen[x.en.toLowerCase()])return;seen[x.en.toLowerCase()]=1;add++;DATA.push({id:100000+l.no*1000+i+1,en:x.en,fa:x.fa,emoji:l.emoji,topic:l.t,lesson:l.code,category:l.name,color:(C.topics[l.t]||{}).color||'#0b7285'});});
  });
  DATA.sort(function(a,b){return a.id-b.id;});
}
function dedupeUser(){var seen={};DATA.forEach(function(x){if(x.id<100000)(seen[x.lesson]=seen[x.lesson]||{})[x.en.toLowerCase()]=1;});DATA=DATA.filter(function(x){return x.id<100000||!(seen[x.lesson]&&seen[x.lesson][x.en.toLowerCase()]);});}
function parseBulkText(t,defKind){ /* فایل چنددرسی: خط عنوان «## 13» (جمله) یا «## 13 w» (واژه)، سپس خط‌های مورد */
  var groups=[],cur=null,buf=[],orphan=0,re=/^(?:##|@)\s*(?:lesson|درس|l)?\s*(\d{1,3})\s*[-_:]?\s*(w|s|words?|sentences?|واژه‌?ها|جمله‌?ها|واژه|جمله)?\s*$/i;
  function flush(){if(cur){var p=parseLines(buf.join('\n'),cur.kind);cur.items=cur.items.concat(p.ok);cur.bad+=p.bad.length;}buf=[];}
  t.replace(/\r/g,'').split('\n').forEach(function(ln){
    var raw=ln.trim(),h=raw.match(re);
    if(h){flush();cur=null;var no=+h[1];if(no>=1&&no<=100){var kd=h[2]?(/^(w|word|واژه)/i.test(h[2])?'w':'s'):defKind;cur=groups.filter(function(g){return g.no===no&&g.kind===kd;})[0];if(!cur){cur={no:no,kind:kd,items:[],bad:0};groups.push(cur);}}return;}
    if(!raw||raw.charAt(0)==='#')return;
    if(cur)buf.push(raw);else orphan++;
  });
  flush();groups.orphan=orphan;return groups;
}
function lessonNo(v){var m=String(v==null?'':v).match(/(\d{1,3})/);var n=m?+m[1]:0;return(n>=1&&n<=100)?n:0;}
function parseLines(txt,kind){
  var ok=[],bad=[];
  txt.replace(/\r/g,'').split('\n').forEach(function(ln,i){
    ln=ln.trim();if(!ln||ln.charAt(0)==='#')return;
    var p=ln.indexOf('|')>-1?ln.split('|'):ln.indexOf('\t')>-1?ln.split('\t'):null;
    if(!p||p.length<2){bad.push('خط '+fa(i+1)+': جداکننده «|» (یا Tab) پیدا نشد');return;}
    p=p.map(function(s){return s.trim();});
    if(!/[A-Za-z]/.test(p[0])){bad.push('خط '+fa(i+1)+': بخش انگلیسی معتبر نیست');return;}
    if(!/[\u0600-\u06FF]/.test(p[1])){bad.push('خط '+fa(i+1)+': ترجمه فارسی معتبر نیست');return;}
    var o={en:p[0],fa:p[1]};if(kind==='w'){o.emoji=p[2]||'🔤';o.pos=p[3]||'n';}
    ok.push(o);
  });
  return{ok:ok,bad:bad};
}
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type||'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();}
Sections['import']=function(el){
  var C=window.CUR||{topics:[],lessons:[]};
  el.innerHTML='<p class="muted" style="font-size:13px">هر خط یک مورد: <b dir="ltr">English | فارسی</b> (برای واژه: <span dir="ltr">English | فارسی | ایموجی | نوع</span>). از Excel هم می‌توانید کپی کنید.</p>'+
  '<label class="muted" style="font-size:13px">درس مقصد: شماره را تایپ کنید یا از فهرست انتخاب کنید</label><input id="in" type="number" inputmode="numeric" min="1" max="100" placeholder="شماره درس (۱ تا ۱۰۰)"><div class="r2" style="margin-top:8px"><select id="itp">'+C.topics.map(function(t,i){return '<option value="'+i+'">'+t.name+'</option>';}).join('')+'</select><select id="il"></select></div><div id="iname" style="margin:6px 0 4px;font-weight:700;font-size:14px"></div>'+
  '<div class="r2" style="margin-top:8px"><select id="ik"><option value="s">نوع: جمله</option><option value="w">نوع: واژه</option></select><label class="btn3d alt" style="min-height:44px;padding:6px 14px">📂 فایل<input type="file" id="if" accept=".txt,.csv,.tsv,text/plain" hidden></label></div>'+
  '<textarea id="it" rows="8" dir="ltr" placeholder="Where is the gate? | گیت کجاست؟" style="margin-top:8px"></textarea>'+
  '<div class="acts"><button class="btn3d alt" id="ic" style="flex:1">بررسی</button><button class="btn3d" id="ia" style="flex:1">افزودن به برنامه</button></div><div id="ir" style="margin-top:10px;font-size:13px"></div>'+
  '<hr style="border:0;border-top:1px solid var(--border);margin:14px 0"><div class="muted" style="font-size:13px;margin-bottom:6px">ابزارها</div><div class="acts"><button class="mini" id="it1">قالب نمونه</button><button class="mini" id="it2">پرامپت برای هوش مصنوعی</button></div>'+
  '<div class="muted" style="font-size:13px;margin:12px 0 6px">انتشار دائمی برای همه (آپلود در گیت‌هاب)</div><div class="acts"><button class="mini" id="ie4" style="background:var(--primary);color:var(--primaryText)">همه افزوده‌ها در یک فایل (پیشنهادی)</button><button class="mini" id="ie1">فایل جمله‌های درس</button><button class="mini" id="ie2">فایل واژه‌های درس</button></div><div class="muted" style="font-size:12px;margin-top:8px">یک فایل کافی است: «همه افزوده‌ها در یک فایل» را بگیرید و در پوشه data/add گیت‌هاب آپلود کنید (هر تعداد جمله، برای هر تعداد درس). تا آپلود، افزوده‌ها فقط در همین مرورگرند.</div>'+(ghInfo()?'<div class="acts" style="margin-top:8px"><a class="mini" target="_blank" rel="noopener" href="'+ghUploadUrl('data/add')+'" style="text-decoration:none;background:var(--primary);color:var(--primaryText)">آپلود در گیت‌هاب (data/add)</a><a class="mini" target="_blank" rel="noopener" href="'+ghUploadUrl('data/s')+'" style="text-decoration:none">آپلود جمله‌ها در گیت‌هاب</a><a class="mini" target="_blank" rel="noopener" href="'+ghUploadUrl('data/w')+'" style="text-decoration:none">آپلود واژه‌ها</a></div>':'')+
  '<div class="acts" style="margin-top:12px"><button class="mini" id="id" style="background:#b3261e;color:#fff">حذف افزوده‌های این درس</button></div>';
  var cur=C.lessons[0],L=function(){return cur;},K_=function(){return $('#ik',el).value;};
  var existing=function(l){return DATA.filter(function(x){return x.lesson===l.code;}).map(function(x){return x.en.toLowerCase();});};
  function isBulk(){return /^\s*(##|@)\s*(?:lesson|درس|l)?\s*\d/im.test($('#it',el).value);}
  function checkBulk(){
    var G=parseBulkText($('#it',el).value,K_()),out=[],bad=0,tx=[];
    G.forEach(function(g){var l=C.lessons[g.no-1];if(!l)return;var seen={},dup=0,items=[];(g.kind==='s'?existing(l):(WORDS[l.code]||[]).map(function(w){return w.en.toLowerCase();})).forEach(function(e){seen[e]=1;});g.items.forEach(function(x){var k=x.en.toLowerCase();if(seen[k]){dup++;return;}seen[k]=1;items.push(x);});bad+=g.bad;out.push({l:l,kind:g.kind,items:items});tx.push('درس '+fa(l.no)+(g.kind==='w'?' (واژه)':'')+': '+fa(items.length)+' مورد'+(dup?' ('+fa(dup)+' تکراری)':''));});
    $('#ir',el).innerHTML='<b>فایل چنددرسی:</b> '+(out.length?tx.join(' · '):'عنوان معتبر پیدا نشد')+(bad?'<br><span style="color:#b3261e">'+fa(bad)+' خط ایراددار</span>':'')+(G.orphan?'<br><span style="color:#b3261e">'+fa(G.orphan)+' خط بالای اولین عنوان نادیده گرفته شد</span>':'');
    return out;
  }
  function check(){
    var l=L(),r=parseLines($('#it',el).value,K_()),seen={},dup=0,items=[];
    var ex=K_()==='s'?existing(l):[];ex.forEach(function(e){seen[e]=1;});
    r.ok.forEach(function(x){var k=x.en.toLowerCase();if(seen[k]){dup++;return;}seen[k]=1;items.push(x);});
    $('#ir',el).innerHTML='<b>'+fa(items.length)+' مورد معتبر</b>'+(dup?' · '+fa(dup)+' تکراری (حذف می‌شود)':'')+(r.bad.length?' · <span style="color:#b3261e">'+fa(r.bad.length)+' خط ایراددار</span><br>'+r.bad.slice(0,5).join('<br>'):'')+(items.length?'<br><span class="muted">نمونه: '+esc(items[0].en)+' ← '+esc(items[0].fa)+'</span>':'');
    return items;
  }
  $('#ic',el).onclick=function(){isBulk()?checkBulk():check();};
  $('#if',el).onchange=function(){var f=this.files[0];if(!f)return;var r=new FileReader();r.onload=function(){$('#it',el).value=r.result;isBulk()?checkBulk():check();};r.readAsText(f,'utf-8');};
  $('#ia',el).onclick=function(){
    var U=userData(),total=0;
    if(isBulk()){
      checkBulk().forEach(function(o){if(!o.items.length)return;U[o.kind][o.l.code]=(U[o.kind][o.l.code]||[]).concat(o.items);total+=o.items.length;});
    }else{
      var items=check(),l=L();if(items.length){var t=K_();U[t][l.code]=(U[t][l.code]||[]).concat(items);total=items.length;}
    }
    if(!total){alert('موردی برای افزودن نیست.');return;}
    Store.set(KU,U);alert(fa(total)+' مورد به برنامه اضافه شد. برنامه دوباره بارگذاری می‌شود.');location.reload();
  };
  $('#ie4',el).onclick=function(){
    var U=userData(),out=['# محتوای افزوده؛ این فایل را در پوشه data/add گیت‌هاب آپلود کنید.','# عنوان هر بخش: ## شماره‌درس  (برای واژه‌ها: ## شماره‌درس w)'],n=0;
    C.lessons.forEach(function(l){
      var a=U.s[l.code]||[],w=U.w[l.code]||[];
      if(a.length){out.push('','# '+l.name,'## '+l.no);a.forEach(function(x){out.push(x.en+' | '+x.fa);});n+=a.length;}
      if(w.length){out.push('','# '+l.name+' (واژه)','## '+l.no+' w');w.forEach(function(x){out.push(x.en+' | '+x.fa+' | '+(x.emoji||'🔤')+' | '+(x.pos||'n'));});n+=w.length;}
    });
    if(!n){alert('هنوز چیزی با این ابزار اضافه نکرده‌اید.');return;}
    var d=new Date(),z=function(k){return('0'+k).slice(-2);};dl('content-add-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'.txt',out.join('\n')+'\n','text/plain');
  };
  $('#id',el).onclick=function(){var l=L(),U=userData();if(!(U.s[l.code]||U.w[l.code])){alert('برای این درس چیزی افزوده نشده است.');return;}if(confirm('همه جمله‌ها و واژه‌های افزوده‌شده توسط شما برای این درس حذف شود؟ (محتوای اصلی برنامه حذف نمی‌شود)')){delete U.s[l.code];delete U.w[l.code];Store.set(KU,U);location.reload();}};
  $('#it1',el).onclick=function(){dl('قالب-افزودن-محتوا.txt','# هر خط یک مورد. خط‌هایی که با # شروع شوند نادیده گرفته می‌شوند.\n# جمله:  English | فارسی\nWhere is the check-in counter? | باجه تحویل بار کجاست؟\n# واژه:  English | فارسی | ایموجی | نوع (n,v,adj,adv,prep)\nluggage | چمدان | 🧳 | n\n','text/plain');};
  $('#it2',el).onclick=function(){
    var l=L(),k=K_()==='s',tx=k?'برای درس «'+l.name+'» از سفر «'+C.topics[l.t].name+'» دقیقاً ۱۰۰ جمله کاربردی و استاندارد انگلیسی (سطح مبتدی تا متوسط) با ترجمه فارسی روان و محاوره‌ای مودبانه بنویس. فقط خروجی بده، هر خط به این شکل:\nEnglish sentence | ترجمه فارسی\nبدون شماره‌گذاری، بدون توضیح، بدون تکرار، و هر جمله کوتاه (حداکثر ۱۲ کلمه).'
    :'برای درس «'+l.name+'» دقیقاً ۵۰ واژه پرکاربرد انگلیسی بنویس. فقط خروجی بده، هر خط به این شکل:\nenglish | معنی فارسی | یک ایموجی | نوع (n یا v یا adj یا adv یا prep)\nبدون شماره‌گذاری و بدون توضیح.';
    var ta=document.createElement('textarea');ta.value=tx;document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();
    if(navigator.clipboard)navigator.clipboard.writeText(tx).catch(function(){});
    $('#ir',el).innerHTML='<b>پرامپت کپی شد:</b><div class="muted" style="white-space:pre-wrap;margin-top:4px">'+esc(tx)+'</div>';
  };
  $('#ie1',el).onclick=function(){var l=L();dl(l.code+'_s.json',JSON.stringify({lesson:l.code,items:DATA.filter(function(x){return x.lesson===l.code;})},null,1));};
  $('#ie2',el).onclick=function(){var l=L();dl(l.code+'_w.json',JSON.stringify({lesson:l.code,items:(WORDS[l.code]||[]).concat(userWords(l.code,WORDS[l.code]))},null,1));};
  function setLesson(no,keepInput){
    no=Math.max(1,Math.min(C.lessons.length,no||1));cur=C.lessons[no-1];
    if(!keepInput)$('#in',el).value=no;
    $('#itp',el).value=cur.t;
    $('#il',el).innerHTML=C.lessons.filter(function(l){return l.t===cur.t;}).map(function(l){return '<option value="'+l.no+'"'+(l.no===cur.no?' selected':'')+'>'+fa(l.no)+'. '+l.name+'</option>';}).join('');
    $('#iname',el).textContent=cur.emoji+' درس '+fa(cur.no)+': '+cur.name+' — '+fa(cur.n)+' جمله، '+fa(cur.w)+' واژه';
  }
  $('#in',el).oninput=function(){var v=parseInt(this.value,10);if(v>=1&&v<=C.lessons.length)setLesson(v,true);};
  $('#itp',el).onchange=function(){var f=C.lessons.filter(function(l){return l.t===+$('#itp',el).value;})[0];setLesson(f.no);};
  $('#il',el).onchange=function(){setLesson(+$('#il',el).value);};
  var first=C.lessons.filter(function(l){return l.n<100;})[0]||C.lessons[0];setLesson(first.no);
};
