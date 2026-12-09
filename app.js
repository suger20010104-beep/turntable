(function(){
var $=function(i){return document.getElementById(i)};
var ROOMS=[{"name": "화이트", "src": "assets/rooms/r0.png", "x": 65.26, "y": 75.91, "px": 55, "py": 34}, {"name": "블랙", "src": "assets/rooms/r1.png", "x": 63.16, "y": 74.62, "px": 55, "py": 35.5}, {"name": "레트로 게임", "src": "assets/rooms/r2.png", "x": 64.58, "y": 76.74, "px": 64, "py": 38}, {"name": "그린 가든", "src": "assets/rooms/r3.png", "x": 62.11, "y": 79.36, "px": 55, "py": 36}, {"name": "라벤더", "src": "assets/rooms/r4.png", "x": 66.32, "y": 78.3, "px": 56, "py": 36}, {"name": "통나무집", "src": "assets/rooms/r5.png", "x": 64.58, "y": 78.3}, {"name": "블루 구름", "src": "assets/rooms/r6.png", "x": 61.82, "y": 76.54, "px": 55, "py": 36}, {"name": "따뜻한 클래식", "src": "assets/rooms/r7.png", "x": 61.26, "y": 75.55, "px": 56, "py": 37}, {"name": "퍼플 게이밍", "src": "assets/rooms/r8.png", "x": 60.91, "y": 75.25, "px": 56, "py": 32}, {"name": "시티 나이트", "src": "assets/rooms/r9.png", "x": 60.36, "y": 75.25, "px": 57, "py": 36}];
var PC=[[55,34],[55,35.5],[64,38],[55,36],[56,36],null,[55,36],[56,37],[56,32],[57,36]];ROOMS.forEach(function(r,i){if(PC[i]){r.px=PC[i][0];r.py=PC[i][1]}});
var uid='',myKey='',seenChat={},joinedAt=Date.now();
var lob=null,usr=null,rm=null,code='',amHost=false,theme=-2,lastTheme=-1,mine=[],hostLost=0,loaded='',fr=0,names={},lastMem=[],qArr=[],hp=null,apiReady=false,player=null,shown=-9,nv=0,seenV=0,seenH="",recv=0,lp=false,handled={},wasHost=false;
var CHARS=[{"n": "강아지", "src": "assets/chars/c0.png"}, {"n": "고양이", "src": "assets/chars/c1.png"}, {"n": "토끼", "src": "assets/chars/c2.png"}, {"n": "뱀", "src": "assets/chars/c3.png"}, {"n": "도마뱀", "src": "assets/chars/c4.png"}, {"n": "양", "src": "assets/chars/c5.png"}, {"n": "늑대", "src": "assets/chars/c6.png"}, {"n": "수달", "src": "assets/chars/c7.png"}, {"n": "곰", "src": "assets/chars/c8.png"}, {"n": "여우", "src": "assets/chars/c9.png"}],prof=null,sel=0,booted=false,charEls={},loadedR=0;
try{prof=JSON.parse(localStorage.getItem("prof"))}catch(e){}
if(prof&&prof.h==null)prof.h=Math.floor(Math.random()*360);
var tab=Math.random().toString(36).slice(2,8),off=0;
try{uid=localStorage.getItem('room_uid')||'';if(!uid){uid=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36));localStorage.setItem('room_uid',uid)}}catch(e){uid=Math.random().toString(36).slice(2)}
function NOW(){return Date.now()+off}
async function apiJoin(c){var key=uid+'_'+tab,local={},snap={},hs=[],chatHandler=null,chatAfter=Date.now(),lastChatId=0,closed=false,busy=false,chatBusy=false,poll=null,chatPoll=null,heart=null;
  function fire(){hs.forEach(function(h){try{h()}catch(e){}})}
  async function request(path,opts){var r=await fetch('/api/'+path,Object.assign({headers:{'content-type':'application/json'}},opts||{}));var j=await r.json().catch(function(){return{}});if(!r.ok)throw new Error(j.error||('서버 오류 ('+r.status+')'));return j}
  async function refresh(){if(closed||busy)return;busy=true;try{var data=await request('rooms/'+encodeURIComponent(c)+'/state?peer='+encodeURIComponent(key));snap=data.peers||[];fire()}catch(e){$('lmsg').textContent='방 정보를 불러오지 못했어요: '+e.message}finally{busy=false}}
  async function pollChat(){if(closed||!chatHandler||chatBusy)return;chatBusy=true;try{var data=await request('rooms/'+encodeURIComponent(c)+'/chat?after='+lastChatId+'&since='+chatAfter);(data.messages||[]).forEach(function(x){lastChatId=Math.max(lastChatId,x.id||0);chatHandler(x.payload)})}catch(e){}finally{chatBusy=false}}
  var api={presence:function(patch){Object.keys(patch).forEach(function(k){if(patch[k]===null)delete local[k];else local[k]=patch[k]});setTimeout(fire,0);return request('rooms/'+encodeURIComponent(c)+'/presence',{method:'POST',body:JSON.stringify({peer:key,by:uid,patch:patch})}).then(refresh)},
    peers:function(){return snap.map(function(p){return{peer:p.peer,by:p.by,isMe:p.peer===key,sameTab:p.peer===key,kind:'viewer',presence:p.presence||{}}})},
    onPeers:function(h){hs.push(h);return function(){hs=hs.filter(function(x){return x!==h})}},
    say:function(m){return request('rooms/'+encodeURIComponent(c)+'/chat',{method:'POST',body:JSON.stringify({peer:key,payload:m})})},
    onChat:function(f){chatHandler=f;pollChat()},
    leave:function(){closed=true;clearInterval(poll);clearInterval(chatPoll);clearInterval(heart);return request('rooms/'+encodeURIComponent(c)+'/presence',{method:'DELETE',body:JSON.stringify({peer:key})}).catch(function(){})}};
  await request('rooms/'+encodeURIComponent(c)+'/presence',{method:'POST',body:JSON.stringify({peer:key,by:uid,patch:{}})});await refresh();poll=setInterval(refresh,1200);chatPoll=setInterval(pollChat,1200);heart=setInterval(function(){if(!closed)request('rooms/'+encodeURIComponent(c)+'/presence',{method:'POST',body:JSON.stringify({peer:key,by:uid,patch:{t:NOW()}})}).catch(function(){})},5000);return api}
