/* eng3000 ver118Meta — content.js : بارگذاری خودکار و هوشمند فایل‌های جمله/واژه از GitHub
   - فهرست فایل‌های data/s و data/w از GitHub خوانده می‌شود (هر فایل جدید خودکار شناخته می‌شود)
   - بدون دسترسی به فهرست: جست‌وجوی مستقیم فایل‌ها هر ۵ دقیقه
   - قالب‌های قابل‌قبول: JSON (آرایه یا {items}) با حداقل en و fa، یا txt با خط‌های «English | فارسی»
   - کش مرورگر دور زده می‌شود تا فایل تازه‌آپلودشده فوراً دیده شود */
SEC_TITLES.content='وضعیت و به‌روزرسانی محتوا';
var WORDS={},LOADINFO={},RES={},REMOTE=null,REMOTE_ERR='';
function byIdAsc(a,b){return a.id-b.id;}
function recount(){
  if(!window.CUR)return;var cnt={};DATA.forEach(function(x){cnt[x.lesson]=(cnt[x.lesson]||0)+1;});
  CUR.lessons.forEach(function(l){l.n=cnt[l.code]||0;l.w=(WORDS[l.code]||[]).length+(window.userWords?userWords(l.code,WORDS[l.code]).length:0);});
}
function ghInfo(){
  if(window.__gh)return window.__gh;
  var m=location.hostname.match(/^([^.]+)\.github\.io$/),seg=location.pathname.split('/')[1];
  return(m&&seg&&!/\.html?$/.test(seg))?{o:m[1],r:seg}:null;
}
function listRemote(force){
  var g=ghInfo();if(!g){REMOTE_ERR='آدرس github.io نیست';return Promise.resolve(null);}
  var c=Store.get('eng3000_list',null);
  if(!force&&c&&Date.now()-c.t<120000){REMOTE=c.v;return Promise.resolve(c.v);}
  function ls(dir){return fetch('https://api.github.com/repos/'+g.o+'/'+g.r+'/contents/data'+dir,{headers:{'Accept':'application/vnd.github+json'}}).then(function(r){if(!r.ok)throw 'HTTP '+r.status;return r.json();});}
  var timeout=new Promise(function(res){setTimeout(function(){res('timeout');},3000);});
  return Promise.race([Promise.all([ls('/s'),ls('/w'),ls('')]),timeout]).then(function(a){
    if(a==='timeout')throw 'timeout';
    var v={s:{},w:{},bad:[],stray:[]},re=/^(l\d{3})\.(json|txt)$/;
    function scan(arr,k,dir){arr.forEach(function(f){if(f.type!=='file'||f.name.charAt(0)==='.')return;var m=f.name.match(re);if(m)v[k][m[1]]={ext:m[2],sha:f.sha};else v.bad.push('data/'+dir+'/'+f.name);});}
    scan(a[0],'s','s');scan(a[1],'w','w');
    a[2].forEach(function(f){if(f.type==='file'&&re.test(f.name))v.stray.push('data/'+f.name);});
    Store.set('eng3000_list',{t:Date.now(),v:v});REMOTE=v;REMOTE_ERR='';return v;
  }).catch(function(e){REMOTE=null;REMOTE_ERR=String(e);return null;});
}
function readFile(kind,l,ext,v){
  var url='data/'+kind+'/'+l.code+'.'+ext+(v?'?v='+v:'');
  return fetch(url,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(t){
    var inf=(LOADINFO[l.code]=LOADINFO[l.code]||{}),rec=inf[kind]={ext:ext,count:0,bad:0},arr;
    if(ext==='txt'){var p=parseLines(t,kind);arr=p.ok;rec.parseBad=p.bad.length;}
    else{try{var j=JSON.parse(t.replace(/^\uFEFF/,''));arr=Array.isArray(j)?j:(j&&j.items)||[];}catch(e){rec.err='فایل JSON خراب است: '+e.message;return[];}}
    return arr;
  },function(){return null;});
}
function loadLesson(l,rl){
  var hs=rl&&rl.s[l.code],hw=rl&&rl.w[l.code];
  var sp=hs?readFile('s',l,hs.ext,hs.sha):rl?Promise.resolve(null):readFile('s',l,'json').then(function(r){return r!==null?r:readFile('s',l,'txt');});
  return sp.then(function(sr){
    var wp=hw?readFile('w',l,hw.ext,hw.sha):rl?Promise.resolve(null):(sr!==null||l.w>0)?readFile('w',l,'json').then(function(r){return r!==null?r:readFile('w',l,'txt');}):Promise.resolve(null);
    return wp.then(function(wr){if(sr!==null||wr!==null)RES[l.code]={s:sr,w:wr};});
  });
}
function rebuild(){ /* ساخت DATA و WORDS از فایل‌ها: پذیرش قالب‌های ساده، شناسه‌های تکراری/ناقص خودکار اصلاح می‌شود */
  var c=window.CUR,used={},out=[];WORDS={};
  c.lessons.forEach(function(l){
    var r=RES[l.code];if(!r)return;var inf=(LOADINFO[l.code]=LOADINFO[l.code]||{}),col=(c.topics[l.t]||{}).color||'#0b7285';
    var ok=function(x){return x&&typeof x.en==='string'&&typeof x.fa==='string'&&x.en.trim()&&x.fa.trim();};
    if(r.s){var bad=0,cnt=0;
      r.s.forEach(function(x,i){
        if(!ok(x)){bad++;return;}
        var id=(typeof x.id==='number'&&x.id>0&&!used[x.id])?x.id:0;
        if(!id){id=200000+l.no*1000+i+1;while(used[id])id++;}
        used[id]=1;cnt++;
        out.push({id:id,en:x.en.trim(),fa:x.fa.trim(),emoji:x.emoji||l.emoji,topic:l.t,lesson:l.code,category:l.name,color:col});
      });
      inf.s=inf.s||{};inf.s.count=cnt;inf.s.bad=bad+(inf.s.parseBad||0);
    }
    if(r.w){var wu={},ws=[],wb=0;
      r.w.forEach(function(x,i){
        if(!ok(x)){wb++;return;}
        var id=(typeof x.id==='number'&&x.id>0&&!wu[x.id])?x.id:0;
        if(!id){id=i+1;while(wu[id])id++;}
        wu[id]=1;ws.push({id:id,en:x.en.trim(),fa:x.fa.trim(),emoji:x.emoji||'🔤',pos:x.pos||'n'});
      });
      WORDS[l.code]=ws;inf.w=inf.w||{};inf.w.count=ws.length;inf.w.bad=wb+(inf.w.parseBad||0);
    }
  });
  DATA=out.sort(byIdAsc);window._uApplied=false;
  if(window.applyUser)applyUser();if(window.dedupeUser)dedupeUser();recount();
}
function probeRest(rest){ /* بدون فهرست GitHub: هر ۵ دقیقه یک بار بقیه فایل‌ها در پس‌زمینه جست‌وجو می‌شود */
  var t=+localStorage.getItem('eng3000_probe_t')||0;if(Date.now()-t<300000)return;
  localStorage.setItem('eng3000_probe_t',String(Date.now()));
  var before=Object.keys(RES).length;
  Promise.all(rest.map(function(l){return loadLesson(l,null);})).then(function(){
    if(Object.keys(RES).length>before){
      rebuild();var h={};CUR.lessons.forEach(function(l){if(RES[l.code]&&RES[l.code].s&&RES[l.code].s.length)h[l.code]=1;});Store.set('eng3000_have',h);
      if(['home','learn','learnlist','progress'].indexOf(current)>-1)render(current);
    }
  });
}
function loadData(cb){
  Promise.all([fetch('data/curriculum.json',{cache:'no-cache'}).then(function(r){return r.json();}),listRemote()]).then(function(a){
    var c=a[0],rl=a[1];CUR=c;window.CUR=c;
    var have=Store.get('eng3000_have',{});
    var cand=c.lessons.filter(function(l){return rl?(rl.s[l.code]||rl.w[l.code]):(l.n>0||have[l.code]);});
    var rest=rl?[]:c.lessons.filter(function(l){return cand.indexOf(l)<0;});
    return Promise.all(cand.map(function(l){return loadLesson(l,rl);})).then(function(){
      rebuild();var h={};c.lessons.forEach(function(l){if(RES[l.code]&&RES[l.code].s&&RES[l.code].s.length)h[l.code]=1;});Store.set('eng3000_have',h);
      cb();if(rest.length)probeRest(rest);
    });
  }).catch(function(e){console.error(e);if(window.CUR){try{rebuild();}catch(x){}}cb();});
}
Sections.content=function(el){
  var C=window.CUR||{lessons:[]},rows=C.lessons.filter(function(l){return LOADINFO[l.code]&&(LOADINFO[l.code].s||LOADINFO[l.code].w);}).map(function(l){
    var i=LOADINFO[l.code],s=i.s,w=i.w,t='<b>'+fa(l.no)+'. '+esc(l.name)+'</b><br>';
    t+=s?'جمله: '+fa(s.count||0)+' ('+s.ext+')'+(s.bad?' <span style="color:#b3261e">⚠ '+fa(s.bad)+' ردیف نامعتبر</span>':'')+(s.err?' <span style="color:#b3261e">'+esc(s.err)+'</span>':''):'جمله: —';
    t+=' · '+(w?'واژه: '+fa(w.count||0)+' ('+w.ext+')'+(w.bad?' <span style="color:#b3261e">⚠ '+fa(w.bad)+' ردیف نامعتبر</span>':'')+(w.err?' <span style="color:#b3261e">'+esc(w.err)+'</span>':''):'واژه: —');
    return '<div class="card" style="margin:0 0 8px;padding:8px 12px;font-size:12px">'+t+'</div>';}).join('');
  var warn='';
  if(REMOTE){
    if(REMOTE.bad.length)warn+='<div class="card" style="margin:0 0 8px;border-color:#b3261e;font-size:12px"><b style="color:#b3261e">فایل‌هایی با نام نامعتبر (نادیده گرفته شد):</b><br><span dir="ltr">'+REMOTE.bad.map(esc).join('<br>')+'</span><br>نام درست: <span dir="ltr">lXXX.json</span> یا <span dir="ltr">lXXX.txt</span> (XXX سه‌رقمی، مثل l013) داخل data/s یا data/w</div>';
    if(REMOTE.stray.length)warn+='<div class="card" style="margin:0 0 8px;border-color:#b3261e;font-size:12px"><b style="color:#b3261e">فایل در پوشه اشتباه:</b><br><span dir="ltr">'+REMOTE.stray.map(esc).join('<br>')+'</span><br>جمله‌ها باید در data/s و واژه‌ها در data/w باشند.</div>';
  }
  var tw=0;for(var k in WORDS)tw+=WORDS[k].length;
  el.innerHTML='<p style="margin:0 0 6px">کل محتوای فعلی: <b>'+fa(DATA.length)+'</b> جمله · <b>'+fa(tw)+'</b> واژه</p><p class="muted" style="font-size:12px;margin:0 0 10px">فهرست گیت‌هاب: '+(REMOTE?'دریافت شد ✓ (فایل‌های جدید خودکار شناخته می‌شوند)':'در دسترس نیست ('+esc(REMOTE_ERR||'—')+') — فایل‌ها مستقیم جست‌وجو می‌شوند')+'</p>'+warn+
  '<button class="btn3d" id="cr" style="width:100%;margin-bottom:12px">بررسی دوباره از گیت‌هاب</button>'+(rows||'<p class="muted">فایلی پیدا نشد.</p>')+
  '<p class="muted" style="font-size:12px">قالب فایل جمله: <span dir="ltr">data/s/l013.json</span> به شکل <span dir="ltr">[{"en":"...","fa":"..."}]</span> یا فایل متنی <span dir="ltr">l013.txt</span> با خط‌های <span dir="ltr">English | فارسی</span></p>';
  el.querySelector('#cr').onclick=function(){['eng3000_list','eng3000_have','eng3000_probe_t'].forEach(function(k){localStorage.removeItem(k);});location.reload();};
};
