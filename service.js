const offers=[
 [
  "GitSensor dataset audit",
  "Check YOLO labels, duplicate images, invalid boxes and train/validation overlap before training. Get a file-by-file HTML report and machine-readable JSON."
 ],
 [
  "Face recognition & ID checks",
  "Build a consent-based enrollment workflow that compares a live face with an ID photo. Include liveness checks and an admin review panel."
 ],
 [
  "YOLO video analytics",
  "Detect and track objects across frames, count activity in custom zones and export events with class and tracking IDs."
 ],
 [
  "Document AI & support",
  "Turn a private document collection into a searchable assistant or connect a Telegram support bot to your existing ticket workflow."
 ],
 [
  "Python backend development",
  "Build Django or FastAPI services with database design, request validation and recovery from provider outages."
 ],
 [
  "Web3 integrations",
  "Compare cross-chain swap routes, track transactions and show staking balances and rewards from smart contracts."
 ],
 [
  "Card & tile recognition",
  "Identify playing cards and mahjong tiles in images using YOLO, OpenCV, Python and C++. Tailor the detector to your deck and camera setup."
 ],
 [
  "Panorama stitching",
  "Combine overlapping photos into wide panoramas. Choose finished images or a desktop application with controls for your workflow."
 ],
 [
  "Watermark removal software",
  "Build a desktop tool to remove outdated overlays from images you own or have permission to modify."
 ],
 [
  "Mobile liveness checks",
  "Add guided camera capture and anti-spoofing checks to an iPhone or Android onboarding flow."
 ],
 [
  "Music apps for iOS & Android",
  "Develop a cross-platform music app with React Native, from the library and track list to the playback screen."
 ],
 [
  "Mobile app development",
  "Build and maintain iPhone and Android apps with a shared React Native codebase and API integration."
 ],
 [
  "OCR & document capture",
  "Extract text from scanned files or phone camera images with Tesseract. Add review and export workflows for desktop or mobile."
 ],
 [
  "Custom AI & machine learning",
  "Build an image processing or object detection model around your examples and evaluate it against representative test cases."
 ],
 [
  "Python desktop tools",
  "Replace repetitive data collection and processing steps with a PyQt or Tkinter application for your team."
 ]
];
function inquire(i){location.assign('https://chenggong-li-engineering.chicislet129.chatgpt.site/?utm_source=github_pages&service='+i+'#contact')}
offers.forEach(([name,desc],i)=>{

 const o=document.createElement('div');
 o.innerHTML=(i===0?'<img class="cover" src="gitsensor.png" alt="GitSensor dataset checks" style="margin-bottom:22px;object-fit:contain">':i<3?'<div class="photo pic'+i+'" aria-hidden="true"></div>':'')+'<h3>'+name+'</h3><p>'+desc+'</p><button class="more">Discuss a project</button>';
 o.querySelector('button').onclick=()=>inquire(i);$('.offers').append(o)
});
for(const [key,title] of [['parts','Parts inspection'],['fruit','Fruit sorting'],['parcel','Parcel counting']])$('#samples').insertAdjacentHTML('beforeend','<div><b>'+title+'</b><a target="_blank" href="'+key+'-before.html">Before</a><a target="_blank" href="'+key+'-after.html">After</a></div>');
async function post(route,data){
 await fetch('https://chenggong-li-engineering.chicislet129.chatgpt.site/api/visit',{method:'POST',credentials:'omit',body:JSON.stringify(data),keepalive:true})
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