function vid(u){var m=u.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);return m?m[1]:null}
function gen(){return Math.random().toString(36).slice(2,6)}
function ci(p){var a=p.presence.a;return CHARS[a]||CHARS[0]}
function nm(p,i){var n=(typeof p.presence.nn==='string'&&p.presence.nn.slice(0,10))||(p.by&&names[p.by])||('친구'+(i+1));return n+(p.presence.host?' ★':'')+(p.isMe?' (나)':'')}
var SLOTS=[[42,70],[57,66],[49,79],[31,77],[64,78]];
function renderChars(mem){var layer=$('chars'),keep={};
  mem.forEach(function(p,i){var k=p.by||p.peer;keep[k]=1;var el=charEls[k];
    if(!el){el=charEls[k]=document.createElement('div');el.innerHTML='<b></b><img alt="">';layer.appendChild(el)}
    el.className='ch'+(p.isMe?' me':'');
    var x=typeof p.presence.x==='number'?p.presence.x:SLOTS[i][0],y=typeof p.presence.y==='number'?p.presence.y:SLOTS[i][1];
    el.style.left=x+'%';el.style.top=y+'%';el.style.zIndex=Math.round(y);
    var im=el.lastChild,c=ci(p);if(im.getAttribute('src')!==c.src)im.src=c.src;
    el.firstChild.textContent=nm(p,i).replace(' ★','').replace(' (나)','')});
  Object.keys(charEls).forEach(function(k){if(!keep[k]){charEls[k].remove();delete charEls[k]}})}
