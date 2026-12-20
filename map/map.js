/* Dokodemo Nihongo: kanji and word map, drawn as a train map. One line = one kind of relation, one station = one word. No libraries. */
(function(){
var d=document,B=d.body,K,DD,X,IX={},CO={},AL={},WI={},AN={},VP={},SY={},HM={},XN={},ready=null,P=window.DKP,AP=P.app,RT=AP?P.root:'/'; /* the app uses this file too: P.app = true, see dokodemojapanese.github.io */
var T=P.T,M=P.M,H=P.H;
var LN={ /* mark, colour, my, ja, en */
W:['語','#E3262B','ဒီခန်းဂျီးသုံးတဲ့ စကားလုံး','この漢字のことば','Words with this kanji'],
F:['語','#E3262B','ခန်းဂျီးတူ စကားလုံး','同じ漢字のことば','Words that share a kanji'],
K:['漢','#1F3A68','ဒီစကားလုံးထဲက ခန်းဂျီး','使っている漢字','Kanji in this word'],
P:['部','#1F3A68','အစိတ်အပိုင်း','部品','Parts'],
C:['含','#1B7F5C','ဒီအပိုင်းပါတဲ့ ခန်းဂျီး','この部品がある漢字','Kanji that contain it'],
A:['反','#C2185B','ဆန့်ကျင်ဘက်','反対のことば','Opposites'],
S:['類','#0E7C86','အဓိပ္ပာယ်ဆင်','似た意味','Similar meaning'],
V:['対','#B85C00','ကြိယာအတွဲ (自・他)','自動詞・他動詞','Verb pair (自・他)'],
L:['似','#B85C00','ပုံဆင်တဲ့ ခန်းဂျီး','形が似ている漢字','Look-alikes'],
O:['音','#6B4FB3','အသံတူ ခန်းဂျီး','同じ音の仲間','Same sound family'],
H:['同','#6B4FB3','အသံတူ စကားလုံး','同じ読み','Same reading'],
G:['句','#4D6B00','တွဲသုံး စကားစု','よく使う形','Phrases']};
var ORD=['K','P','A','S','V','W','F','G','C','L','O','H'];
function hira(s){return String(s||'').replace(/[ァ-ヶ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-96)})}
function isK(s){return s.length===1&&/[\u2e80-\u2fdf\u3400-\u9fff]/.test(s)}
var BD=/[死殺刑屍姦]|性交|売春|自殺|処女|童貞|精液|中絶|強姦|陰/,PHR=/を|[一-龯ぁ-んァ-ヶー](が|に|で|へ|と)([一-龯ァ-ヶ]|する|なる|ある|いる|つく|かかる|かける|つける|いい|はいる|でる)/;
function get(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
function load(){return ready||(ready=Promise.all([get(RT+'kanji.json'),get(RT+'dict.json'),get(RT+'map/map.json?v=1')]).then(function(a){K=a[0];DD=a[1].d;X=a[2];
 DD.forEach(function(w,i){var k=w[0];if(!k)return;var o=IX[k];if(o===undefined||(!DD[o][1]&&w[1]))IX[k]=i;});
 X.x.forEach(function(x){if(IX[x[0]]===undefined)XN[x[0]]=x});
 DD.forEach(function(w,i){if(IX[w[0]]!==i||!w[2]||w[0].length>9||BD.test(w[0])||/အမည်|burm|ဗမာ/i.test(w[2]+w[3])||/[（(〜～・\/]|.ます$/.test(w[0]))return;var u={};
  for(var j=0;j<w[0].length;j++){var c=w[0][j];if(!u[c]&&/[一-龯]/.test(c)&&w[1]){u[c]=1;(WI[c]=WI[c]||[]).push(i)}}
  if(w[4]&&!w[5]&&w[1]&&/[一-龯]/.test(w[0])){var r=hira(w[1]);(HM[r]=HM[r]||[]).push(i)}});
 for(var c in X.p)if((K[c]||[])[6]){var s=(X.a[c]||'')+X.p[c];for(var j=0;j<s.length;j++){var o=CO[s[j]]=CO[s[j]]||[];if(o.indexOf(c)<0)o.push(c)}}
 for(var k in CO)CO[k].sort(function(a,b){return K[b][6]-K[a][6]||K[a][0]-K[b][0]});
 var pr=function(o,l){l.forEach(function(p){var a=p[0],b=p[1],f=function(x,y){var k=x;(o[k]=o[k]||[]);if(o[k].indexOf(y)<0)o[k].push(y)};f(a,b);f(b,a)})};pr(AN,X.an);pr(VP,X.vp);pr(SY,X.sy);
}).catch(function(e){ready=null;throw e}))}
function kn(c){var k=K[c],v=X.v[c];if(!k&&!v){var b=IX[c];if(b===undefined)return CO[c]?{t:'k',k:c,r:'',m:'အစိတ်အပိုင်း',e:'part',lv:0}:null}
 if(v)return {t:'k',k:c,r:v[1]||'',m:v[2],e:v[3],lv:0,b:v[0]};
 if(!k)return wn(c);var r=k[2]&&k[2].split('・').filter(function(x){return x[0]!=='-'})[0]||k[1].split('・')[0]||'';return {t:'k',k:c,r:r.replace(/[-.]/g,''),m:k[3],e:k[4],lv:k[6],on:k[1],kun:k[2],n:k[0]}}
function wn(s){var a=String(s).split('|'),k=a[0],i=IX[k],x=XN[k],w;
 if(a[1]){for(var j=0;j<DD.length;j++)if(DD[j][0]===k&&DD[j][1]===a[1]){w=DD[j];break}}
 if(!w)w=x||(i===undefined?null:DD[i]);if(!w)return null;return {t:'w',k:k,r:w[1]||'',m:w[2],e:w[3]||'',lv:x?0:w[4],id:a[1]?s:k}}
function node(s){s=String(s||'').trim();if(!s)return null;return isK(s)?kn(s)||wn(s):wn(s)}
function cl(s){var a=String(s||''),b=a.replace(/\s*[（(][^)）]*[)）]\s*/g,' ').trim();return (b||a).split(/\s*[၊;,\/]\s*/)[0]}
var sc=function(i){var w=DD[i];return (6-(w[4]||-2))*10+Math.max(0,w[0].length-2)*3+(PHR.test(w[0])?5:0)+(/^[一二三四五六七八九十百千何]./.test(w[0])&&w[0]!=='一番'&&w[0]!=='一緒'?15:0)};
function rel(n){var o={},k=n.k,put=function(c,l){var u={};u[k]=1;l=l.filter(function(x){if(!x||u[x.id||x.k])return false;u[x.id||x.k]=1;return true});if(l.length)o[c]=l};
 var ws=function(l){return l.map(function(i){return wn(DD[i][0])})};
 if(n.t==='k'){var w=(WI[k]||[]).slice().sort(function(a,b){return sc(a)-sc(b)}),s=function(x){return x.split('').map(kn)};
  put('W',ws(w.filter(function(i){return !PHR.test(DD[i][0])}).slice(0,40)));put('G',ws(w.filter(function(i){return PHR.test(DD[i][0])}).slice(0,20)));
  put('P',s(X.p[k]||''));put('C',s((CO[k]||[]).slice(0,60).join('')));put('L',s(X.l[k]||''));put('O',s(X.h[k]||''))}
 else{var ks=[],c;for(var j=0;j<k.length;j++)if(/[一-龯]/.test(k[j])&&ks.indexOf(k[j])<0)ks.push(k[j]);put('K',ks.map(kn));
  var same=[],has=[];ks.forEach(function(c){(WI[c]||[]).forEach(function(i){var x=DD[i][0];if(x===k||x.length<2)return;if(k.length>1&&x.indexOf(k)>-1)has.push(i);else if(!PHR.test(x)&&same.indexOf(i)<0)same.push(i)})});
  var by=function(a,b){return sc(a)-sc(b)},h1=k.charAt(0);has=has.filter(function(x,i){return has.indexOf(x)===i}).sort(by);
  same.sort(function(a,b){var p=DD[a][0][0]===h1?0:8,q=DD[b][0][0]===h1?0:8;return sc(a)+p-sc(b)-q});
  put('F',ws(has.filter(function(i){return !PHR.test(DD[i][0])}).concat(same).slice(0,24)));put('G',ws(has.filter(function(i){return PHR.test(DD[i][0])}).slice(0,20)));
  if(n.r)put('H',ws((HM[hira(n.r)]||[]).filter(function(i){return DD[i][0]!==k}).slice(0,10)))}
 var z=n.id||k;put('A',(AN[z]||[]).map(node));put('S',(SY[z]||[]).map(node));put('V',(VP[z]||[]).map(node));return o}
/* study pool of one level, in a fixed order, for quizzes and lessons */
function pool(L){return {k:Object.keys(K).filter(function(c){return K[c][6]===L&&K[c][3]&&K[c][4]}).map(kn),w:DD.filter(function(w,i){return w[4]===L&&!w[5]&&w[2]&&w[3]&&IX[w[0]]===i&&w[0].length<8&&!PHR.test(w[0])&&!BD.test(w[0])&&!/[（(〜～・\/ 　]|.ます$/.test(w[0])&&!/.の[^人子方]|[一-龯]い[一-龯]|な[一-龯]|[一-龯][っん]だ?た[一-龯]/.test(w[0])&&(!/^[一二三四五六七八九十百千万]/.test(w[0])||/^(一緒|一番|一人|二人|十分|一度|一生|一般|一部|一瞬|一応|一方|三角|四角|七夕|八百屋|四季|一体|一致|一流|一定|一切|一層|一昨日|一昨年|万一)/.test(w[0]))&&!/burm|ဗမာ|အမည်/i.test(w[2]+w[3])}).map(function(w){return {t:'w',k:w[0],r:w[1]||'',m:w[2],e:w[3],lv:L}}).map(function(x){var h=7,s=x.k;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return [(x.m.length>44?2e4:0)+(/[一-龯]/.test(s)?0:3e3)+h,x]}).sort(function(a,b){return a[0]-b[0]||(a[1].k<b[1].k?-1:1)}).map(function(x){return x[1]})}}
/* what every colour means: [my, ja, en] */
var XP={W:['ဒီခန်းဂျီးကို သုံးထားတဲ့ စကားလုံးတွေ။','この漢字を使ったことば。','Words written with this kanji.'],
F:['ခန်းဂျီးတစ်လုံး တူနေတဲ့ တခြားစကားလုံးတွေ။ အဓိပ္ပာယ် ဆက်နွှယ်တတ်ပါတယ်။','同じ漢字が入っている別のことば。意味もつながっていることが多いです。','Other words that share a kanji. Their meanings are often related.'],
K:['ဒီစကားလုံးကို ရေးဖို့ သုံးထားတဲ့ ခန်းဂျီး တစ်လုံးချင်း။','このことばを作っている漢字ひとつひとつ。','The single kanji that make up this word.'],
P:['ခန်းဂျီးကို ခွဲလိုက်ရင် ရတဲ့ အစိတ်အပိုင်းငယ်တွေ။','漢字を分けたときの小さな部品。','The smaller pieces inside the kanji.'],
C:['ဒီစာလုံးကို အစိတ်အပိုင်းအဖြစ် သုံးထားတဲ့ ခန်းဂျီးတွေ။','この字が部品として入っている漢字。','Kanji that use this one as a piece.'],
A:['အဓိပ္ပာယ် ပြောင်းပြန် စကားလုံး။','意味が反対のことば。','Words with the opposite meaning.'],
S:['အဓိပ္ပာယ် နီးစပ်တဲ့ စကားလုံး။ အမြဲ အစားထိုးသုံးလို့ မရပါ။','意味が近いことば。いつも置きかえられるわけではありません。','Words close in meaning, not always interchangeable.'],
V:['အလိုလို ဖြစ်တာ (自動詞) နဲ့ တစ်ယောက်ယောက်က လုပ်တာ (他動詞) အတွဲ။','「自然に〜なる」自動詞と「だれかが〜する」他動詞のペア。','A pair: it happens by itself (自動詞) and someone does it (他動詞).'],
L:['ပုံဆင်လို့ မှားတတ်တဲ့ ခန်းဂျီး။ သေချာ ခွဲကြည့်ပါ။','形が似ていて間違えやすい漢字。よく見比べましょう。','Kanji that look alike and are easy to mix up.'],
O:['အသံပေးတဲ့ အပိုင်း တူလို့ 音 အသံ တူတဲ့ ခန်းဂျီးတွေ။','音を表す部品が同じで、音読みも同じ漢字。','Kanji with the same sound part and the same on reading.'],
H:['အသံထွက် တူပေမဲ့ အဓိပ္ပာယ် မတူတဲ့ စကားလုံး။','読みは同じで意味が違うことば。','Words that sound the same but mean something else.'],
G:['တွဲပြီး သုံးလေ့ရှိတဲ့ စကားစု။ တစ်ခါတည်း မှတ်ထားရင် ပြောရ လွယ်ပါတယ်။','よくいっしょに使う形。まるごと覚えると便利です。','Common phrases. Learn them as one piece.']};
/* ---------- drawing ---------- */
function lines(r,o){return ORD.filter(function(c){return r[c]&&r[c].length&&!(o.off&&o.off[c])}).map(function(c){var l=r[c].filter(function(x){return !o.lv||(x.lv&&x.lv>=o.lv)}),m=(o.more||{})[(o.key||'')+c]||o.max;if(!l.length)return null;var s=l.length>m?l.slice(0,m-1):l;var q=r[c].n||l.length;return {c:c,n:s,x:q-s.length,all:q}}).filter(Boolean)}
function rp(p,r){ /* rounded path through right-angle points */
 var s='M'+p[0],i;for(i=1;i<p.length-1;i++){var a=p[i-1],b=p[i],c=p[i+1],l1=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),l2=Math.abs(c[0]-b[0])+Math.abs(c[1]-b[1]),q=Math.min(r,l1/2,l2/2);if(q<1){s+='L'+b;continue}
  s+='L'+[b[0]+Math.sign(a[0]-b[0])*q,b[1]+Math.sign(a[1]-b[1])*q]+'L'+[b[0]+Math.sign(c[0]-b[0])*q,b[1]+Math.sign(c[1]-b[1])*q]}
 return s+'L'+p[p.length-1]}
function draw(el,blocks,o){var W=Math.max(280,Math.floor(o.w||el.clientWidth)),wide=W>=670,ph=o.mini?68:72,gy=20,th=30,hub=wide?(W<860?58:68):54,S=[],N=[],y=0,pos={},ci=0;
 blocks.forEach(function(b,bi){var ls=lines(b.rel,{off:o.off,lv:o.lv,more:o.more,key:b.n.k+':',max:o.max||7});if(o.nl)ls=ls.slice(0,o.nl);b.ls=ls;
  var sd=wide&&ls.length>1?[[],[]]:[ls],nb=function(l,p){return Math.ceil((l.n.length+(l.x?1:0))/p)},gut,per,pw,x0,cx,cy,hs=[];
  if(wide){gut=36+Math.ceil(ls.length/2)*9;var room=W/2-hub-gut-16;per=Math.max(1,Math.floor((room+10)/(W<860?100:112)));pw=Math.min(138,(room-(per-1)*10)/per);if(sd.length===2){var a=[0,0];ls.forEach(function(l){var s=a[0]<=a[1]?0:1;sd[s].push(l);a[s]+=nb(l,per)*(ph+gy)+th})}else{sd=[ls,[]]}}
  else{gut=14+ls.length*7;per=W<330?2:3;if(W>=520)per=4;pw=(W-gut-18-(per-1)*8)/per}
  var rh=function(a){return a.reduce(function(s,l){return s+th+nb(l,per)*(ph+gy)},0)};
  if(wide){var h=Math.max(rh(sd[0]),rh(sd[1]),hub*2+10);cx=W/2;cy=y+h/2;hs=[cy-rh(sd[0])/2,cy-rh(sd[1])/2];b.h=h}
  else{cx=W/2;cy=y+hub+2;hs=[y+hub*2+16];b.h=hub*2+16+rh(sd[0])}
  b.c=b.from&&pos[b.from]?pos[b.from].c:'#1F3A68';if(b.from){var f=pos[b.from];if(f){var rt=wide?f.x>=W/2:true,ex=rt?W-5-(ci%3)*4:5+(ci%3)*4,my=f.y+ph/2+gy/2-1;ci++;S.push('<path class="m-tr" style="stroke:'+b.c+'" d="'+rp([[f.x,f.y],[f.x,my],[ex,my],[ex,y-22],[cx,y-22],[cx,cy]],9)+'"/>')}}
  sd.forEach(function(a,si){var yy=hs[si],m=a.length,dir=si===0&&wide?-1:1;a.forEach(function(l,j){var C=LN[l.c],n=l.n.length+(l.x?1:0),rows=nb(l,per),ry=yy+th+ph/2,pts=[],gx,e;
    if(wide){e=cy+(j-(m-1)/2)*9;var up=ry<e,k=up?j:m-1-j;gx=cx+dir*(hub+14+k*9);if(!up&&Math.abs(ry-e)<1)gx=cx+dir*(hub+14);x0=cx+dir*(hub+gut);pts=[[cx,e],[gx,e],[gx,ry]]}
    else{e=cy+((m-1)/2-j)*7;gx=11+(m-1-j)*7;x0=gut+4;pts=[[cx,e],[gx,e],[gx,ry]]}
    var q=wide?dir:1,at=function(i){var r=Math.floor(i/per),c=i%per;if(r%2)c=per-1-c;return [x0+q*(c*(pw+(wide?10:8))+pw/2),ry+r*(ph+gy)]};
    for(var i=0;i<n;i++){var p=at(i),z=pts[pts.length-1];if(z[0]!==p[0]&&z[1]!==p[1])pts.push([p[0],z[1]]);pts.push(p)}
    pts=pts.filter(function(p,i){return i===0||p[0]!==pts[i-1][0]||p[1]!==pts[i-1][1]});
    S.push('<path class="m-ln" pathLength="1" style="stroke:'+C[1]+';animation-delay:'+(bi===blocks.length-1?j*70+si*35:0)+'ms" d="'+rp(pts,13)+'"/>');
    var lx=wide&&dir<0?'right:'+(W-x0)+'px':'left:'+x0+'px';
    N.push((o.mini?'<div':'<button type="button" data-xp="'+l.c+'"')+' class="m-lb" style="'+lx+';top:'+(yy+1)+'px;--c:'+C[1]+'"><i lang="ja">'+C[0]+'</i><span>'+T(C[2],C[3],C[4])+'</span><b>'+l.all+'</b>'+(o.mini?'</div>':'<u aria-hidden="true">?</u></button>'));
    l.n.forEach(function(x,i){var p=at(i),id=x.id||x.k,op=o.open&&o.open[id],rv=o.mini?null:P.rv.get(x.t,x.k);if(!pos[id])pos[id]={x:p[0],y:p[1],c:C[1]};
      N.push('<div class="m-st'+(x.t==='k'?' k':'')+(o.sel===id?' on':'')+(rv?' rv':'')+'" style="left:'+(p[0]-pw/2)+'px;top:'+(p[1]-ph/2)+'px;width:'+pw+'px;height:'+ph+'px;--c:'+C[1]+'"><button type="button" class="m-go" data-id="'+H(id)+'"><b lang="ja"'+(x.k.length>4?' style="font-size:'+Math.max(12.5,(pw-22)/x.k.length).toFixed(1)+'px"':'')+'>'+H(x.k)+'</b>'+(x.r&&x.r!==x.k?'<i lang="ja" class="fu-r">'+H(x.r)+'</i>':'')+'<small>'+H(cl(M(x.m,x.e)))+'</small></button>'+(o.mini?'':'<button type="button" class="m-pl'+(op?' op':'')+'" data-pl="'+H(id)+'" aria-label="'+(op?T('ပိတ်','閉じる','Close'):T('ဆက်ဖွင့်','広げる','Open more'))+' '+H(x.k)+'"></button>')+'</div>')});
    if(l.x){var p2=at(l.n.length);N.push('<button type="button" class="m-mr" data-mr="'+H(b.n.k+':'+l.c)+'" data-c="'+l.c+'" style="left:'+(p2[0]-pw/2)+'px;top:'+(p2[1]-ph/2)+'px;width:'+pw+'px;height:'+ph+'px;--c:'+C[1]+'">+'+l.x+'</button>')}
    yy+=th+rows*(ph+gy)})});
  pos[b.n.id||b.n.k]=pos[b.n.id||b.n.k]||{x:cx,y:cy};
  var big=b.n.k.length,fs=big===1?(hub*.84):Math.min(hub*.52,(hub*1.6)/big);
  N.push('<button type="button" class="m-hb'+(bi?' sub':'')+'" data-id="'+H(b.n.id||b.n.k)+'" style="left:'+(cx-hub)+'px;top:'+(cy-hub)+'px;width:'+hub*2+'px;height:'+hub*2+'px;--c:'+b.c+'"><b lang="ja" style="font-size:'+fs.toFixed(1)+'px">'+H(b.n.k)+'</b>'+(b.n.r&&b.n.r!==b.n.k?'<i lang="ja" class="fu-r">'+H(b.n.r)+'</i>':'')+'<small>'+H(cl(M(b.n.m,b.n.e)))+'</small></button>');
  b.y=y;y+=b.h+(bi<blocks.length-1?48:6)});
 var fl=S.filter(function(s){return s.indexOf('m-ln')>0})[0],pt=fl&&fl.match(/ d="([^"]+)"/);
 el.innerHTML='<div class="m-w" style="width:'+W+'px;height:'+Math.round(y)+'px"><svg width="'+W+'" height="'+Math.round(y)+'" aria-hidden="true">'+S.filter(function(s){return s.indexOf('m-tr')>0}).join('')+S.filter(function(s){return s.indexOf('m-ln')>0}).join('')+(pt&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'<g><rect x="-13" y="-6" width="26" height="12" rx="5" fill="#fff" stroke="#14223D" stroke-width="2.4"/><path d="M-6 -3v5M0 -3v5M6 -3v5" stroke="#E3262B" stroke-width="2.6"/><animateMotion dur="9s" begin="0s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;0" keyTimes="0;.5;1" calcMode="linear" path="'+pt[1]+'"/></g>':'')+'</svg>'+N.join('')+'</div>';
 return {w:W,h:y,pos:pos}}
window.DKM={pool:pool,XP:XP,load:load,node:node,rel:rel,draw:draw,LN:LN,ORD:ORD,lines:lines,hira:hira,cl:cl,isK:isK,find:find,kn:function(c){return K[c]},x:function(){return X}};
/* ---------- search: kanji, kana, romaji, Myanmar, English ---------- */
var RO=null;function kana(s){if(!RO){RO={};'a あ i い u う e え o お ka か ki き ku く ke け ko こ sa さ shi し si し su す se せ so そ ta た chi ち ti ち tsu つ tu つ te て to と na な ni に nu ぬ ne ね no の ha は hi ひ fu ふ hu ふ he へ ho ほ ma ま mi み mu む me め mo も ya や yu ゆ yo よ ra ら ri り ru る re れ ro ろ wa わ wo を ga が gi ぎ gu ぐ ge げ go ご za ざ ji じ zi じ zu ず ze ぜ zo ぞ da だ de で do ど ba ば bi び bu ぶ be べ bo ぼ pa ぱ pi ぴ pu ぷ pe ぺ po ぽ sha しゃ shu しゅ sho しょ cha ちゃ chu ちゅ cho ちょ ja じゃ ju じゅ jo じょ'.split(' ').forEach(function(x,i,a){if(i%2===0)RO[x]=a[i+1]});'k き g ぎ n に h ひ b び p ぴ m み r り'.split(' ').forEach(function(x,i,a){if(i%2===0){RO[x+'ya']=a[i+1]+'ゃ';RO[x+'yu']=a[i+1]+'ゅ';RO[x+'yo']=a[i+1]+'ょ'}})}
 var o='',i=0;s=s.toLowerCase().replace(/ō/g,'ou').replace(/ū/g,'uu').replace(/[^a-z']/g,'');while(i<s.length){var c=s[i];if(c==="'"){i++;continue}if(c===s[i+1]&&!/[aeioun]/.test(c)||c==='t'&&s[i+1]==='c'){o+='っ';i++;continue}var h=0;for(var l=3;l>0;l--){var p=s.substr(i,l);if(RO[p]){o+=RO[p];i+=l;h=1;break}}if(h)continue;if(c==='n'||c==='m'){o+='ん';i++;continue}return ''}return o}
function find(q,n){q=q.trim();if(!q)return [];var lat=/^[a-z' \-ōū]+$/i.test(q),ql=q.toLowerCase(),h=hira(q),r=lat?kana(q):'',o=[],re=lat?new RegExp('(^|[^a-z])'+ql.replace(/[^a-z ]/g,'')+'($|[^a-z])'):null;
 if(isK(q)&&node(q))return [node(q)].concat(rel(node(q)).W||[]).slice(0,n);
 for(var i=0;i<DD.length;i++){var w=DD[i];if(IX[w[0]]!==i||w[0].length>8)continue;var s=0,y=hira(w[1]||w[0]);
  if(w[0]===q||y===h||r&&y===r)s=1;else if(!lat&&(w[0].indexOf(q)===0||y.indexOf(h)===0)||r.length>1&&y.indexOf(r)===0)s=3;
  if(lat&&w[3]){var e=w[3].toLowerCase();if(e===ql||e==='to '+ql||e.split(/, |; /).indexOf(ql)>-1||e.split(/, |; /).indexOf('to '+ql)>-1)s=s?Math.min(s,1.5):1.5;else if(!s&&re.test(e))s=4}
  if(!s&&!lat&&w[2]){if(w[2]===q||cl(w[2])===q)s=1.5;else if(w[2].indexOf(q)===0)s=2.5;else if(q.length>1&&w[2].indexOf(q)>-1)s=4}
  if(s)o.push([s*20+(6-(w[4]||-2))*2+w[0].length+(w[5]?25:0),w[0]])}
 o.sort(function(a,b){return a[0]-b[0]});return o.slice(0,n).map(function(x){return node(x[1])}).filter(Boolean)}

/* ---------- the map page ---------- */
var pg=d.getElementById('mp');if(!pg)return;
var $=function(i){return d.getElementById(i)},cur=null,bl=[],off={},lvl=0,more={},sel='',hist=[],list=false,z=1,tx=0,ty=0,dim=null,fs=false,LT=0,LID='';
var TRY=['日','上','手','上げる','食べる','高い','開く','ကျောင်း','mountain','mizu'];
function ic(p){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
function shell(){pg.innerHTML='<form class="m-q" id="mqf" role="search"><label class="m-sr" for="mq">'+T('ခန်းဂျီး (သို့) စကားလုံး','漢字・ことば','Kanji or word')+'</label><input id="mq" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="'+T('山၊ たべる၊ taberu၊ တောင်…','山・たべる・mountain…','山, taberu, mountain…')+'"><button class="m-bt r" type="submit">'+T('ပြပါ','表示','Show')+'</button><div id="msgx" class="m-sg" hidden></div></form>'
 +'<div class="m-try"><span>'+T('စမ်းကြည့်ရန်','ためす','Try')+'</span>'+TRY.map(function(x){return '<button type="button" data-q="'+x+'">'+x+'</button>'}).join('')+'</div>'
 +'<div class="m-bar"><div id="mch" class="m-ch"></div><div class="m-tl"><label class="m-sr" for="mlv">JLPT</label><select id="mlv"><option value="0">'+T('အဆင့်အားလုံး','全レベル','All levels')+'</option>'+[5,4,3,2].map(function(n){return '<option value="'+n+'">'+(n===5?T('N5 သာ','N5だけ','N5 only'):T('N5 – N'+n,'N5〜N'+n,'N5 to N'+n))+'</option>'}).join('')+'</select><button type="button" class="m-bt" id="mls"></button></div></div>'
 +'<div class="m-gr"><div class="m-bx" id="mbx"><div class="m-vp" id="mvp"><div id="mcv"></div></div><div class="m-zm"><button type="button" class="m-lq" data-xp="all">🎨 '+T('အရောင် အဓိပ္ပာယ်','色の意味','Colours')+'</button><button type="button" data-z="in" aria-label="'+T('ချဲ့','拡大','Zoom in')+'">'+ic('<path d="M12 5v14M5 12h14"/>')+'</button><button type="button" data-z="out" aria-label="'+T('ချုံ့','縮小','Zoom out')+'">'+ic('<path d="M5 12h14"/>')+'</button><button type="button" data-z="fit" aria-label="'+T('အပြည့်ပြ','全体','Fit')+'">'+ic('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>')+'</button><button type="button" data-z="full" aria-label="'+T('မျက်နှာပြင်အပြည့်','全画面','Full screen')+'">'+ic('<path d="M14 10l6-6M15 4h5v5M10 14l-6 6M9 20H4v-5"/>')+'</button></div>'
 +'<div class="m-ft"><p id="mct"></p><div><button type="button" class="m-bt" id="mly">＋ '+T('နောက်တစ်ဆင့် ဖွင့်','もう一段ひらく','Open one more layer')+'</button><button type="button" class="m-bt" id="mcl">'+T('အားလုံး ပြန်ပိတ်','閉じる','Collapse')+'</button></div></div></div><aside class="m-pn" id="mpn" aria-live="polite"></aside></div>'
 +'<div class="m-hs" id="mhs"></div><section class="m-lg" id="mlgx"></section><div class="m-sh" id="msh" hidden><div role="dialog" aria-modal="true" aria-label="'+T('အရောင် အဓိပ္ပာယ်','色の意味','Colours')+'" tabindex="-1"></div></div>'}
function lgr(c){var C=LN[c],ex='';bl.some(function(b){var x=b.rel[c]&&b.rel[c][0];if(x)ex='<span class="x" lang="ja">'+H(b.n.k)+' <s></s> '+H(x.k)+'</span>';return x});return '<li style="--c:'+C[1]+'"'+(ex?'':' class="no"')+'><i lang="ja">'+C[0]+'</i><div><b>'+T(C[2],C[3],C[4])+'</b><p>'+T.apply(null,XP[c])+'</p>'+ex+'</div></li>'}
var SY0=function(){return '<ul class="m-sy"><li><em class="h"></em><p>'+T('<b>အနီဝိုင်း ဘူတာကြီး</b> အခု ကြည့်နေတဲ့ စာလုံး','<b>赤い大きな駅</b> いま見ていることば','<b>Big red station</b> The word you are looking at')+'</p></li><li><em class="d"></em><p>'+T('<b>အစက်လိုင်း</b> ＋ နဲ့ ဖွင့်ထားတဲ့ ဘူတာကနေ သူ့ကိုယ်ပိုင် မြေပုံဆီ သွားတဲ့ လမ်း။ အရောင်က ထွက်လာတဲ့ လိုင်းအရောင်ပါ','<b>点線</b> ＋でひらいた駅から、その駅の路線図へ続く道。色は元の路線と同じです','<b>Dotted line</b> Leads from a station you opened with ＋ to its own map, in the colour of its line')+'</p></li><li><em class="p">＋</em><p>'+T('<b>＋</b> ဆက်ဖွင့်မယ်၊ <b>−</b> ပြန်ပိတ်မယ်','<b>＋</b> ひらく、<b>−</b> 閉じる','<b>＋</b> opens more, <b>−</b> closes it')+'</p></li><li><em class="n">+9</em><p>'+T('<b>အစက်ဘောင် ဂဏန်း</b> မပြရသေးတဲ့ အရေအတွက်။ နှိပ်ရင် ထပ်ပေါ်မယ်','<b>点線の数字</b> まだ出ていない数。タップで表示','<b>Dashed number</b> How many are still hidden; tap to show')+'</p></li>'+(AP?'':'<li><em class="v">✓</em><p>'+T('<b>အစိမ်း ✓</b> Review ထဲ ထည့်ပြီးသား','<b>緑の✓</b> 復習に入っています','<b>Green ✓</b> Already in your review cards')+'</p></li>')+'</ul>'};
function sheet(c){var s=$('msh');if(!c){s.hidden=true;return}var h=ORD.slice().sort(function(a,b){return (cur&&bl.some(function(x){return x.rel[b]})?1:0)-(cur&&bl.some(function(x){return x.rel[a]})?1:0)});s.firstChild.innerHTML='<div class="t"><h2>'+T('အရောင်တွေရဲ့ အဓိပ္ပာယ်','色の意味','What the colours mean')+'</h2><button type="button" class="m-cx" data-xp="" aria-label="'+T('ပိတ်','閉じる','Close')+'">✕</button></div><ul class="m-ll">'+(c==='all'?h:[c]).map(lgr).join('')+'</ul>'+(c==='all'?SY0():'<button type="button" class="m-bt" data-xp="all">'+T('အားလုံး ကြည့်မယ်','すべて見る','See them all')+'</button>');s.hidden=false;s.firstChild.scrollTop=0;s.firstChild.focus()}
function openMap(){var o={};bl.slice(1).forEach(function(b){o[b.n.id||b.n.k]=1});return o}
function paint(keep){if(!cur)return;var v=$('mvp');if(!v)return;pg.classList.toggle('ls',list);
 if(list){$('mcv').innerHTML=listV();v.style.height='auto';$('mcv').style.transform='none'}
 else{dim=draw($('mcv'),bl,{w:v.clientWidth,off:off,lv:lvl,more:more,sel:sel,open:openMap(),max:v.clientWidth<660?6:8});if(!keep){z=1;tx=ty=0}size()}
 var r=bl[0].rel;$('mch').innerHTML=ORD.filter(function(c){return bl.some(function(b){return b.rel[c]})}).map(function(c){var n=(r[c]||[]).length;return '<button type="button" data-ln="'+c+'" aria-pressed="'+!off[c]+'" style="--c:'+LN[c][1]+'"><i lang="ja">'+LN[c][0]+'</i>'+T(LN[c][2],LN[c][3],LN[c][4])+(n?'<b>'+n+'</b>':'')+'</button>'}).join('');
 $('mls').textContent=list?T('မြေပုံ ပြပါ','地図で見る','Show the map'):T('စာရင်း ပြပါ','リストで見る','Show as a list');
 var ks={},ws={};bl.forEach(function(b){(b.ls||[]).forEach(function(l){l.n.forEach(function(x){(x.t==='k'?ks:ws)[x.k]=1})})});var a=Object.keys(ks).length,b=Object.keys(ws).length;
 $('mct').innerHTML=T('မြေပုံပေါ်မှာ ခန်းဂျီး <b>'+a+'</b> လုံး၊ စကားလုံး <b>'+b+'</b> လုံး။ ＋ ကို နှိပ်ရင် ဆက်ပွင့်ပါမယ်။ ၂ ချက်နှိပ်ရင် အလယ်ဘူတာ ဖြစ်ပါမယ်။','地図に漢字<b>'+a+'</b>字・ことば<b>'+b+'</b>語。＋で先の路線、ダブルタップで中心の駅になります。','<b>'+a+'</b> kanji and <b>'+b+'</b> words on the map. Tap ＋ to open more, double-tap to put a station at the centre.');
 $('mlgx').innerHTML='<h2>'+T('အရောင်တွေရဲ့ အဓိပ္ပာယ်','色の意味','What the colours mean')+'</h2><ul class="m-ll">'+ORD.filter(function(c){return bl.some(function(b){return b.rel[c]})}).map(lgr).join('')+'</ul>'+SY0();
 $('mcl').disabled=bl.length<2;$('mly').hidden=$('mcl').hidden=list;
 $('mhs').innerHTML=hist.length>1?'<button type="button" class="m-bt" id="mbk">‹ '+T('နောက်သို့','もどる','Back')+'</button><span>'+T('ဖြတ်ခဲ့တဲ့ ဘူတာ','通った駅','Stations visited')+'</span>'+hist.slice(-9).map(function(x,i,a){return '<button type="button" lang="ja" data-q="'+H(x)+'"'+(i===a.length-1?' class="on"':'')+'>'+H(x.split('|')[0])+'</button>'}).join(''):''}
function listV(){return bl.map(function(b){return '<section class="m-li">'+(bl.length>1?'<h3 lang="ja">'+H(b.n.k)+'</h3>':'')+lines(b.rel,{off:off,lv:lvl,max:60}).map(function(l){var C=LN[l.c];return '<div style="--c:'+C[1]+'"><h4><i lang="ja">'+C[0]+'</i>'+T(C[2],C[3],C[4])+'<b>'+l.all+'</b></h4><ul>'+l.n.map(function(x){return '<li><button type="button" class="m-go" data-id="'+H(x.id||x.k)+'"><b lang="ja">'+H(x.k)+'</b><i lang="ja" class="fu-r">'+H(x.r===x.k?'':x.r)+'</i><span>'+H(M(x.m,x.e))+'</span>'+(x.lv?'<em>N'+x.lv+'</em>':'')+'</button></li>'}).join('')+'</ul></div>'}).join('')+'</section>'}).join('')}
/* zoom and pan: at 100% the map fits the width, so one finger still scrolls the page */
function size(){var v=$('mvp');if(!dim||list)return;if(!fs)v.style.height=Math.round(dim.h+24)+'px';else v.style.height='';var vw=v.clientWidth,vh=v.clientHeight,w=dim.w*z,h=(dim.h+24)*z;tx=w<=vw+1?(vw-w)/2:Math.min(0,Math.max(vw-w,tx));ty=h<=vh+1?0:Math.min(0,Math.max(vh-h,ty));$('mcv').style.transform='translate('+tx+'px,'+(ty+12*z)+'px) scale('+z+')';v.classList.toggle('pan',z>1.01||fs)}
function zoom(n,x,y){var v=$('mvp'),r=v.getBoundingClientRect();n=Math.min(3,Math.max(fs?.3:.5,n));if(x===undefined){x=r.width/2;y=Math.min(r.height/2,Math.max(60,innerHeight/2-r.top))}else{x-=r.left;y-=r.top}tx=x-(x-tx)*n/z;ty=y-(y-ty)*n/z;z=n;size()}
function full(on){fs=on;$('mbx').classList.toggle('fs',on);d.documentElement.classList.toggle('d-lock',on);z=1;tx=ty=0;paint()}
function go(s,o){o=o||{};if(s==='開く')s='開く|あく';var n=node(s);if(!n){var f=find(s,1)[0];if(f)n=f}
 if(!n){$('msgx').hidden=false;$('msgx').innerHTML='<p>'+T('မတွေ့ပါ။ ခန်းဂျီး တစ်လုံးတည်း (သို့) စကားလုံး အတိုနဲ့ ရှာကြည့်ပါ။','見つかりません。漢字一字か、短いことばで探してください。','Nothing found. Try one kanji or a shorter word.')+'</p>';return}
 var id=n.id||n.k;cur=n;bl=[{n:n,rel:rel(n)}];more={};sel=id;if(hist[hist.length-1]!==id){if(!o.back)hist.push(id)}$('msgx').hidden=true;$('mq').value=n.k;
 var h='#q='+encodeURIComponent(id);if(AP)P.at(id);else{if(location.hash!==h)history.replaceState(null,'',h);d.title=n.k+' · Dokodemo Nihongo'}paint();panel(n,false);if(o.top&&!fs)pg.scrollIntoView({block:'start'})}
function expand(id){var i=-1;bl.forEach(function(b,j){if(j&&(b.n.id||b.n.k)===id)i=j});
 if(i>0){var rm={};rm[id]=1;bl=bl.filter(function(b,j){if(j&&(rm[b.n.id||b.n.k]||rm[b.par])){rm[b.n.id||b.n.k]=1;return false}return true})}
 else{var n=node(id);if(!n)return;if(id===(cur.id||cur.k))return;var par='';bl.forEach(function(b){(b.ls||[]).forEach(function(l){l.n.forEach(function(x){if(!par&&(x.id||x.k)===id)par=b.n.id||b.n.k})})});var r=rel(n);if(!Object.keys(r).length)return;bl.push({n:n,rel:r,from:id,par:par});
  sel=id;panel(n,false);paint(true);var b=bl[bl.length-1];if(!fs&&z<=1.01){var sc=AP?P.scroll():window,t=$('mvp').getBoundingClientRect().top+(AP?sc.scrollTop:scrollY)+b.y-110;sc.scrollTo({top:t,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}return}
 paint(true)}
function layer(){var done=openMap(),c=[];bl.forEach(function(b){(b.ls||[]).forEach(function(l){l.n.slice(0,2).forEach(function(x){var id=x.id||x.k;if(!done[id]&&id!==(cur.id||cur.k)&&c.indexOf(id)<0)c.push(id)})})});var y=bl.length;c.slice(0,3).forEach(function(id){var par='';bl.forEach(function(b){(b.ls||[]).forEach(function(l){l.n.forEach(function(x){if(!par&&(x.id||x.k)===id)par=b.n.id||b.n.k})})});var n=node(id);if(n)bl.push({n:n,rel:rel(n),from:id,par:par})});if(bl.length>y)paint(true)}
var KV=null;function strokes(c,el){el.innerHTML='<p class="d-rd">'+T('ဖွင့်နေပါတယ်…','読み込み中…','Loading…')+'</p>';(KV||(KV=fetch(RT+'kvg.txt').then(function(r){if(!r.ok)throw 0;return r.text()}).catch(function(){KV=null;return ''}))).then(function(t){var i=t.indexOf('\n'+c+'\t');if(t.indexOf(c+'\t')===0)i=-1;else if(i<0){el.innerHTML='<p class="d-rd">'+T('ရေးနည်း မရှိသေးပါ။','書き順はまだありません。','No stroke order yet.')+'</p>';return}
  var p=t.slice(i+1,t.indexOf('\n',i+1)).split('\t')[1].split('|');el.innerHTML='<button type="button" class="m-sk" aria-label="'+T('ပြန်ရေးပြ','もう一度','Replay')+'"><svg viewBox="0 0 109 109" width="150" height="150"><path d="M54.5 4V105M4 54.5H105" stroke="#D5DCE8" stroke-dasharray="3 3"/>'+p.map(function(s,n){return '<path class="s" d="'+s+'" pathLength="1" style="animation-delay:'+(n*.45)+'s"/>'}).join('')+'</svg></button>';el.firstChild.onclick=function(){var s=this.innerHTML;this.innerHTML='';this.innerHTML=s}})}
function panel(n,show){var id=n.id||n.k,k=n.t==='k',q=k&&K[n.k],r=rel(n),p=$('mpn'),fav=P.fav().indexOf(n.k)>-1,rv=P.rv.get(n.t,n.k),rd=X.r[n.k];
 p.innerHTML='<div class="m-hd2"><button type="button" class="m-x" aria-label="'+T('ပိတ်','閉じる','Close')+'">✕</button><div class="m-bg" lang="ja">'+H(n.k)+'</div><button type="button" class="d-sp" data-say="'+H(q?(n.r||n.k):(n.r||n.k))+'" aria-label="'+T('နားထောင်','聞く','Listen')+'">'+P.spk+'</button></div>'
 +(!q&&n.r&&n.r!==n.k?'<div class="d-rd" lang="ja">'+H(n.r)+'</div>':'')+'<div class="d-mn">'+H(M(n.m,n.e))+'</div>'+(P.LG()==='my'&&n.e?'<div class="d-rd">'+H(n.e)+'</div>':'')+(n.lv?'<span class="m-lv">JLPT N'+n.lv+'</span>':'')
 +(q?'<dl><dt lang="ja">音</dt><dd lang="ja">'+H(q[1]||'–')+'</dd><dt lang="ja">訓</dt><dd lang="ja">'+H((q[2]||'–').replace(/(^|・)-/g,'$1〜').replace(/-(・|$)/g,'〜$1').replace(/\./g,'·'))+'</dd>'+(rd?'<dt>'+T('အဓိကအပိုင်း','部首','Radical')+'</dt><dd lang="ja">'+H(rd)+(node(rd)&&P.LG()!=='ja'?' <span>'+H(M(node(rd).m,node(rd).e))+'</span>':'')+'</dd>':'')+'<dt>'+T('ရေးချက်','画数','Strokes')+'</dt><dd>'+q[0]+'</dd></dl>':'')
 +'<div class="m-ac">'+(AP?'':'<button type="button" class="m-bt k" data-rv="1" aria-pressed="'+!!rv+'">'+(rv?'✓ '+T('Review ထဲမှာ','復習に入っています','In review'):'＋ Review')+'</button>')+'<button type="button" class="m-bt" data-fv="1" aria-pressed="'+fav+'">'+(fav?'★ ':'☆ ')+T('သိမ်းမယ်','保存','Save')+'</button>'+(id!==(cur.id||cur.k)?'<button type="button" class="m-bt" data-q="'+H(id)+'">'+T('အလယ်မှာ ထားမယ်','中心にする','Put at the centre')+'</button>':'')+(q?'<button type="button" class="m-bt" data-sk="'+n.k+'">'+T('ရေးနည်း','書き順','Stroke order')+'</button>':'')+(n.lv||!q&&!X.v[n.k]&&!XN[n.k]?(AP?!P.has(n)?'':'<button type="button" class="m-bt" data-dc="'+H(n.k)+'">'+T('အသေးစိတ် ကြည့်မယ်','くわしく見る','See details')+'</button>':'<a class="m-bt" href="/#w='+encodeURIComponent(n.k)+'">'+T('အဘိဓာန်','辞書で見る','Dictionary')+'</a>'):'')+'</div><div id="msk"></div>'
 +'<div class="m-rl">'+ORD.filter(function(c){return r[c]}).map(function(c){var C=LN[c];return '<div style="--c:'+C[1]+'"><h4><i lang="ja">'+C[0]+'</i>'+T(C[2],C[3],C[4])+'<b>'+r[c].length+'</b></h4><p>'+r[c].slice(0,12).map(function(x){return '<button type="button" lang="ja" data-id="'+H(x.id||x.k)+'">'+H(x.k)+'</button>'}).join('')+'</p></div>'}).join('')+'</div>';
 p.dataset.id=id;p.classList.toggle('up',!!show);p.scrollTop=0}
function pick(id,show){var n=node(id);if(!n)return;sel=id;panel(n,show!==false);[].forEach.call(pg.querySelectorAll('.m-st'),function(s){s.classList.toggle('on',s.firstChild.dataset.id===id)})}
pg.addEventListener('click',function(e){if(e.target.id==='msh'){sheet('');return}var t=e.target,b=t.closest('button,a');if(!b||b.tagName==='A')return;var D=b.dataset;if(moved&&b.closest('#mvp')){return}
 if(D.xp!==undefined){sheet(D.xp);return}
 if(D.q!==undefined){go(D.q,{top:b.closest('.m-pn')&&innerWidth<1340});return}
 if(D.pl!==undefined){expand(D.pl);return}
 if(D.mr!==undefined){more[D.mr]=(more[D.mr]||7)+12;paint(true);return}
 if(D.ln){off[D.ln]=!off[D.ln];paint(true);return}
 if(D.say!==undefined){P.say(D.say);return}
 if(D.sk){strokes(D.sk,$('msk'));return}
 if(D.dc){P.detail(node(D.dc));return}
 if(D.rv){var n=node($('mpn').dataset.id);P.rv.toggle({t:n.t,k:n.k,r:n.r,m:n.m,e:n.e,lv:n.lv});var u=$('mpn').classList.contains('up');panel(n,u);[].forEach.call(pg.querySelectorAll('.m-st'),function(s){if(s.firstChild.dataset.id===(n.id||n.k))s.classList.toggle('rv',!!P.rv.get(n.t,n.k))});return}
 if(D.fv){var m=node($('mpn').dataset.id);P.setFav(m.k,P.fav().indexOf(m.k)<0);panel(m,$('mpn').classList.contains('up'));return}
 if(D.z){if(D.z==='in')zoom(z*1.3);else if(D.z==='out')zoom(z/1.3);else if(D.z==='fit'){tx=ty=0;z=fs?Math.min(1,$('mvp').clientHeight/(dim.h+24)):1;size()}else full(!fs);return}
 if(b.classList.contains('m-x')){$('mpn').classList.remove('up');return}
 if(b.id==='mls'){list=!list;if(fs)full(false);paint();return}if(b.id==='mly'){layer();return}if(b.id==='mcl'){bl=bl.slice(0,1);more={};paint();return}
 if(b.id==='mbk'){hist.pop();var h=hist[hist.length-1];go(h,{back:1});return}
 if(D.id!==undefined){var now=Date.now();if(LID===D.id&&now-LT<420&&D.id!==(cur.id||cur.k)){LID='';go(D.id);return}LID=D.id;LT=now;pick(D.id);var x=node(D.id);if(x&&b.closest('#mcv'))P.say(x.r||x.k)}});
d.addEventListener('keydown',function(e){if(e.key==='Escape'){if($('msh')&&!$('msh').hidden)sheet('');else if($('mpn')&&$('mpn').classList.contains('up'))$('mpn').classList.remove('up');else if(fs)full(false)}});
/* fingers and mouse */
var pt={},st=null,moved=false;
function bind(){var v=$('mvp');
 v.addEventListener('pointerdown',function(e){pt[e.pointerId]=[e.clientX,e.clientY];moved=false;begin()});
 if(!bind.on){bind.on=1;addEventListener('pointermove',function(e){if(!pt[e.pointerId])return;pt[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(pt);if(!st)return;var v=$('mvp');
  if(k.length>1){var a=pt[k[0]],b=pt[k[1]],ds=Math.hypot(a[0]-b[0],a[1]-b[1]),r=v.getBoundingClientRect(),mx=(a[0]+b[0])/2-r.left,my=(a[1]+b[1])/2-r.top;if(!st.d)return begin();var n=Math.min(3,Math.max(fs?.3:.5,st.z*ds/st.d));tx=mx-(st.mx-st.tx)*n/st.z;ty=my-(st.my-st.ty)*n/st.z;z=n;moved=true;size()}
  else if(z>1.01||fs){var q=pt[k[0]],dx=q[0]-st.x,dy=q[1]-st.y;if(!moved&&Math.hypot(dx,dy)<7)return;moved=true;tx=st.tx+dx;ty=st.ty+dy;size()}});
 var up=function(e){delete pt[e.pointerId];if(Object.keys(pt).length)begin();else{st=null;setTimeout(function(){moved=false},60)}};addEventListener('pointerup',up);addEventListener('pointercancel',up)}
 v.addEventListener('touchstart',function(e){if(e.touches.length>1)e.preventDefault()},{passive:false});
 v.addEventListener('touchmove',function(e){if(e.touches.length>1||z>1.01||fs)if(e.cancelable)e.preventDefault()},{passive:false});
 v.addEventListener('gesturestart',function(e){e.preventDefault()});
 v.addEventListener('wheel',function(e){if(!(e.ctrlKey||e.metaKey||fs)||list)return;e.preventDefault();zoom(z*Math.exp(-e.deltaY*.0022),e.clientX,e.clientY)},{passive:false});
 $('mqf').addEventListener('submit',function(e){e.preventDefault();var q=$('mq').value;if(q.trim()){$('mq').blur();go(q)}});
 var tm;$('mq').addEventListener('input',function(){clearTimeout(tm);var q=this.value;tm=setTimeout(function(){var g=$('msgx');if(!q.trim()){g.hidden=true;return}var f=find(q,8);g.hidden=!f.length;g.innerHTML=f.map(function(x){return '<button type="button" data-q="'+H(x.id||x.k)+'"><b lang="ja">'+H(x.k)+'</b><i lang="ja">'+H(x.r===x.k?'':x.r)+'</i><span>'+H(M(x.m,x.e))+'</span></button>'}).join('')},140)});
 $('mq').addEventListener('focus',function(){this.select()});d.addEventListener('click',function(e){if(!e.target.closest('#mqf')&&$('msgx'))$('msgx').hidden=true});
 $('mlv').addEventListener('change',function(){lvl=+this.value;paint(true)})}
function begin(){var k=Object.keys(pt),v=$('mvp'),r=v.getBoundingClientRect();if(!k.length){st=null;return}var a=pt[k[0]];st={x:a[0],y:a[1],tx:tx,ty:ty,z:z,d:0};if(k.length>1){var b=pt[k[1]];st.d=Math.hypot(a[0]-b[0],a[1]-b[1]);st.mx=(a[0]+b[0])/2-r.left;st.my=(a[1]+b[1])/2-r.top}}
function hq(){var m=location.hash.match(/^#q=(.+)/);try{return m?decodeURIComponent(m[1]):''}catch(e){return ''}}
function PIC(k){return AP?P.pic(k):'<img class="dk-s" src="/doko/'+k+'.webp" alt="">'}
function start(){pg.innerHTML='<div class="m-ld">'+PIC('books')+'<p>'+T('မြေပုံ ဆွဲနေပါတယ်…','路線図を描いています…','Drawing the map…')+'</p></div>';
 load().then(function(){shell();bind();go(AP?P.first():hq()||'山')}).catch(function(){pg.innerHTML='<div class="m-ld">'+PIC('wifi')+'<p>'+T('ဖွင့်လို့ မရသေးပါ။ အင်တာနက် စစ်ပြီး ပြန်စမ်းပါ။','読み込めませんでした。接続を確認してください。','Could not load. Check your connection.')+'</p><button type="button" class="m-bt r" id="mre">'+T('ပြန်စမ်းမယ်','もう一度','Try again')+'</button></div>';$('mre').onclick=start})}
start();if(!AP)addEventListener('hashchange',function(){var q=hq();if(q&&cur&&q!==(cur.id||cur.k))go(q)});
var rw=innerWidth,rt;addEventListener('resize',function(){if(innerWidth===rw&&!fs)return;rw=innerWidth;clearTimeout(rt);rt=setTimeout(function(){if(cur)paint()},150)});
addEventListener('dkfit',function(){if(cur)paint()});
DKM.go=function(s){if(cur){hist=[];list=false;off={};go(s);P.scroll().scrollTop=0}};
P.onLang(function(){if(!cur)return;var c=cur.id||cur.k,s=sel,b=bl;shell();bind();$('mq').value=cur.k;$('mlv').value=lvl;paint();panel(node(s)||cur,false)});
})();
