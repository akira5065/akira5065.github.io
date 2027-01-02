// 頭：スクロールしたら白い帯に
var hd=document.getElementById('hd'),tt=document.getElementById('totop');
function onScroll(){var y=window.scrollY;hd.classList.toggle('solid',y>40||window.innerWidth<=980);tt.classList.toggle('show',y>900)}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);onScroll();

// メニュー（スマホ）
var mb=document.getElementById('menuBtn'),gn=document.getElementById('gnav');
mb.addEventListener('click',function(){var o=gn.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
gn.addEventListener('click',function(e){if(e.target.tagName==='A'){gn.classList.remove('open');mb.setAttribute('aria-expanded',false)}});

// 出てくる動き
(function(){
  var els=document.querySelectorAll('.rv-up,#dist');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('shown','on')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('shown','on');io.unobserve(en.target)}})},{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(e,i){e.style.transitionDelay=(i%3)*0.08+'s';io.observe(e)});
})();

// 公共工事：8件を超える行は「すべて表示」で出す
var pw=document.getElementById('pw');
if(pw){
var rows=[].slice.call(pw.tBodies[0].rows),more=document.getElementById('pwMore'),cnt=document.getElementById('pwCount'),cur='all';
function draw(){
  var n=0;
  rows.forEach(function(r){
    var hit=cur==='all'||r.dataset.k===cur;
    r.hidden=!hit; r.classList.remove('extra');
    if(hit){n++; if(n>8) r.classList.add('extra');}
  });
  cnt.textContent=n+'件';
  more.hidden=!(n>8&&pw.classList.contains('collapsed'));
  more.textContent='すべて表示する（'+n+'件）';
}
document.querySelectorAll('.pw-tools button').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.pw-tools button').forEach(function(x){x.classList.remove('on')});
    b.classList.add('on'); cur=b.dataset.k; draw();
  });
});
more.addEventListener('click',function(){pw.classList.remove('collapsed');draw()});
draw();
}

// 移した見出しへのリンク（ほかの頁・動画の概要欄・お知らせなど）を、移した先へ送る
(function(){
  var moved={'ask-top':'tech.html','innovation':'tech.html','ask-software':'tech.html#ask-software','ask-sekisan':'tech.html#ask-sekisan','genba-photo':'tech.html#genba-photo','septic-quote':'index.html#contact','gallery':'jisseki.html#works','features':'jigyou.html#reasons','services':'jigyou.html#services','reasons':'jigyou.html#reasons','flow':'jigyou.html#flow','area':'jigyou.html#area','faq':'jigyou.html#faq','works':'jisseki.html#works','public':'jisseki.html#public','equipment':'jisseki.html#equipment','company':'kaisha.html#company','recruit':'kaisha.html#recruit','movie':'kaisha.html#movie','trouble':'jigyou.html#trouble'};
  function go(){var h=location.hash.slice(1);if(moved[h]&&!document.getElementById(h))location.replace(moved[h])}
  go();window.addEventListener('hashchange',go);
})();

