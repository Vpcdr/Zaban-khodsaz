/* eng3000 ver120Meta — lock.js : قفل ورود، تنظیمات رمز، فراموشی رمز (رمز مادر) و ریست برنامه
   توجه: چون برنامه روی GitHub Pages و کاملاً سمت کاربر اجرا می‌شود، این قفل فقط مانع ورود معمولی به رابط برنامه است و امنیت واقعی (سروری) نیست. */
SEC_TITLES.lock='قفل و رمز';SEC_TITLES.reset='ریست برنامه';
var sha256=(function(){
  var K=[],H0=[],p=[],n=2,c,i;
  while(p.length<64){for(c=2;c*c<=n;c++)if(n%c===0)break;if(c*c>n)p.push(n);n++;}
  for(i=0;i<64;i++)K.push(Math.floor((Math.cbrt(p[i])%1)*4294967296)|0);
  for(i=0;i<8;i++)H0.push(Math.floor((Math.sqrt(p[i])%1)*4294967296)|0);
  function ror(x,k){return(x>>>k)|(x<<(32-k));}
  return function(str){
    var s=unescape(encodeURIComponent(str)),L=s.length,m=[],w=new Array(64),H=H0.slice(),N=(((L+8)>>6)+1)*16,j,o,t;
    for(i=0;i<N;i++)m[i]=0;
    for(i=0;i<L;i++)m[i>>2]|=s.charCodeAt(i)<<(24-(i%4)*8);
    m[L>>2]|=0x80<<(24-(L%4)*8);m[N-1]=L*8;
    for(o=0;o<N;o+=16){
      for(j=0;j<16;j++)w[j]=m[o+j];
      for(j=16;j<64;j++){var s0=ror(w[j-15],7)^ror(w[j-15],18)^(w[j-15]>>>3),s1=ror(w[j-2],17)^ror(w[j-2],19)^(w[j-2]>>>10);w[j]=(w[j-16]+s0+w[j-7]+s1)|0;}
      var a=H[0],b=H[1],cc=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for(j=0;j<64;j++){var S1=ror(e,6)^ror(e,11)^ror(e,25),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[j]+w[j])|0,S0=ror(a,2)^ror(a,13)^ror(a,22),mj=(a&b)^(a&cc)^(b&cc),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=cc;cc=b;b=a;a=(t1+t2)|0;}
      H[0]=(H[0]+a)|0;H[1]=(H[1]+b)|0;H[2]=(H[2]+cc)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0;
    }
    var r='';for(i=0;i<8;i++){t=(H[i]>>>0).toString(16);r+='00000000'.slice(t.length)+t;}return r;
  };
})();
function kdf(pw,salt){var h=sha256(salt+':'+pw);for(var i=0;i<5000;i++)h=sha256(h+salt);return h;}
(function(){
  var DEF={u:'vpcdrad',s:'393ca920eb83',h:'d40194a7d4a4305af01e1e6486a6da24f6e14a3be92e3679109a7978be39e8ce'},MST={s:'d0b2559454b7',h:'c1789b3d4fc3fa4f46b49066b7a5cc678626a64dc4559d31995985a0069de731'},KC='eng3000_cred',KA='eng3000_auth_until',KF='eng3000_fail';
  var cred=function(){try{var c=JSON.parse(localStorage.getItem(KC)||'null');if(c&&c.u&&c.s&&c.h)return c;}catch(e){}return DEF;};
  var check=function(u,p){var c=cred();return u.trim().toLowerCase()===c.u.toLowerCase()&&kdf(p,c.s)===c.h;};
  var checkPass=function(p){var c=cred();return kdf(p,c.s)===c.h;};
  var dg=function(t){return String(t).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d];});};
  var authed=function(){if(sessionStorage.getItem('eng3000_auth')==='1')return true;return(+localStorage.getItem(KA)||0)>Date.now();};
  function ui(){
    if(document.getElementById('lockov'))return;
    var st=document.createElement('style');st.textContent='#lockov{position:fixed;inset:0;z-index:5000;background:var(--bg);color:var(--cardText);display:flex;align-items:center;justify-content:center;padding:18px;font-family:Vazirmatn,Tahoma,sans-serif}#lockov .box{width:100%;max-width:380px;background:var(--card);border:1px solid var(--border);border-radius:24px;padding:22px;box-shadow:0 8px 30px rgba(0,0,0,.25)}#lockov h2{margin:0 0 4px;font-size:21px}#lockov input[type=text],#lockov input[type=password]{width:100%;margin-top:10px;padding:13px;border:1px solid var(--border);border-radius:12px;background:var(--bg);color:var(--cardText);font:16px inherit;box-sizing:border-box;direction:ltr;text-align:left}#lockov .row{display:flex;align-items:center;gap:8px;margin-top:12px;font-size:13px}#lockov .msg{min-height:20px;margin-top:10px;font-size:13px;color:#d33}#lockov a{color:var(--primary);font-size:13px;cursor:pointer;text-decoration:underline}';document.head.appendChild(st);
    var d=document.createElement('div');d.id='lockov';d.setAttribute('dir','rtl');
    d.innerHTML='<div class="box"><div style="text-align:center;margin-bottom:8px"><img src="assets/logo-abstract.png" alt="" style="height:92px;width:auto"></div><div id="lv1"><h2>ورود به برنامه</h2><div class="muted" style="font-size:13px;color:var(--muted)">نام کاربری و رمز را وارد کنید</div><input id="lu" type="text" placeholder="نام کاربری" autocomplete="username" autocapitalize="off"><input id="lp" type="password" placeholder="رمز عبور" autocomplete="current-password"><label class="row"><input type="checkbox" id="lr"> مرا ۳۰ روز به خاطر بسپار</label><div class="msg" id="lm"></div><button class="btn3d" id="lb" style="width:100%">ورود</button><div style="margin-top:12px;text-align:center"><a id="lf">فراموشی رمز</a></div></div><div id="lv2" style="display:none"><h2>فراموشی رمز</h2><div style="font-size:13px;color:var(--muted)">رمز مادر (مستر ادمین) را وارد کنید تا نام کاربری و رمز به حالت اولیه برگردد.</div><input id="lmp" type="password" placeholder="رمز مادر" autocomplete="off"><div class="msg" id="lm2"></div><button class="btn3d" id="lb2" style="width:100%">بازگرداندن به حالت اولیه</button><div style="margin-top:12px;text-align:center"><a id="lc">بازگشت به ورود</a></div></div></div>';
    document.body.appendChild(d);document.documentElement.style.overflow='hidden';
    var $$=function(i){return document.getElementById(i);};
    function login(){
      var f={n:0,t:0};try{f=JSON.parse(localStorage.getItem(KF)||'{"n":0,"t":0}');}catch(e){}
      if(f.t>Date.now()){$$('lm').textContent='تلاش ناموفق زیاد بود؛ '+dg(Math.ceil((f.t-Date.now())/1000))+' ثانیه صبر کنید.';return;}
      $$('lm').textContent='در حال بررسی…';
      setTimeout(function(){
        if(check($$('lu').value,$$('lp').value)){
          localStorage.removeItem(KF);sessionStorage.setItem('eng3000_auth','1');
          if($$('lr').checked)localStorage.setItem(KA,String(Date.now()+30*864e5));
          d.remove();document.documentElement.style.overflow='';
        }else{f.n++;if(f.n>=5){f.t=Date.now()+30000;f.n=0;}localStorage.setItem(KF,JSON.stringify(f));$$('lm').textContent='نام کاربری یا رمز اشتباه است.';}
      },30);
    }
    $$('lb').onclick=login;$$('lp').onkeydown=function(e){if(e.key==='Enter')login();};
    $$('lf').onclick=function(){$$('lv1').style.display='none';$$('lv2').style.display='';};
    $$('lc').onclick=function(){$$('lv2').style.display='none';$$('lv1').style.display='';};
    $$('lb2').onclick=function(){
      $$('lm2').style.color='#d33';$$('lm2').textContent='در حال بررسی…';
      setTimeout(function(){
        if(kdf($$('lmp').value,MST.s)===MST.h){localStorage.removeItem(KC);localStorage.removeItem(KF);$$('lmp').value='';$$('lm2').style.color='#1e7b4f';$$('lm2').textContent='نام کاربری و رمز به حالت اولیه برگشت. حالا وارد شوید.';setTimeout(function(){$$('lc').onclick();},1200);}
        else $$('lm2').textContent='رمز مادر اشتباه است.';
      },30);
    };
  }
  if(!authed()){if(document.body)ui();else document.addEventListener('DOMContentLoaded',ui);}

  Sections.lock=function(el){
    var c=cred();
    el.innerHTML='<p class="muted" style="font-size:13px">برای تغییر نام کاربری یا رمز، رمز فعلی لازم است.</p><input id="lo" type="password" placeholder="رمز فعلی" autocomplete="off"><input id="ln" type="text" placeholder="نام کاربری جدید" value="'+c.u.replace(/"/g,'')+'" autocapitalize="off" style="margin-top:8px"><input id="lp1" type="password" placeholder="رمز جدید (حداقل ۴ کاراکتر)" autocomplete="new-password" style="margin-top:8px"><input id="lp2" type="password" placeholder="تکرار رمز جدید" autocomplete="new-password" style="margin-top:8px"><div id="lms" style="margin:10px 0;font-size:13px;min-height:18px"></div><button class="btn3d" id="ls1" style="width:100%">ذخیره نام کاربری و رمز</button><button class="btn3d alt" id="ls2" style="width:100%;margin-top:10px">بازگرداندن به نام کاربری و رمز اولیه</button><button class="btn3d alt" id="ls3" style="width:100%;margin-top:10px">خروج و قفل کردن برنامه</button>';
    var msg=function(t,ok){var m=el.querySelector('#lms');m.style.color=ok?'#1e7b4f':'#d33';m.textContent=t;};
    el.querySelector('#ls1').onclick=function(){
      var u=el.querySelector('#ln').value.trim(),p1=el.querySelector('#lp1').value,p2=el.querySelector('#lp2').value;
      if(!checkPass(el.querySelector('#lo').value))return msg('رمز فعلی درست نیست.');
      if(!u)return msg('نام کاربری را وارد کنید.');
      if(p1.length<4)return msg('رمز جدید حداقل ۴ کاراکتر باشد.');
      if(p1!==p2)return msg('تکرار رمز با رمز جدید یکی نیست.');
      var s=Math.random().toString(36).slice(2,10)+Date.now().toString(36);
      localStorage.setItem(KC,JSON.stringify({u:u,s:s,h:kdf(p1,s)}));msg('ذخیره شد.',true);
    };
    el.querySelector('#ls2').onclick=function(){if(!checkPass(el.querySelector('#lo').value))return msg('رمز فعلی درست نیست.');localStorage.removeItem(KC);msg('به نام کاربری و رمز اولیه برگشت.',true);};
    el.querySelector('#ls3').onclick=function(){sessionStorage.removeItem('eng3000_auth');localStorage.removeItem(KA);location.reload();};
  };

  Sections.reset=function(el){
    el.innerHTML='<div class="card" style="margin:0 0 10px"><b>ریست پیشرفت یادگیری</b><p class="muted" style="font-size:13px">یادگرفته‌ها، پکیج‌های مطالعه‌شده، نمره آزمون‌ها، مرور SRS، امتیاز و زنجیره پاک می‌شود و برنامه از درس اول شروع می‌کند. یادداشت‌ها، آلارم‌ها، علاقمندی‌ها، محتوای افزوده‌شده و پروفایل می‌ماند.</p><button class="btn3d" id="r1" style="width:100%">ریست پیشرفت</button></div><div class="card" style="margin:0"><b>بازنشانی کامل (حالت روز اول)</b><p class="muted" style="font-size:13px">همه داده‌های برنامه در این مرورگر پاک می‌شود، از جمله یادداشت‌ها، آلارم‌ها، محتوای افزوده‌شده، تم، پروفایل و پذیرش قوانین. فقط نام کاربری و رمز قفل می‌ماند. پیش از پاک‌سازی، یک فایل پشتیبان خودکار دانلود می‌شود.</p><button class="btn3d" id="r2" style="width:100%;background:#b3261e;color:#fff">بازنشانی کامل</button></div>';
    function ask(){return (prompt('برای تأیید، کلمه «ریست» را بنویسید:')||'').trim()==='ریست';}
    el.querySelector('#r1').onclick=function(){
      if(!ask())return;
      ['learned','wlearned','studied','exams','srs','xp','streak','daily','nav','ht','focus'].forEach(function(k){localStorage.removeItem('eng3000_'+k);});
      alert('پیشرفت ریست شد؛ برنامه از درس اول شروع می‌کند.');location.reload();
    };
    el.querySelector('#r2').onclick=function(){
      if(!ask())return;
      try{var a=document.createElement('a');a.href=URL.createObjectURL(backupBlob());a.download=backupName();document.body.appendChild(a);a.click();a.remove();}catch(e){}
      var keep={eng3000_cred:1,eng3000_auth_until:1,eng3000_fail:1},del=[];
      for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('eng3000_')===0&&!keep[k])del.push(k);}
      del.forEach(function(k){localStorage.removeItem(k);});
      alert('برنامه به حالت روز اول برگشت.');location.href='index.html';
    };
  };
})();