$('room').onclick=function(e){if(!rm||e.target.closest('#turn')||e.target.closest('#pcb'))return;var r=$('room').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
  if(Math.abs(x-50)/47+Math.abs(y-56)/40>1)return;rm.presence({x:Math.round(x*10)/10,y:Math.round(y*10)/10})};
function showRoom(t){if(t===shown||!ROOMS[t])return;shown=t;var r=ROOMS[t],im=$('roomimg');im.src=r.src;im.alt=r.name+' 방';
  var b=$('turn');b.style.left=(r.x-12)+'%';b.style.top=(r.y-8)+'%';var pb=$('pcb');if(r.px!=null){pb.style.display='block';pb.style.left=(r.px-7)+'%';pb.style.top=(r.py-6)+'%'}else pb.style.display='none';
  document.querySelectorAll('.roomwrap .note').forEach(function(n,i){n.style.left=(r.x+[-1,-6,5][i])+'%';n.style.top=(r.y-10)+'%'})}
function setPlaying(p){$('room').classList.toggle('playing',p)}
function stopP(){loaded='';killP();player=null;$('stage').classList.remove('on');$('stage').innerHTML='<div id="yt"></div>';setPlaying(false)}
function killP(){try{if(player&&player.destroy)player.destroy()}catch(e){}}
var startedAt=0;
function endOk(){var d=0,c=null;try{d=player&&player.getDuration?player.getDuration():0;c=player&&player.getCurrentTime?player.getCurrentTime():null}catch(e){}
  if(d>0&&c!=null)return c>=d-5;return Date.now()-startedAt>20000}
var advFor='',errRun=0;
function onEnded(it,err){if(loaded!==it.key)return;if(!err&&!endOk())return;if(err&&++errRun>qArr.length+1)return;var np0=hp&&hp.presence.np,tag=it.key+(np0&&np0.r||'');if(advFor===tag)return;advFor=tag;
  if(amHost)nextT();else setTimeout(function(){if(loaded===it.key)cmd('skip',it.key)},6000)}
function mkFrame(it,s){var st=$('stage'),f=document.createElement('iframe'),t=0,dur=0,got=false,ended=false;
  f.allow='autoplay; encrypted-media';f.allowFullscreen=true;
  f.src='https://www.youtube-nocookie.com/embed/'+it.i+'?enablejsapi=1&autoplay=1&playsinline=1&rel=0&start='+s;
  function snd(fn,a){try{f.contentWindow.postMessage(JSON.stringify({event:'command',func:fn,args:a||[]}),'*')}catch(e){}}
  f.onload=function(){try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}catch(e){}};
  function h(e){if(e.source!==f.contentWindow)return;var d=e.data;try{if(typeof d==='string')d=JSON.parse(d)}catch(x){return}
    if(!d||typeof d!=='object')return;var i=d.info,ps=d.event==='onStateChange'?i:(i&&typeof i==='object'?i.playerState:undefined);
    if(i&&typeof i==='object'&&typeof i.currentTime==='number'){t=i.currentTime;got=true}
    if(i&&typeof i==='object'&&typeof i.duration==='number')dur=i.duration;
    if(ps===0&&!ended){ended=true;onEnded(it)}else if(ps===1)ended=false}
  window.addEventListener('message',h);st.innerHTML='';st.appendChild(f);
  return{pauseVideo:function(){snd('pauseVideo')},playVideo:function(){snd('playVideo')},seekTo:function(x){snd('seekTo',[x,true]);ended=false},getCurrentTime:function(){return got?t:null},getDuration:function(){return dur},destroy:function(){window.removeEventListener('message',h)}}}
