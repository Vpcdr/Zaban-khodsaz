/* eng3000 ver120Meta — content.js : بارگذاری خودکار و تحمل‌پذیر فایل‌های جمله/واژه از GitHub
   - کل فهرست فایل‌های مخزن با یک درخواست خوانده می‌شود؛ فایل درسی در data/s، data/w، data یا ریشه مخزن (حتی با نام l13.json یا l013_s.json) شناخته می‌شود
   - نوع فایل (جمله یا واژه): از پسوند _s/_w، یا پوشه، یا محتوا (وجود pos) تشخیص داده می‌شود
   - کش مرورگر دور زده می‌شود؛ قالب‌های ساده JSON/txt قابل‌قبول است */
SEC_TITLES.content='وضعیت و به‌روزرسانی محتوا';
var WORDS={},RES={},REMOTE=null,REMOTE_ERR='',BULK_NOTES=[];
function byIdAsc(a,b){return a.id-b.id;}
function okItem(x){return x&&typeof x.en==='string'&&typeof x.fa==='string'&&x.en.trim()&&x.fa.trim();}
function recount(){
  if(!window.CUR)return;var cnt={};DATA.forEach(function(x){cnt[x.lesson]=(cnt[x.lesson]||0)+1;});
  CUR.lessons.forEach(function(l){l.n=cnt[l.code]||0;l.w=(WORDS[l.code]||[]).length+(window.userWords?userWords(l.code,WORDS[l.code]).length:0);});
}
function ghInfo(){
  if(window.__gh)return window.__gh;
  var m=location.hostname.match(/^([^.]+)\.github\.io$/),seg=location.pathname.split('/')[1];
  return(m&&seg&&!/\.html?$/.test(seg))?{o:m[1],r:seg}:null;
}
function ghUploadUrl(dir){var g=ghInfo();return g?'https://github.com/'+g.o+'/'+g.r+'/upload/main/'+dir:'';}
var OKDIRS={'':2,'data':1,'data/s':0,'data/w':0,'data/add':0};
function classify(path){
  var i=path.lastIndexOf('/'),dir=i<0?'':path.slice(0,i),name=path.slice(i+1);
  if(!OKDIRS.hasOwnProperty(dir)||name.charAt(0)==='.')return null;
  var e=name.match(/\.(json|txt)$/i);if(!e)return null;
  var m=name.match(/^l(\d{1,3})(?:[_\- ]?(s|w))?(?=[^a-z0-9]|$)/i);
  if(!m||+m[1]<1||+m[1]>100){
    if(dir==='data/s'||dir==='data/w'||dir==='data/add'||/^(all|bulk|content|sentences?|words?|add|new)/i.test(name))return{path:path,dir:dir,kind:'bulk',ext:e[1].toLowerCase(),prio:OKDIRS[dir]};
    return null;
  }
  return{path:path,dir:dir,code:'l'+('00'+(+m[1])).slice(-3),kind:m[2]?m[2].toLowerCase():dir==='data/s'?'s':dir==='data/w'?'w':'auto',ext:e[1].toLowerCase(),prio:OKDIRS[dir]};
}
function treeFetch(g,ref){return fetch('https://api.github.com/repos/'+g.o+'/'+g.r+'/git/trees/'+ref+'?recursive=1',{headers:{'Accept':'application/vnd.github+json'}}).then(function(r){if(!r.ok)throw 'HTTP '+r.status;return r.json();});}
function listRemote(force){
  var g=ghInfo();if(!g){REMOTE_ERR='آدرس github.io نیست';return Promise.resolve(null);}
  var c=Store.get('eng3000_list2',null);
  if(!force&&c&&Date.now()-c.t<180000){REMOTE=c.v;return Promise.resolve(c.v);}
  var to=new Promise(function(res){setTimeout(function(){res('timeout');},3500);});
  return Promise.race([treeFetch(g,'HEAD').catch(function(){return treeFetch(g,'main');}),to]).then(function(j){
    if(j==='timeout')throw 'timeout';
    var v={files:[],bad:[]};
    (j.tree||[]).forEach(function(f){if(f.type!=='blob')return;var c=classify(f.path);if(!c)return;if(c.bad)v.bad.push(c.path);else{c.sha=f.sha;v.files.push(c);}});
    Store.set('eng3000_list2',{t:Date.now(),v:v});REMOTE=v;REMOTE_ERR='';return v;
  }).catch(function(e){REMOTE=null;REMOTE_ERR=String(e);return null;});
}
function readFile(f){
  return fetch(f.path+(f.sha?'?v='+f.sha:''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var rec={path:f.path,ext:f.ext,kind:f.kind,count:0,bad:0},arr;
    if(f.kind==='auto'&&f.ext==='txt'){var cols=t.split('\n').filter(function(l){return l.indexOf('|')>-1&&l.charAt(0)!=='#';}).map(function(l){return l.split('|').length;});f.kind=rec.kind=(cols.length&&cols.filter(function(n){return n>=4;}).length>cols.length/2)?'w':'s';}
    if(f.ext==='txt'){var p=parseLines(t,f.kind==='w'?'w':'s');arr=p.ok;rec.bad=p.bad.length;}
    else{try{var j=JSON.parse(t.replace(/^\uFEFF/,''));arr=Array.isArray(j)?j:(j&&j.items)||[];}catch(e){rec.err='فایل JSON خراب است: '+e.message;arr=[];}}
    if(f.kind==='auto')f.kind=rec.kind=arr.some(function(x){return x&&x.pos;})?'w':'s';
    return{f:f,rec:rec,arr:arr};
  },function(){return null;});
}
function readBulk(f){ /* فایل چنددرسی: عنوان «## 13» در txt یا فیلد lesson در JSON */
  return fetch(f.path+(f.sha?'?v='+f.sha:''),{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var groups={};
    function G(no,kind,ext){var k=no+kind;return groups[k]||(groups[k]={f:{kind:kind,prio:f.prio||0},rec:{path:f.path+' ← درس '+no,ext:f.ext,kind:kind,count:0,bad:0},arr:[]});}
    if(f.ext==='txt'){parseBulkText(t,f.dir==='data/w'?'w':'s').forEach(function(g){var o=G(g.no,g.kind);o.arr=o.arr.concat(g.items);o.rec.bad+=g.bad;});}
    else{
      var j;try{j=JSON.parse(t.replace(/^\uFEFF/,''));}catch(e){BULK_NOTES.push(f.path+': فایل JSON خراب است: '+e.message);return[];}
      function put(no,x){if(!no||!x)return;G(no,(x.pos||x.type==='w'||x.type==='word')?'w':'s').arr.push(x);}
      if(Array.isArray(j)||(j&&j.items))(Array.isArray(j)?j:j.items).forEach(function(x){put(lessonNo(x&&(x.lesson||x.l||x['درس'])),x);});
      else if(j&&typeof j==='object')Object.keys(j).forEach(function(k){if(Array.isArray(j[k]))j[k].forEach(function(x){put(lessonNo(k),x);});});
    }
    var list=Object.keys(groups).map(function(k){return groups[k];});
    if(!list.length)BULK_NOTES.push(f.path+': هیچ درسی در فایل شناسایی نشد (عنوان «## 13» یا فیلد lesson لازم است)');
    return list;
  },function(){return[];});
}
function probeLesson(l){ /* بدون فهرست GitHub: فقط data/s و data/w با نام استاندارد */
  function one(kind){var b='data/'+kind+'/'+l.code;return readFile({path:b+'.json',ext:'json',kind:kind,prio:0}).then(function(r){return r||readFile({path:b+'.txt',ext:'txt',kind:kind,prio:0});});}
  return one('s').then(function(rs){return((rs||l.w>0)?one('w'):Promise.resolve(null)).then(function(rw){return[rs,rw].filter(Boolean);});});
}
function ingest(code,results){
  var R=RES[code]||(RES[code]={s:null,w:null,files:[]});
  results.sort(function(a,b){return a.f.prio-b.f.prio;});
  results.forEach(function(r){
    var k=r.f.kind==='w'?'w':'s',cur=R[k]||(R[k]=[]),seen={};
    cur.forEach(function(x){if(x&&typeof x.en==='string')seen[x.en.trim().toLowerCase()]=1;});
    r.rec.count=r.arr.filter(okItem).length;r.rec.bad+=r.arr.length-r.rec.count;R.files.push(r.rec);
    r.arr.forEach(function(x){if(okItem(x)){var e=x.en.trim().toLowerCase();if(seen[e])return;seen[e]=1;}cur.push(x);});
  });
}
function rebuild(){
  var c=window.CUR,used={},out=[];WORDS={};
  c.lessons.forEach(function(l){
    var R=RES[l.code];if(!R)return;var col=(c.topics[l.t]||{}).color||'#0b7285';
    if(R.s)R.s.forEach(function(x,i){
      if(!okItem(x))return;
      var id=(typeof x.id==='number'&&x.id>0&&!used[x.id])?x.id:0;
      if(!id){id=200000+l.no*1000+i+1;while(used[id])id++;}
      used[id]=1;out.push({id:id,en:x.en.trim(),fa:x.fa.trim(),emoji:x.emoji||l.emoji,topic:l.t,lesson:l.code,category:l.name,color:col});
    });
    if(R.w){var wu={},ws=[];R.w.forEach(function(x,i){
      if(!okItem(x))return;
      var id=(typeof x.id==='number'&&x.id>0&&!wu[x.id])?x.id:0;
      if(!id){id=i+1;while(wu[id])id++;}
      wu[id]=1;ws.push({id:id,en:x.en.trim(),fa:x.fa.trim(),emoji:x.emoji||'🔤',pos:x.pos||'n'});
    });WORDS[l.code]=ws;}
  });
  DATA=out.sort(byIdAsc);window._uApplied=false;
  if(window.applyUser)applyUser();if(window.dedupeUser)dedupeUser();recount();
}
function saveHave(c){var h={};c.lessons.forEach(function(l){if(RES[l.code]&&RES[l.code].s&&RES[l.code].s.length)h[l.code]=1;});Store.set('eng3000_have',h);}
function probeRest(rest){
  var t=+localStorage.getItem('eng3000_probe_t')||0;if(Date.now()-t<300000)return;
  localStorage.setItem('eng3000_probe_t',String(Date.now()));
  var before=Object.keys(RES).length;
  Promise.all(rest.map(function(l){return probeLesson(l).then(function(rs){if(rs.length)ingest(l.code,rs);});})).then(function(){
    if(Object.keys(RES).length>before){rebuild();saveHave(CUR);if(['home','learn','learnlist','progress'].indexOf(current)>-1)render(current);}
  });
}
function loadData(cb){
  Promise.all([fetch('data/curriculum.json',{cache:'no-cache'}).then(function(r){return r.json();}),listRemote()]).then(function(a){
    var c=a[0],rl=a[1],jobs=[],rest=[];CUR=c;window.CUR=c;
    if(rl){
      var by={};rl.files.forEach(function(f){if(f.kind==='bulk'){jobs.push(readBulk(f).then(function(list){list.forEach(function(g){ingest('l'+('00'+g.rec.path.split('درس ')[1]).slice(-3),[g]);});}));return;}(by[f.code]=by[f.code]||[]).push(f);});
      c.lessons.forEach(function(l){var fs=by[l.code];if(fs)jobs.push(Promise.all(fs.map(readFile)).then(function(rs){rs=rs.filter(Boolean);if(rs.length)ingest(l.code,rs);}));});
    }else{
      var have=Store.get('eng3000_have',{});
      ['txt','json'].forEach(function(e){jobs.push(readBulk({path:'data/add/all.'+e,ext:e,dir:'data/add',prio:0}).then(function(list){list.forEach(function(g){ingest('l'+('00'+g.rec.path.split('درس ')[1]).slice(-3),[g]);});}));});
      c.lessons.forEach(function(l){if(l.n>0||have[l.code])jobs.push(probeLesson(l).then(function(rs){if(rs.length)ingest(l.code,rs);}));else rest.push(l);});
    }
    return Promise.all(jobs).then(function(){rebuild();saveHave(c);cb();if(rest.length)probeRest(rest);});
  }).catch(function(e){console.error(e);if(window.CUR){try{rebuild();}catch(x){}}cb();});
}
Sections.content=function(el){
  var C=window.CUR||{lessons:[]},tw=0;for(var k in WORDS)tw+=WORDS[k].length;
  var rows=C.lessons.filter(function(l){return RES[l.code]&&RES[l.code].files.length;}).map(function(l){
    return '<div class="card" style="margin:0 0 8px;padding:8px 12px;font-size:12px"><b>'+fa(l.no)+'. '+esc(l.name)+'</b> — '+fa(l.n)+' جمله، '+fa(l.w)+' واژه'+RES[l.code].files.map(function(r){return '<br><span dir="ltr">'+esc(r.path)+'</span> ← '+(r.kind==='w'?'واژه':'جمله')+' '+fa(r.count)+(r.bad?' <span style="color:#b3261e">⚠ '+fa(r.bad)+' ردیف نامعتبر</span>':'')+(r.err?' <span style="color:#b3261e">'+esc(r.err)+'</span>':'');}).join('')+'</div>';}).join('');
  var warn=BULK_NOTES.length?'<div class="card" style="margin:0 0 8px;border-color:#b3261e;font-size:12px"><b style="color:#b3261e">هشدار فایل‌های چنددرسی:</b><br>'+BULK_NOTES.map(esc).join('<br>')+'</div>':'';
  warn+=(REMOTE&&REMOTE.bad.length)?'<div class="card" style="margin:0 0 8px;border-color:#b3261e;font-size:12px"><b style="color:#b3261e">فایل‌هایی با نام نامعتبر (دیده نشد):</b><br><span dir="ltr">'+REMOTE.bad.map(esc).join('<br>')+'</span><br>نام درست: <span dir="ltr">l013.json</span> (شماره درس ۱ تا ۱۰۰)</div>':'';
  el.innerHTML='<p style="margin:0 0 6px">کل محتوای فعلی: <b>'+fa(DATA.length)+'</b> جمله · <b>'+fa(tw)+'</b> واژه</p><p class="muted" style="font-size:12px;margin:0 0 10px">فهرست گیت‌هاب: '+(REMOTE?'دریافت شد ✓ ('+fa(REMOTE.files.length)+' فایل درسی در data یا ریشه مخزن)':'در دسترس نیست ('+esc(REMOTE_ERR||'—')+') — فقط data/s و data/w جست‌وجو می‌شود')+'</p>'+warn+
  '<button class="btn3d" id="cr" style="width:100%;margin-bottom:12px">بررسی دوباره از گیت‌هاب</button>'+(rows||'<p class="muted">فایلی پیدا نشد.</p>')+
  '<p class="muted" style="font-size:12px">ساده‌ترین راه: یک فایل (هر نام) در <span dir="ltr">data/add</span> با عنوان‌های <span dir="ltr">## 13</span> (جمله) و <span dir="ltr">## 13 w</span> (واژه). یا مسیر استاندارد: <span dir="ltr">data/s/l013.json</span> (جمله) و <span dir="ltr">data/w/l013.json</span> (واژه). فایل‌هایی با نام <span dir="ltr">l013_s.json</span> / <span dir="ltr">l013_w.json</span> در هر پوشه (data یا ریشه مخزن) هم شناخته می‌شوند.</p>';
  el.querySelector('#cr').onclick=function(){['eng3000_list2','eng3000_have','eng3000_probe_t'].forEach(function(k){localStorage.removeItem(k);});location.reload();};
};
