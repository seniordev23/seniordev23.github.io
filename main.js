const $=s=>document.querySelector(s);
const data=[
['Offline Multilingual RAG','AI / ML','Search private documents and get answers with citations, entirely on local hardware.','Documents can change without the whole collection needing a rebuild. The indexer processes only new or modified files, converts passages into BGE-M3 embeddings, and stores them in Qdrant. Ollama generates answers from the retrieved passages.','I added 13 tests covering language handling, embedding failures, and OCR fallback from GPU to CPU.','Python,Qdrant,Ollama,BGE-M3','RAG-offline'],
['GhostyCash','Web3','Quote, order, and tracking APIs for a platform that processed over $300 million in swaps.','I led backend development and built Django REST endpoints for the full swap lifecycle. Users could request a quote, place an order, and follow its progress.','I also connected a staking dashboard to smart contracts with wagmi so users could check balances, deposits, and rewards.','Django REST Framework,Python,wagmi'],
['Live Camera Analytics','AI / ML','Track moving objects and count them within custom zones in a live video feed.','I combined YOLO detections with DeepSORT tracking in OpenCV. Tracking IDs link detections across frames so the system can follow individual objects as they move.','Each event records a zone, object class, and tracking ID. This makes the output useful for downstream analysis without reviewing the full video.','Python,OpenCV,YOLO,DeepSORT'],
['MuteSwap','Backend','A Telegram support assistant with product search and a handoff to human support.','I split product documentation into passages and indexed MiniLM embeddings in ChromaDB. A FastAPI endpoint connected Telegram to LangChain and OpenAI.','For requests that needed human follow-up, I built a ticket workflow to gather order details. I also added wallet address checks, rate limits, and circuit breakers to swap APIs.','FastAPI,LangChain,ChromaDB,OpenAI'],
['HoudiniSwap','Web3','Compare cross-chain swap routes to find lower fees across liquidity providers.','I built a quote engine that compared fees across available routes. This gave users a way to evaluate costs before placing a swap.','I also integrated staking contracts so users could track their token deposits and rewards.','Cross-chain swaps,Smart contracts,Staking'],
['Offline PDF Summarizer','Backend','Process digital and scanned PDFs in batches with a local language model.','I built a Python tool that extracts document metadata and summaries. It uses PyMuPDF for digital documents and Tesseract OCR for scans.','Each document gets its own JSON output. A batch report identifies failures so users can retry individual documents without losing completed results.','Python,PyMuPDF,Tesseract,Ollama','PDF-summarizer']];
data.push(['Makeabl','AI / ML','Facial recognition and background removal for guest photography.','As CTO I built Python and Django services for facial recognition and background removal. I worked with frontend engineers to bring both features into the application.','I designed PostgreSQL and MySQL schemas and supported deployment behind Nginx.','Python,Django,PostgreSQL,Nginx'],['GitSensor','AI / ML','Catch invalid YOLO labels, split leakage, and duplicate images before training.','Run a local audit through a Windows app or command line. GitSensor produces an HTML report for review and JSON for automated checks.','Across three synthetic test sets, GitSensor flagged all 12 seeded problems in 180 images. The reports distinguish errors from findings that need human review.','Python,Pillow,YOLO','gitsensor-yolo-auditor']);
const web={1:['ghosty','https://ghosty.cash'],3:['mute','https://muteswap.com'],4:['docs','https://houdini.com/'],6:['makeabl','https://www.makeabl.com/']};
const jobs=[
['Mar 2024 – Jul 2026','MuteSwap','Backend & AI Chatbot Developer','Built a retrieval-based support assistant and cross-chain APIs alongside my role at GhostyCash.'],
['May 2023 – Jul 2026','GhostyCash','Lead Backend Developer','Led backend engineering for swap orders, quotes, and transaction tracking. Integrated staking contracts into a user dashboard.'],
['Jan 2022 – Apr 2023','HoudiniSwap','Lead Backend Developer','Built a route comparison engine for cross-chain trading and integrated staking contracts.'],
['Jan 2018 – Dec 2021','Makeabl','Chief Technology Officer','Built facial recognition and background removal services, designed database schemas, and helped deploy image processing services behind Nginx.'],
['Aug 2016 – Jan 2018','Ausfinex','Lead AI/ML Developer','Combined document OCR and facial recognition in a Django and React identity verification workflow.'],
['Before Aug 2016','Zyfesco','Full-Stack Developer','']];
$('.jobs').innerHTML=jobs.map(([t,c,r,p])=>'<article><time>'+t+'</time><div><h3>'+c+'</h3><small>'+r+'</small></div><p>'+p+'</p></article>').join('');
$('.skills').innerHTML=[['Backend engineering','Python, Django REST Framework, FastAPI, Flask, Node.js, PostgreSQL, Redis'],['Generative AI','LangChain, OpenAI API, Sentence Transformers, ChromaDB, Qdrant, Ollama'],['Computer vision','PyTorch, OpenCV, YOLO, DeepSORT, OCR'],['Web3','Solidity, wagmi, viem, smart contracts, staking, cross-chain swaps'],['Infrastructure','Docker, Nginx, Jenkins, AWS, Azure, Google Cloud'],['Education','B.S. in Computer Science, Shenyang Ligong University · 2009–2013']].map(([a,b])=>'<div><h3>'+a+'</h3><p>'+b+'</p></div>').join('');
const modal=$('dialog');
function show(i){
 const [name,cat,summary,detail,outcome,tools,link]=data[i];
 $('dialog div').innerHTML='<div class="category">'+cat+'</div><h2 id="case">'+name+'</h2><strong>'+summary+'</strong><p>'+detail+'</p><p>'+outcome+'</p><div class="tags">'+tools.split(',').map(t=>'<b>'+t+'</b>').join('')+'</div>'+(link?'<div class="actions"><a class="btn" href="https://github.com/seniordev23/'+link+'">View on GitHub</a></div>':'');
 if(i===7)$('dialog h2').insertAdjacentHTML('afterend','<a href="gitsensor.png" target="_blank" rel="noopener"><img class="preview" src="gitsensor.png" alt="GitSensor sample audit"></a>');
 if(web[i]){
 const [src,url]=web[i];
 $('dialog h2').insertAdjacentHTML('afterend','<a href="'+src+'.jpg" target="_blank"><img class="preview" src="'+src+'.jpg" alt="'+name+' screenshot"></a><small>'+(i===4?'Official Houdini documentation · ':'')+'Select screenshot to enlarge</small>');
 $('dialog div').insertAdjacentHTML('beforeend','<div class="actions"><a class="btn" href="'+url+'" target="_blank" rel="noopener">Visit '+name+'</a></div>')
 }
 $('dialog div').insertAdjacentHTML('beforeend','<button class="more ask">Request similar work</button>');
 $('.ask').onclick=()=>{modal.close();inquire([3,5,2,3,5,3,1,0][i])};
 modal.setAttribute('aria-labelledby','case');modal.showModal()
}
$('.close').onclick=()=>modal.close();
modal.onclick=e=>{const r=modal.getBoundingClientRect();if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()};
function render(filter){
 $('.cards').replaceChildren();
 [1,3,6,4,7,2,0,5].forEach(i=>{const [name,cat,summary]=data[i];
 if(filter!=='All'&&filter!==cat)return;
 let card=document.createElement('button');card.className='card';card.innerHTML='<canvas aria-hidden="true" width="900" height="580" class="cover"></canvas><div class="category">'+cat+'</div><h3>'+name+'</h3><p>'+summary+'</p><div class="more">View project</div>';
 card.onclick=()=>show(i);$('.cards').append(card);if(web[i])card.firstChild.outerHTML='<img class="cover" src="'+web[i][0]+'.jpg" alt="'+name+(i===4?' documentation':' website')+'">';else if(i===7)card.firstChild.outerHTML='<img class="cover" src="gitsensor.png" alt="GitSensor YOLO audit with sample gear annotations">';else if(i===2)card.firstChild.outerHTML='<div class="cover photo pic'+(i===7?0:2)+'"></div>';else paint(card.firstChild,i);if(web[i])card.querySelector(".category").textContent=cat+" / "+(i===4?"Official docs":new URL(web[i][1]).hostname.replace("www.",""))
 })
}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{$('.filters [aria-pressed=true]').setAttribute('aria-pressed',false);b.setAttribute('aria-pressed',true);render(b.textContent)});
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false)};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText('chenggong.meta@gmail.com');$('#copy').textContent='Copied'}catch{prompt('Copy email','chenggong.meta@gmail.com')}setTimeout(()=>$('#copy').textContent='Copy email',1800)};
const tau=2*Math.PI,{cos,sin}=Math;
function paint(c,i){
 const g=c.getContext('2d'),bg=['#111822','#ff5836','#104a42','#d3cdfc','#16233a','#e6e7e2'][i];
 g.fillStyle=bg;g.fillRect(0,0,900,580);g.translate(450,290);
 const path=(pts,color,w=2,fill='')=>{g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.strokeStyle=color;g.lineWidth=w;if(fill){g.fillStyle=fill;g.fill()}g.stroke()};
 if(i===0||i===4){
 for(let j=0;j<75;j++){
 let pts=[];for(let k=-460;k<=460;k+=4){pts.push([k,135*sin(k/143+j*.037)+65*cos(k/88-j*.023)+j*3.5-130])}
 path(pts,i?'#a4aaff88':'#91edf8a8',1.3)
 }
 }else if(i===1||i===5){
 g.transform(1,.45,-1,.45,0,0);
 for(let j=3;j>=0;j--){g.save();g.translate(-75+j*50,-75+j*50);g.strokeStyle=i===1?'#41190e':'#242932';g.lineWidth=3;g.fillStyle=i===1?['#ffcfb3','#ff9871','#ff7144','#f74c26'][j]:'#fff';g.beginPath();g.roundRect(-152,-152,304,304,26);g.fill();g.stroke();for(let m=-120;m<=120;m+=20)path([[-115,m],[115,m]],'#0003',1);g.restore()}
 }else if(i===2){
 g.rotate(-.23);for(let j=-7;j<7;j++){g.fillStyle=j%2?'#277160':'#216956';g.fillRect(j*100,-600,100,1200)}
 g.strokeStyle='#fcffdcab';g.lineWidth=4;g.beginPath();g.arc(0,0,142,0,tau);g.stroke();path([[0,-500],[0,500]],'#fcffdcab',4);g.rotate(.23);
 for(let [x,y,k] of [[-231,-100,1],[-95,122,0],[201,80,1],[72,-143,0],[343,-135,1],[-351,155,0]]){
 g.fillStyle=k?'#ff682d':'white';g.beginPath();g.arc(x,y,21,0,tau);g.fill();g.strokeStyle='#ceff68';g.strokeRect(x-41,y-41,82,82);g.fillStyle='#ceff68';g.fillRect(x-41,y-64,45,22);g.fillStyle='#123';g.font='bold 18px monospace';g.fillText('ID'+Math.abs(x%10),x-36,y-47)}
 }else{for(let j=0;j<26;j++){g.rotate(.13);g.beginPath();g.ellipse(75,0,220,110,0,0,tau);g.strokeStyle='#3b207d';g.lineWidth=3;g.stroke()}}
}
render('All');
const mesh=$('#mesh'),ctx=mesh.getContext('2d'),motion=$('#motion');
let active=!matchMedia('(prefers-reduced-motion: reduce)').matches,phase=0,last=0;
function draw(){
 let w=mesh.clientWidth,h=mesh.clientHeight,d=Math.min(2,devicePixelRatio);
 if(mesh.width!==Math.round(w*d)||mesh.height!==Math.round(h*d)){mesh.width=Math.round(w*d);mesh.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,w*d/2,h*d/2);ctx.clearRect(-w/2,-h/2,w,h);
 ctx.fillStyle='#b9baba';
 for(let x of [-1,1])for(let y of [-1,1]){if(x>0&&y>0)continue;let a=w*.435*x,b=h*.39*y;ctx.fillRect(a-5,b,11,1);ctx.fillRect(a,b-5,1,11)}
 let scale=Math.min(w*.121,h*.135);
 ctx.scale(scale,scale);ctx.rotate(.28+sin(phase)*.17);
 const f=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)];
 let rows=[];
 for(let j=0;j<410;j++){
 let t=j*tau/410,p=f(t),q=f(t+.001),[a,b,c]=q.map((v,i)=>v-p[i]),m=Math.hypot(a,b),l=Math.hypot(a,b,c);
 rows.push([p,t,b/m,-a/m,-a*c/m/l,-b*c/m/l,m/l])
 }
 rows.sort((r,s)=>r[0][2]-s[0][2]);
 for(let [[x,y,z],t,u,v,a,b,c] of rows){
 let r=.73+.16*cos(3*t+phase);
 ctx.fillStyle=sin(t+.35+sin(phase)*.18)>.34?'#f33e19':'#171923';
 for(let j=0;j<76;j++){
 let s=j*tau/76+phase*.4+t*2,cs=cos(s),sn=sin(s);
 let size=(.028+.007*(z+c*sn))*(1+.24*sin(s*3));
 ctx.fillRect(x+r*(u*cs+a*sn),y+.18+r*(v*cs+b*sn),size,size)
 }}
}
function tick(now){if(!active)return;if(now-last>45){phase+=.014;last=now;draw()}requestAnimationFrame(tick)}
function sync(){motion.classList.toggle('paused',!active);motion.setAttribute('aria-label',active?'Pause animation':'Play animation');if(active)requestAnimationFrame(tick)}
motion.onclick=()=>{active=!active;sync()};new ResizeObserver(draw).observe(mesh);sync();