function writeNp(o){nv=Date.now();o.v=nv;if(rm)rm.presence({np:o})}
function setNow(it){writeNp({key:it.key,pos:0,ps:false,r:Date.now()+Math.random()})}
function nextT(){var np=hp&&hp.presence.np;if(!qArr.length)return;var i=np?qArr.findIndex(function(x){return x.key===np.key}):-1;setNow(qArr[(i+1)%qArr.length])}
function curPos(np){if(!np)return 0;if(!recv)recv=Date.now();return np.ps?np.pos:np.pos+(Date.now()-recv)/1000}
function hostPos(np){try{if(player&&player.getCurrentTime){var c=player.getCurrentTime();if(c!=null)return c}}catch(e){}return curPos(np)}
function cmd(a,key){if(amHost)return doCmd(a,key);if(rm)rm.presence({cmd:{id:Math.random().toString(36).slice(2,8),a:a,key:key||''}})}
function doCmd(a,key){var np=hp&&hp.presence.np;
  if(a==='pause'&&np&&!np.ps)writeNp({key:np.key,pos:hostPos(np),ps:true});
  else if(a==='play'&&np&&np.ps)writeNp({key:np.key,pos:np.pos,ps:false});
  else if(a==='skip'&&np&&np.key===key)nextT();
  else if(a==='go'){var it=qArr.filter(function(x){return x.key===key})[0];if(it)setNow(it)}}
function clearStage(){killP();$('stage').classList.remove('on');$('stage').innerHTML='<div id="yt"></div>';player=null}
function pauseL(){lp=true;setPlaying(false);try{if(player&&player.pauseVideo){player.pauseVideo();return}}catch(e){}clearStage()}
function startL(it,pos){lp=false;startedAt=Date.now();var s=Math.max(0,Math.floor(pos)),st=$('stage');st.classList.add('on');killP();st.innerHTML='<div id="yt"></div>';player=null;setPlaying(true);
  if(apiReady&&window.YT&&YT.Player){player=new YT.Player('yt',{width:176,height:99,videoId:it.i,playerVars:{autoplay:1,playsinline:1,rel:0,start:s},events:{onStateChange:function(e){if(e.data===0)onEnded(it)},onError:function(){onEnded(it,true)}}})}
  else player=mkFrame(it,s)}
function resumeL(it,pos){if(player&&player.playVideo){try{player.seekTo(pos,true);player.playVideo();lp=false;setPlaying(true);return}catch(e){}}startL(it,pos)}
function syncNp(np,it){var pos=curPos(np);
  if(loaded!==np.key||(np.r&&np.r!==loadedR)){loaded=np.key;loadedR=np.r;if(np.ps){lp=true;setPlaying(false);clearStage()}else startL(it,pos)}
  else if(lp!==!!np.ps){if(np.ps)pauseL();else resumeL(it,pos)}
  else if(!np.ps&&player&&player.getCurrentTime){try{var ct=player.getCurrentTime();if(ct!=null&&Math.abs(ct-pos)>3)player.seekTo(pos,true)}catch(e){}}}
function save(){if(rm)rm.presence({mine:mine}).catch(function(){})}
function renderQ(np){var ul=$('queue');ul.innerHTML='';$('lst').textContent='목록 ('+qArr.length+')';
  if(!qArr.length){var e=document.createElement('li');e.className='empty';e.textContent='아직 곡이 없어요. 방 안의 턴테이블을 눌러보세요.';ul.appendChild(e)}
  qArr.forEach(function(t){var cur=np&&np.key===t.key,li=document.createElement('li');if(cur)li.className='cur';
    var sp=document.createElement('span');sp.textContent=(cur?'▶ ':'')+t.n+'  · '+t.who;sp.style.cursor='pointer';sp.onclick=function(){cmd('go',t.key)};
    li.appendChild(sp);
    if(t.me){var x=document.createElement('button');x.className='x';x.textContent='✕';x.setAttribute('aria-label',t.n+' 삭제');x.onclick=function(){mine.splice(t.mi,1);save()};li.appendChild(x)}
    ul.appendChild(li)})}