// 動画：CMと会社紹介を切り替える
var mv=document.getElementById('mv'),vItems=document.querySelectorAll('button.v-item'),mvBox=mv&&mv.parentNode;
function ytFrame(id,title){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1';f.title=title;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;return f}
function ytLog(title,id){try{window.dataLayer=window.dataLayer||[];(function(){window.dataLayer.push(arguments);})('event',id==='TKNPSZbKtYc'?'douga_sekisan_kenkyu':id==='x6bu-4b_eh4'?'douga_namae_no_imi':id==='OaEXRos67PI'?'douga_arai_cad':id==='aH0FPA_zbw0'?'douga_honkan_cad':id==='B9KCCBb1cIk'?'douga_shinsei_zumen':'douga_cm_intelli',{video_title:title});}catch(e){}}
function mvClear(){[].forEach.call(mvBox.querySelectorAll('iframe,.yt-cover'),function(n){n.parentNode.removeChild(n)})}
function mvYt(id,title){mv.pause();mv.hidden=true;mvClear();mvBox.appendChild(ytFrame(id,title));ytLog(title,id)}
var mvCover=document.getElementById('mvYt');
if(mvCover)mvCover.addEventListener('click',function(){mvYt(mvCover.dataset.yt,mvCover.dataset.title)});
vItems.forEach(function(b){b.addEventListener('click',function(){
  vItems.forEach(function(x){x.classList.toggle('on',x===b)});
  if(b.dataset.yt){mvYt(b.dataset.yt,b.querySelector('b').textContent);return}
  mvClear();mv.hidden=false;
  if(mv.currentSrc.indexOf(b.dataset.src)<0){mv.poster=b.dataset.poster;mv.src=b.dataset.src;}
  var p=mv.play();if(p&&p.catch)p.catch(function(){});
})});

// CMの入れ替え：2つのCMを1週間おきに表紙（1画面目の「CMを見る」・動画の欄の先頭）に出す
// 週の替わり目は月曜0時（日本時間）。2026-12-14（月）からの週を0として、偶数の週＝新しいCM、奇数の週＝前のCM
var CMS=[
  {yt:'y0HcMpmDoto',title:'CM「暮らしの足元を、作り、守る。」',len:'65秒',poster:'img/cm_intelli_poster.jpg'},
  {src:'arai_cm_v5.mp4',title:'CM「水を識り、まちを支える。」',len:'32秒',poster:'arai_cm_v2_poster.jpg'}
];
var cmWeek=Math.floor((Date.now()-Date.UTC(2026,11,13,15))/604800000);
var cmNow=CMS[((cmWeek%CMS.length)+CMS.length)%CMS.length];

// CMの窓（1画面目の「CMを見る」）
var md=document.getElementById('cmModal'),cv=document.getElementById('cmVideo');
function openCM(){md.classList.add('open');document.body.style.overflow='hidden';cv.innerHTML='';
  if(cmNow.yt){cv.appendChild(ytFrame(cmNow.yt,cmNow.title));ytLog(cmNow.title);return}
  var v=document.createElement('video');v.controls=true;v.playsInline=true;v.poster=cmNow.poster;v.src=cmNow.src;cv.appendChild(v);
  var p=v.play();if(p&&p.catch)p.catch(function(){})}
function closeCM(){md.classList.remove('open');document.body.style.overflow='';cv.innerHTML=''}
if(md)(function(){
  if(md.id)md.setAttribute('aria-label',cmNow.title);
  md.querySelector('.cap').textContent=cmNow.title+'（'+cmNow.len+'）';
  document.querySelectorAll('[data-open="cm"] span').forEach(function(s){
    s.textContent=cmNow.title+'を見る';var sm=document.createElement('small');sm.textContent=cmNow.len+'・音が出ます';s.appendChild(sm)});
  if(cmNow.yt||!mv)return; // 書いてある形（新しいCMが先頭）のまま
  // 動画の欄：前のCMを先頭にして選んだ形にし、表紙をその動画に替える
  var first=null;vItems.forEach(function(b){if(b.dataset.src===cmNow.src)first=b});
  if(first){first.parentNode.insertBefore(first,first.parentNode.firstElementChild);vItems.forEach(function(x){x.classList.toggle('on',x===first)})}
  mvClear();mv.poster=cmNow.poster;mv.hidden=false;
})();
document.querySelectorAll('[data-open="cm"]').forEach(function(b){b.addEventListener('click',openCM)});
if(md)md.addEventListener('click',function(e){if(e.target===md||e.target.classList.contains('x'))closeCM()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&md&&md.classList.contains('open'))closeCM()});

// フォーム：メールアプリを開く
var cf=document.getElementById('cform');
if(cf)cf.addEventListener('submit',function(e){
  e.preventDefault();
  var f=e.target, t='【ホームページから】'+f.kind.value+'のご相談';
  var b='お名前：'+f.name.value+'\n電話：'+f.tel.value+'\nメール：'+f.mail.value+'\n住所：'+f.addr.value+'\n種類：'+f.kind.value+'\n\n'+f.body.value;
  location.href='mailto:akira50655065@gmail.com?subject='+encodeURIComponent(t)+'&body='+encodeURIComponent(b);
});
