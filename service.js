const offers=[
['GitSensor dataset audit','Before training, get an HTML and JSON audit of your YOLO detection dataset, with file-level findings and suggested fixes.'],
['Facial recognition','Integrate face enrollment, liveness checks, and verification into a consent-based sign-in or attendance workflow.'],
['YOLO video analytics','Turn a camera feed into zone counts and tracking events with YOLO, OpenCV, and DeepSORT.'],
['Document AI & support','Build a local knowledge assistant, a batch PDF summarizer, or a Telegram bot that hands complex questions to your team.'],
['Python API development','Build Django or FastAPI services with input validation, database design, and recovery from provider outages.'],
['Web3 integrations','Compare routes, track orders, or display staking balances and rewards from smart contracts.']];
function inquire(i){location.assign('https://chenggong-li-engineering.chicislet129.chatgpt.site/?utm_source=github_pages&service='+i+'#contact')}
offers.forEach(([name,desc],i)=>{

 const o=document.createElement('div');
 o.innerHTML=(i<3?'<div class="photo pic'+i+'" aria-hidden="true"></div>':'')+'<h3>'+name+'</h3><p>'+desc+'</p><button class="more">Discuss a project</button>';
 o.querySelector('button').onclick=()=>inquire(i);$('.offers').append(o)
});
for(const [key,title] of [['parts','Parts inspection'],['fruit','Fruit sorting'],['parcel','Parcel counting']])$('#samples').insertAdjacentHTML('beforeend','<div><b>'+title+'</b><a target="_blank" href="'+key+'-before.html">Before</a><a target="_blank" href="'+key+'-after.html">After</a></div>');
async function post(route,data){
 await fetch('https://chenggong-li-engineering.chicislet129.chatgpt.site/api/visit',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true})
}
try{
const opt=$('#opt'),key='cg-optout';
const label=()=>opt.textContent=localStorage[key]?'Enable analytics':'Opt out of analytics';
opt.onclick=()=>{if(localStorage[key])localStorage.removeItem(key);else{localStorage[key]='yes';localStorage.removeItem('cg-visitor')}label()};label();
if(!localStorage[key]&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&location.protocol!=='file:'){
 const visitor=localStorage['cg-visitor']||(localStorage['cg-visitor']=crypto.randomUUID());
 const ref=document.referrer?new URL(document.referrer).hostname:'';
 post('visit',{visitor,ref:ref===location.hostname?'':ref,source:new URLSearchParams(location.search).get('utm_source')||''}).catch(()=>{});
}
}catch{}