function update(){if(!rm)return;
  var all=rm.peers().filter(function(p){return p.kind==='viewer'&&p.presence&&p.presence.t});if(!all.length)return;
  var seen={},mem=[];all.slice().sort(function(a,b){return a.presence.t-b.presence.t||(a.peer<b.peer?-1:1)}).forEach(function(p){var k=p.by||p.peer;if(!seen[k]){seen[k]=1;mem.push(p)}});
  var idx=-1;mem.forEach(function(p,i){if(idx<0&&p.isMe)idx=i});
  if(idx>=5){rm.leave();rm=null;try{localStorage.removeItem('lastRoom')}catch(e){}$('full').classList.add('on');return}
  mem=mem.slice(0,5);lastMem=mem;
  hp=mem.filter(function(p){return p.presence.host})[0]||null;
  amHost=!!(hp&&hp.sameTab);
  if(hp){hostLost=0;if(typeof hp.presence.theme==='number')lastTheme=hp.presence.theme}
  var ids=[];mem.forEach(function(p){if(p.by&&!(p.by in names)){names[p.by]='';ids.push(p.by)}});
  if(ids.length&&usr)usr.profiles(ids).then(function(ps){ids.forEach(function(i){names[i]=(ps[i]&&ps[i].name)||''});update()}).catch(function(){});
  $('cnt').textContent=mem.length;$('chg').style.display=amHost?'inline-block':'none';
  var w=$('who');w.innerHTML='';mem.forEach(function(p,i){var c=document.createElement('span'),ig=document.createElement('img');ig.src=ci(p).src;ig.alt='';c.appendChild(ig);c.appendChild(document.createTextNode(nm(p,i)));w.appendChild(c)});
  if(lastTheme>=0)showRoom(lastTheme);renderChars(mem);mem.forEach(function(p){if(p.isMe&&p.sameTab)myKey=p.by||p.peer;var c=p.presence.chat,k=p.peer;if(c&&c.i&&seenChat[k]!==c.i){var first=!(k in seenChat);seenChat[k]=c.i;if(!first||c.t>joinedAt-3000)onMsg(c)}else if(!(k in seenChat))seenChat[k]=''});
  qArr=[];mem.forEach(function(p,i){(p.presence.mine||[]).forEach(function(s,j){qArr.push({i:s.i,n:String(s.n||'곡').slice(0,40),k:s.k,key:s.k+s.i,who:nm(p,i).replace(' ★','').replace(' (나)','').trim()||'친구',me:p.sameTab,mi:j})})});
  qArr.sort(function(a,b){return a.k-b.k});
  var np=hp&&hp.presence.np;
  if(np&&(np.v!==seenV||hp.peer!==seenH)){seenV=np.v;seenH=hp.peer;recv=Date.now()}
  if(amHost){
    if(!wasHost){wasHost=true;mem.forEach(function(p){if(p.presence.cmd)handled[p.peer]=p.presence.cmd.id})}
    if(!qArr.length&&np)rm.presence({np:null});
    else if(qArr.length&&(!np||!qArr.some(function(x){return x.key===np.key})))setNow(qArr[0]);
    mem.forEach(function(p){var c=p.presence.cmd;if(c&&!p.sameTab&&handled[p.peer]!==c.id){handled[p.peer]=c.id;doCmd(c.a,c.key)}})
  }else wasHost=false;
  if(np){var it=qArr.filter(function(x){return x.key===np.key})[0];if(it){syncNp(np,it);setMedia(it)}}
  else if(loaded)stopP();
  $('now').textContent=np&&qArr.length?((qArr.filter(function(x){return x.key===np.key})[0]||{n:'-'}).n):'턴테이블을 눌러 첫 곡을 넣어보세요';
  $('mode').textContent=amHost?'파티장':'듣는 중';$('pp').textContent=np&&np.ps?'재생':'일시정지';
  renderQ(np)}
