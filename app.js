const main=document.querySelector('main'),dialog=document.querySelector('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const key='mcs51-v1'
let state={read:{},answers:{},last:'learn/1/9'},run
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{document.querySelector('#storage').textContent='无法保存进度，请允许浏览器使用本地存储'}
}
const chapter=c=>C[c-1], topic=(c,p)=>chapter(c).topics.filter(t=>p?t[0]&&t[0]<=p:!t[0]).at(-1)
const concept=q=>topic(q.sc,q.p)
const from=q=>q.p?'第 '+q.sc+' 章 · 第 '+q.p+' 页':'题库补充'
const label=q=>'第 '+q.c+' 章 · '+q.kind+' '+q.no
const anchor=(url,text,cls='btn')=>'<a class="'+cls+'" href="#'+url+'">'+text+'</a>'
const btn=(text,fn,cls='',disabled=false)=>'<button class="'+cls+'" onclick="'+fn+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
const go=url=>location.hash.slice(1)===url?route():location.hash=url
const status=q=>state.answers[q.id],due=q=>status(q)?.due<=Date.now()
const chapterQs=c=>Q.filter(q=>q.c===c)
const icons=['M4 5h6l2 2 2-2h6v14h-6l-2 2-2-2H4ZM12 7v14','M5 5h14v14H5ZM9 9h6v6H9ZM8 2v3m8-3v3M8 19v3m8-3v3M2 8h3m-3 8h3m14-8h3m-3 8h3','M4 6l6 6-6 6m8 0h8','M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16','M13 2L4 14h7l-1 8 10-13h-8Z','M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 14l4-4M9 2h6m-3 0v4','M2 8h18l-4-4M22 16H4l4 4','M3 3h7v7H3ZM14 14h7v7h-7ZM14 3h7v7h-7ZM3 14h7v7H3Z']
const blurbs=['MCU、数制与开发工具','CPU、存储器与 I/O 端口','寻址、传送与程序控制','位操作、按键与数码管','中断优先级与服务程序','TMOD、初值与波形','帧格式、校验与波特率','总线、地址译码与转换器']
function chip(){
 let traces='',pins=''
 for(let i=0;i<10;i++){
  let x=i*18-81,d=i<5?-1:1
  for(let a=0;a<360;a+=90){
   let g='<g transform="rotate('+a+') translate('+x+' 0)">'
   traces+=g+'<path d="M0 102v'+(18+i%3*10)+'l'+d*(20+Math.abs(x)/2)+' 50v170" stroke="'+(i%3?'#4476b7':'#69d9e2')+'" fill="none"/><circle cy="'+(120+i%3*10)+'" r="2.7" fill="#96e9ff"/></g>'
   pins+=g+'<rect x="-5" y="83" width="10" height="28" rx="2" fill="url(#metal)"/></g>'
  }
 }
 return '<svg class="art" viewBox="0 0 520 280" aria-hidden="true"><defs><linearGradient id="metal"><stop stop-color="#607caa"/><stop offset=".55" stop-color="#f3fcff"/><stop offset="1" stop-color="#7792bb"/></linearGradient><linearGradient id="case" x2=".7" y2="1"><stop stop-color="#445a7c"/><stop offset="1" stop-color="#101f39"/></linearGradient></defs><g transform="translate(262 146) scale(1 .69) rotate(-31)">'+traces+pins+'<rect x="-96" y="-87" width="192" height="192" rx="12" fill="#061731"/><rect x="-96" y="-97" width="192" height="192" rx="12" fill="url(#case)" stroke="#9eb8e2" stroke-width="2"/><rect x="-84" y="-85" width="168" height="168" rx="7" fill="none" stroke="#728cb3"/><circle cx="-70" cy="-71" r="5" fill="#96efe2"/><g text-anchor="middle" font-family="Consolas,monospace"><text y="6" font-size="34" font-weight="bold" fill="white">MCS-51</text><text y="35" fill="#95e2df" font-size="14" letter-spacing="2">8 BIT MCU</text></g></g></svg>'
}
function home(){
 const done=Object.keys(state.read).length,total=C.reduce((n,c)=>n+c.topics.length,0)
 main.innerHTML='<div class="hero">'+chip()+'<div class="copy"><div class="kicker">MCS-51　/　2026–27–1</div><h1>单片机原理及应用</h1><p>8 章课程　·　494 页课件　·　150 道复习题</p><div class="actions">'+anchor(state.last,(done||state.visited?'继续学习':'开始学习')+'　→')+btn('随机检测 10 题','randomTest()')+'</div></div></div>'+
 '<div class="row section"><h2>章节学习</h2><span class="sub">已学 '+done+' / '+total+' 个知识点　 ·　'+anchor('review','待复习 '+Q.filter(due).length+' 题 →','link')+'</span></div><div class="grid">'+C.map(({name,topics,slides},i)=>{
 const c=i+1,n=topics.filter(t=>state.read[c+'-'+t[0]]).length
 return anchor('learn/'+c+'/'+(topics.find(t=>!state.read[c+'-'+t[0]])||topics[0])[0],'<div class="row"><div class="symbol"><svg viewBox="0 0 24 24" width="23" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[i]+'"/></svg></div><small class="mono">CH 0'+c+'</small></div><h3>'+name+'</h3><div class="sub">'+blurbs[i]+'</div><progress value="'+n+'" max="'+topics.length+'"></progress><div class="row"><small>'+slides.length+' 页 · '+chapterQs(c).length+' 题</small><small>'+n+'/'+topics.length+' 已学</small></div>','card')
 }).join('')+'</div>'
}
function fig(n,alt){return '<a target="_blank" rel="noopener" href="img/q'+n+'.png"><img class="fig" alt="'+alt+'" src="img/q'+n+'.png"></a>'}
function learn(c,p){
 const {name,topics,slides}=chapter(c),t=topic(c,p),i=topics.indexOf(t),id=c+'-'+t[0]
 const next=topics[i+1],nextURL=next?'learn/'+c+'/'+next[0]:'test/'+c
 const related=Q.filter(q=>q.sc===c&&concept(q)===t)
 state.last='learn/'+c+'/'+p;state.visited=true;save()
 const url='learn/'+c+'/'
 main.innerHTML='<div class="row"><h1>'+anchor('home','‹','link')+'　第 '+c+' 章　'+name+'</h1>'+anchor('test/'+c,'本章检测 →','btn primary')+'</div><div class="split"><aside class="panel">'+topics.map(x=>anchor(url+x[0],'<span>'+(state.read[c+'-'+x[0]]?'✓ ':'')+x[1]+'</span><small>'+(x[0]?'P'+x[0]:'补充')+'</small>','item '+(t===x?'active':''))).join('')+'</aside><section class="panel"><div class="row"><h2>'+t[1]+'</h2><small>'+(p?'课件 P'+t[0]+' – '+((next?.[0]||slides.length+1)-1):'题库补充')+'</small></div><p class="lesson">'+t[2]+'</p><div class="bar">'+btn(state.read[id]?'已学完 · 下一步 →':'标记已学并继续 →',"state.read['"+id+"']=true;save();go('"+nextURL+"')",'primary')+(related.length?btn('练习这 '+related.length+' 题','start(Q.filter(q=>q.sc==='+c+'&&concept(q)[0]==='+t[0]+'))'):'')+'</div>'+
 (p?'<div class="row section"><strong>课件原页</strong><div class="bar">'+btn('上一页',"go('"+url+(p-1)+"')",'',p===1)+'<select aria-label="跳转页码" onchange="go(\''+url+'\'+this.value)">'+slides.map((s,k)=>'<option '+(k+1===p?'selected':'')+' value="'+(k+1)+'">'+(k+1)+' / '+slides.length+'</option>').join('')+'</select>'+btn('下一页',"go('"+url+(p+1)+"')",'',p===slides.length)+'</div></div>'+(c===1&&p===1?'<p>课程封面已省略班级联系方式。</p>':'<a target="_blank" rel="noopener" href="img/'+c+'-'+p+'.webp"><img class="slide" src="img/'+c+'-'+p+'.webp" alt="第 '+c+' 章第 '+p+' 页，点击放大"></a>'):'')+
 (related.length?'<h3 class="section">关联题目</h3>'+rows(related):'')+'</section></div>'
 const side=main.querySelector('aside');side.scrollLeft=side.querySelector('.active').offsetLeft-side.offsetLeft
}
function rows(list){return list.map(q=>btn('<span>'+label(q)+'　'+esc(q.t.slice(0,36))+(q.t.length>36?'…':'')+'</span><small>'+(status(q)?status(q).ok?'答对':'待巩固':'未做')+'</small>','single('+q.id+')','item')).join('')}

function test(c=0){
 const kinds=[...new Set(Q.map(q=>q.kind))]
 main.innerHTML='<h1>题库检测</h1><div class="panel"><div class="row"><h2>选题练习</h2><small>已做 '+Q.filter(status).length+' / 150　·　最近一次答对 '+Q.filter(q=>status(q)?.ok).length+' 题</small></div><div class="actions"><select id="ch" aria-label="章节" onchange="filterBank()"><option value="0">全部章节</option>'+C.map((v,i)=>'<option value="'+(i+1)+'" '+(c===i+1?'selected':'')+'>'+(i+1)+'　'+v.name+'</option>').join('')+'</select><select id="kind" aria-label="题型" onchange="filterBank()"><option value="">全部题型</option>'+kinds.map(k=>'<option>'+k+'</option>').join('')+'</select><label><input type="checkbox" id="fresh" onchange="filterBank()"> 只看未做</label></div><div class="actions" id="start"></div></div><section class="panel" id="list"></section>'
 filterBank()
}
let pool=[]
function filterBank(){
 const c=+document.querySelector('#ch').value,k=document.querySelector('#kind').value
 pool=Q.filter(q=>(!c||q.c===c)&&(!k||q.kind===k)&&(!document.querySelector('#fresh').checked||!status(q)))
 document.querySelector('#start').innerHTML=btn('按顺序练习 · '+pool.length+' 题','start(pool)','primary',!pool.length)+btn('随机抽取 '+Math.min(10,pool.length)+' 题','randomTest(pool)','',!pool.length)+btn('全卷重点 5 题','start(Q.filter(q=>q.hot))','warn')
 document.querySelector('#list').innerHTML=pool.length?rows(pool):'当前没有符合条件的题目，请调整筛选条件。'
}
function randomTest(list=Q){
 const arr=[...list]
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
 start(arr.slice(0,10))
}
function single(id){dialog.close();start(Q.filter(q=>q.id===id))}
function start(list){
 run={list,index:0,wrong:[],back:location.hash.slice(1)||'home'}
 go('quiz')
}
function current(){return run.list[run.index]}
function solution(q){
 const answer=q.o.length?q.a+'　'+q.o['√×'.includes(q.a)?'√×'.indexOf(q.a):'ABCD'.indexOf(q.a)]:q.a
 return (q.note?'<div class="note warn"><strong>解题提示与勘误</strong><pre>'+esc(q.note)+'</pre></div>':'')+
 '<h3>题库参考答案</h3>'+(q.id===560?fig(568,'参考接线图'):'')+'<pre>'+esc(answer)+'</pre>'+(q.id===497?fig(499,'初值公式'):'')+
 '<div class="note"><div class="row"><b>'+concept(q)[1]+'</b><a class="link" target="_blank" rel="noopener" href="#learn/'+q.sc+'/'+q.p+'">'+from(q)+' ↗</a></div>'+concept(q)[2]+'</div>'
}
function quiz(){
 if(!run)return go('test')
 const q=current(),n=run.list.length
 if(!q){
 main.innerHTML='<div class="quiz panel"><small>本轮完成</small><h1>答对 '+(n-run.wrong.length)+' / '+n+' 题</h1><p>本轮错题 '+run.wrong.length+' 道。自评结果计入统计。</p><div class="actions">'+(run.wrong.length?btn('重做本轮错题','startAgain()','primary'):'')+anchor('review','查看复习安排')+anchor(run.back,'返回')+'</div>'+rows(run.wrong)+'</div>';return
 }
 const figures=q.id===560?fig(565,'扩展电路待连线'):q.id===582?[584,593,602].map((x,i)=>'<b>情况 '+(i+1)+'</b>'+fig(x,'情况 '+(i+1))).join(''):''
 main.innerHTML='<div class="quiz"><div class="row">'+anchor(run.back,'‹ 退出本轮','link')+'<b>'+(run.index+1)+' / '+n+'</b></div><progress value="'+(run.index+1)+'" max="'+n+'"></progress><section class="panel"><div class="bar"><b class="eyebrow">'+label(q)+'</b><small>题库 P'+q.wp+'</small>'+(q.hot?'<span class="tag">重点</span>':'')+'</div><div class="stem">'+esc(q.t)+'</div>'+figures+
 (q.o.length?q.o.map((o,i)=>btn('<b>'+(q.kind==='判断'?'√×':'ABCD')[i]+'</b>'+esc(o),'pick('+i+')','option')).join(''):'<textarea aria-label="我的答案" placeholder="写下思路或代码，也可以在纸上作答后对照答案。"></textarea>'+btn('查看答案并自评','reveal(this)','primary'))+'<div id="feedback" aria-live="polite"></div></section></div>'
}
function startAgain(){const back=run.back;start(run.wrong);run.back=back}
function pick(i){
 const q=current(),j=(q.kind==='判断'?'√×':'ABCD').indexOf(q.a)
 main.querySelectorAll('.option').forEach((el,k)=>{el.disabled=true;if(k===j)el.classList.add('good');else if(k===i)el.classList.add('bad')})
 grade(i===j)
}
function reveal(el){
 el.remove()
 document.querySelector('#feedback').innerHTML='<br>'+solution(current())+'<div class="bar">'+btn('还没掌握','grade(false)','bad')+btn('回答正确','grade(true)','good')+'</div>'
}
function grade(ok){
 const q=current(),old=status(q),now=Date.now()
 if(!ok)run.wrong.push(q)
 const level=ok?Math.min(3,(old?.level||0)+(old?.due>now?0:1)):0
 const days=[0,1,3,7][level]
 state.answers[q.id]={ok,level,due:ok&&old?.due>now?old.due:now+days*86400000}
 save()
 document.querySelector('#feedback').innerHTML='<div class="feedback '+(ok?'good':'bad')+'"><b>'+(ok?'回答正确':'需要巩固')+'</b>　'+(ok?'下次复习 '+new Date(status(q).due).toLocaleDateString():'已加入错题复习')+'</div>'+solution(q)+btn(run.index+1===run.list.length?'查看结果 →':'下一题 →','advance()','primary')
 if(!q.o.length)document.querySelector('#feedback button').focus()
}
function advance(){run.index++;quiz();scrollTo(0,0)}
function review(){
 const now=Q.filter(due),later=Q.filter(q=>status(q)&&!due(q)).sort((a,b)=>status(a).due-status(b).due)
 main.innerHTML='<h1>错题复习</h1><div class="panel"><div class="row"><h2>待复习 '+now.length+' 题</h2>'+(now.length?btn('开始复习 →','start(Q.filter(due))','primary'):anchor('test','去做题 →','btn primary'))+'</div><p class="sub">答错立即重练。答对后依次间隔 1、3、7 天复习，之后每 7 天重复。提前答对保留原计划。</p>'+rows(now)+'</div>'+(later.length?'<div class="panel"><h2>后续安排</h2>'+later.map(q=>btn('<span>'+label(q)+'　'+concept(q)[1]+'</span><small>'+new Date(status(q).due).toLocaleString()+'</small>','single('+q.id+')','item')).join('')+'</div>':'')
}
function searchBox(){dialog.showModal();dialog.querySelector('input').focus()}
function searchFor(s){
 s=s.trim().toLowerCase()
 const hit=x=>x.toLowerCase().includes(s)
 const out=[]
 if(s)C.forEach(({topics,slides},i)=>{
 const entry=(p,title)=>out.push(anchor('learn/'+(i+1)+'/'+p,'第 '+(i+1)+' 章 · '+title,'item'))
 topics.forEach(([p,n,b])=>{if(hit(n+b))entry(p,n)})
 slides.forEach((v,j)=>{if(hit(v)){let k=v.toLowerCase().indexOf(s);entry(j+1,'P'+(j+1)+'　'+esc(v.slice(Math.max(0,k-10),k+35)))}})
 })
 document.querySelector('#hits').innerHTML=s?(out.join('')+rows(Q.filter(q=>hit(q.t+q.o.join(''))))||'未找到匹配内容。'):''
}
dialog.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()})
function route(){
 let [page,c,p]=location.hash.slice(1).split('/')
 const nav=page==='test'||page==='quiz'?'test':page==='review'?'review':'home'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+nav))
 if(page==='learn'&&chapter(+c)&&topic(+c,+p)&&+p<=chapter(+c).slides.length&&Number.isInteger(+p))learn(+c,+p)
 else if(page==='test')test(+c)
 else if(page==='quiz')quiz()
 else if(page==='review')review()
 else home()
 scrollTo(0,0)
}
window.onhashchange=route
route()