async function enter(c,host,th){code=c;$('lobby').classList.remove('on');$('code').textContent=c;try{localStorage.setItem('lastRoom',c)}catch(e){}
  try{if(location.hash.slice(1)!==c)history.replaceState(null,'','#'+c)}catch(e){}
  try{rm=await apiJoin(c)}catch(e){$('lmsg').textContent='방에 연결하지 못했어요: '+e.message;$('lobby').classList.add('on');return}
  var pa={t:NOW(),mine:[],a:prof.a,nn:prof.n};if(host){pa.host=true;pa.theme=th;lastTheme=th}
  mine=[];await rm.presence(pa);rm.onPeers(update);if(rm.onChat)rm.onChat(onMsg);update()}
function openPick(first){$('pt').textContent=first?'파티장이 될 방을 골라요':'방 테마 바꾸기';$('pick').classList.add('on');$('pickx').style.display=first?'none':'block'}
(function(){var gr=$('pgrid');ROOMS.forEach(function(r,i){var b=document.createElement('button');b.className='pc';var im=document.createElement('img');im.src=r.src;im.alt='';var s=document.createElement('span');s.textContent=r.name;b.appendChild(im);b.appendChild(s);
  b.onclick=function(){$('pick').classList.remove('on');if(!rm&&!code)enter(gen(),true,i);else if(!rm&&code)rm=null,enter(code,true,i);else if(amHost){lastTheme=i;rm.presence({theme:i})}};gr.appendChild(b)})})();
$('chg').onclick=function(){openPick(false)};$('pickx').onclick=function(){$('pick').classList.remove('on')};
$('mk').onclick=function(){openPick(true)};
function jn(){var c=$('cin').value.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12);if(!c){$('lmsg').textContent='방 코드를 입력해 주세요.';return}enter(c,false)}
$('jn').onclick=jn;$('cin').onkeydown=function(e){if(e.key==='Enter')jn()};
$('back').onclick=function(){$('full').classList.remove('on');$('lobby').classList.add('on')};
function openSheet(){$('msg').textContent='';$('sheet').classList.add('on');setTimeout(function(){$('url').focus()},50)}
function closeSheet(){$('sheet').classList.remove('on')}
$('turn').onclick=openSheet;$('add').onclick=openSheet;$('cancel').onclick=closeSheet;$('next').onclick=function(){var np=hp&&hp.presence.np;if(np)cmd('skip',np.key)};$('pp').onclick=function(){var np=hp&&hp.presence.np;if(np)cmd(np.ps?'play':'pause',np.key)};
$('sheet').onclick=function(e){if(e.target===$('sheet'))closeSheet()};
$('ok').onclick=async function(){var id=vid($('url').value.trim());
  if(!id){$('msg').textContent='유튜브 영상 링크를 찾지 못했어요. youtu.be나 youtube.com 주소를 붙여넣어 주세요.';return}
  if(mine.length>=15){$('msg').textContent='한 사람이 넣을 수 있는 곡은 15곡까지예요.';return}
  var title=$('name').value.trim().slice(0,24);
  if(!title){$('ok').disabled=true;$('msg').textContent='제목을 불러오는 중…';
    try{var ctl=new AbortController(),tm=setTimeout(function(){ctl.abort()},3000);
      var r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id),{signal:ctl.signal});clearTimeout(tm);
      if(r.ok){var j=await r.json();title=String(j.title||'').slice(0,40)}}catch(e){}
    $('ok').disabled=false;$('msg').textContent=''}
  mine.push({i:id,n:title||('곡 '+(mine.length+1)),k:NOW()});save();$('url').value='';$('name').value='';closeSheet();update()};
window.onYouTubeIframeAPIReady=function(){apiReady=true};
try{var sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc)}catch(e){}
setInterval(function(){var r=ROOMS[lastTheme],sp=$('spin');
  if(r&&$('room').classList.contains('playing')){var a=(fr++%8)*Math.PI/4;sp.style.display='block';sp.style.left=(r.x+Math.cos(a)*2.6)+'%';sp.style.top=(r.y+Math.sin(a)*1.2)+'%'}else sp.style.display='none'},200);
setInterval(function(){if(!rm||!lastMem.length)return;
  if(hp){hostLost=0;return}
  if(!hostLost){hostLost=Date.now();return}
  if(Date.now()-hostLost>4000){hostLost=0;mine=[];rm.presence({mine:[],cmd:null,np:null});stopP();
    if(lastMem[0].sameTab){if(lastTheme>=0)rm.presence({host:true,theme:lastTheme});else{rm.presence({host:true});openPick(true)}}}},1000);
setInterval(function(){var np=hp&&hp.presence.np;if(amHost&&np&&!np.ps&&loaded===np.key)writeNp({key:np.key,pos:hostPos(np),ps:false})},3000);
(async function(){if(!prof)openIntro(true);else boot()})();
function boot(){booted=true;paintMe();var h=location.hash.replace('#','').toLowerCase().replace(/[^a-z0-9]/g,'');if(!h){try{h=(localStorage.getItem('lastRoom')||'').replace(/[^a-z0-9]/g,'')}catch(e){}}if(h)enter(h,false)}
function paintMe(){var b=$('melb');b.innerHTML='';if(!prof)return;var ig=document.createElement('img');ig.src=CHARS[prof.a].src;ig.alt='';ig.style.cssText='height:18px;vertical-align:-4px;margin-right:6px';b.appendChild(ig);b.appendChild(document.createTextNode(prof.n+' · 바꾸기'))}
function markSel(){document.querySelectorAll('.cb').forEach(function(b,i){b.classList.toggle('sel',i===sel)})}
function openIntro(first){sel=prof?prof.a:0;$('nick').value=prof?prof.n:'';$('introx').style.display=first?'none':'inline-block';markSel();$('intro').classList.add('on')}
(function(){var g=$('cgrid');CHARS.forEach(function(c,i){var b=document.createElement('button');b.className='cb';b.setAttribute('aria-label',c.n);var im=document.createElement('img');im.src=c.src;im.alt='';b.appendChild(im);b.onclick=function(){sel=i;markSel()};g.appendChild(b)})})();
$('go').onclick=function(){var n=$('nick').value.trim().slice(0,10)||CHARS[sel].n;prof={a:sel,n:n,h:(prof&&prof.h!=null)?prof.h:Math.floor(Math.random()*360)};try{localStorage.setItem('prof',JSON.stringify(prof))}catch(e){}
  $('intro').classList.remove('on');paintMe();if(rm)rm.presence({a:prof.a,nn:prof.n});if(!booted)boot()};
$('introx').onclick=function(){$('intro').classList.remove('on')};$('melb').onclick=function(){openIntro(false)};$('mychg').onclick=function(){openIntro(false)};
var unread=0,chatOn=false;
function badge(){$('chb').textContent=unread?'채팅 ('+unread+')':'채팅'}
function openChat(){closeList();chatOn=true;unread=0;badge();$('chat').classList.add('on');var l=$('clog');l.scrollTop=l.scrollHeight;setTimeout(function(){$('cin2').focus()},50)}
function closeChat(){chatOn=false;$('chat').classList.remove('on')}
function onMsg(m){if(!m||typeof m.m!=='string')return;var l=$('clog'),d=document.createElement('div'),n=document.createElement('b');
  n.textContent=String(m.n||'').slice(0,10);n.style.color='hsl('+(((+m.c)||0)%360)+',75%,72%)';
  d.appendChild(n);d.appendChild(document.createTextNode(' : '+m.m.slice(0,200)));l.appendChild(d);
  while(l.children.length>100)l.removeChild(l.firstChild);l.scrollTop=l.scrollHeight;
  if(!chatOn){unread++;badge()}
  var el=m.u&&charEls[m.u];if(el){var sp=el.querySelector('.sp');if(!sp){sp=document.createElement('span');sp.className='sp';el.appendChild(sp)}
    sp.textContent=m.m.length>30?m.m.slice(0,30)+'…':m.m;clearTimeout(sp._t);sp._t=setTimeout(function(){sp.remove()},5000)}}
function sendChat(){var v=$('cin2').value.trim().slice(0,200);if(!v||!rm)return;
  var msg={n:prof.n,c:prof.h,m:v,t:NOW(),u:uid};(rm.say?rm.say(msg):Promise.resolve()).catch(function(e){$('lmsg').textContent='채팅 전송 실패: '+e.message});$('cin2').value=''}
$('pcb').onclick=openChat;$('chb').onclick=openChat;$('cclose').onclick=closeChat;$('csend').onclick=sendChat;
$('cin2').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();sendChat()}};
var lastMedia='',lt=0;
function setMedia(it){if(lastMedia===it.key||!('mediaSession' in navigator))return;lastMedia=it.key;
  try{navigator.mediaSession.metadata=new MediaMetadata({title:it.n,artist:'작은 방 · 같이 듣기'});
    navigator.mediaSession.setActionHandler('play',function(){cmd('play',loaded)});
    navigator.mediaSession.setActionHandler('pause',function(){cmd('pause',loaded)});
    navigator.mediaSession.setActionHandler('nexttrack',function(){cmd('skip',loaded)})}catch(e){}}
function leaveRoom(){stopP();try{if(rm)rm.leave()}catch(e){}
  rm=null;hp=null;amHost=false;code='';mine=[];qArr=[];lastMem=[];hostLost=0;seenChat={};lastTheme=-1;shown=-9;lastMedia='';
  Object.keys(charEls).forEach(function(k){charEls[k].remove();delete charEls[k]});
  $('clog').innerHTML='';closeChat();closeList();unread=0;badge();$('queue').innerHTML='';$('who').innerHTML='';$('roomimg').removeAttribute('src');
  try{navigator.mediaSession.metadata=null}catch(e){}
  try{localStorage.removeItem('lastRoom')}catch(e){}
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  $('lobby').classList.add('on')}
$('leave').onclick=function(){var b=$('leave');
  if(!lt){b.textContent='정말 나가기?';lt=setTimeout(function(){lt=0;b.textContent='나가기'},3000);return}
  clearTimeout(lt);lt=0;b.textContent='나가기';leaveRoom()};
document.addEventListener('visibilitychange',function(){if(document.visibilityState!=='visible'||!rm)return;
  var np=hp&&hp.presence.np;if(np&&!np.ps&&player&&player.playVideo){try{player.playVideo()}catch(e){}}update()});
window.addEventListener('beforeunload',function(e){if(rm){e.preventDefault();e.returnValue=''}});
function fmt(x){x=Math.max(0,Math.floor(x));var m=Math.floor(x/60),s=x%60;return m+':'+(s<10?'0':'')+s}
setInterval(function(){var np=hp&&hp.presence.np;if(!np||!player||loaded!==np.key){$('tm').textContent='';return}
  var it=qArr.filter(function(x){return x.key===np.key})[0];if(!it)return;
  var d=0,c=null;try{d=player.getDuration?player.getDuration():0;c=player.getCurrentTime?player.getCurrentTime():null}catch(e){}
  if(c!=null&&d>0)$('tm').textContent=fmt(c)+' / '+fmt(d);
  if(c!=null&&c>1)errRun=0;
  if(np.ps||lp)return;
  if(c!=null&&d>10&&c>=d-1.2)onEnded(it);
  else if(c==null&&Date.now()-startedAt>25000)onEnded(it,true)},1000);
$('cp').onclick=function(){var u=location.origin+location.pathname+'#'+code;
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){$('cp').textContent='복사됨'},function(){prompt('링크',u)});else prompt('링크',u);
  setTimeout(function(){$('cp').textContent='링크 복사'},1500)};
function openList(){closeChat();$('list').classList.add('on')}
function closeList(){$('list').classList.remove('on')}
$('lst').onclick=openList;$('lclose').onclick=closeList;
})();
