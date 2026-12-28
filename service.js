const gallery=[
  {
    "name": "GitSensor dataset audit",
    "description": "Check YOLO labels, duplicate images, invalid boxes and train/validation overlap before training. Get a file-by-file HTML report and machine-readable JSON.",
    "image": "/gitsensor.png",
    "caption": "GitSensor product screenshot",
    "details": "Before you pay for another training run, I check your YOLO detection dataset for broken images, missing labels, invalid class IDs, duplicate boxes and images shared across splits. I distinguish errors from items that need review, such as a missing label on a genuine background image.",
    "deliverables": "You get a readable HTML report and a JSON file with the affected paths and suggested fixes. The scanner runs locally. On three synthetic datasets totaling 180 images it flagged all 12 seeded issues.",
    "brief": "Tell me your image count, class list and folder layout. The audit covers axis-aligned detection boxes, not masks, poses or rotated boxes."
  },
  {
    "name": "Face recognition & ID checks",
    "description": "Build a consent-based enrollment workflow that compares a live face with an ID photo. Include liveness checks and an admin review panel.",
    "image": "/face-check.jpg",
    "caption": "AI-generated illustration",
    "details": "I build enrollment flows that capture an ID document and a live face with the user\u2019s permission. The application checks capture quality, compares the face with the ID photo and routes uncertain cases to a reviewer.",
    "deliverables": "The scope can include iOS and Android capture screens, a web API and a staff review panel. We agree on consent, retention and who can view each record before integrating the system.",
    "brief": "Describe your registration flow, supported documents and target devices. Please leave real ID images out of the enquiry."
  },
  {
    "name": "YOLO video analytics",
    "description": "Detect and track objects across frames, count activity in custom zones and export events with class and tracking IDs.",
    "image": "/industrial-vision.jpg",
    "caption": "AI-generated illustration",
    "details": "I use YOLO to detect objects and DeepSORT to follow them between frames. You define the zones that matter, such as a loading bay, a conveyor or a doorway. The system records each object\u2019s class, track ID and zone.",
    "deliverables": "I can deliver annotated sample footage, counts by zone and an event feed for your dashboard. We review missed detections and double counts under different lighting and camera angles.",
    "brief": "Include the object types, camera resolution, approximate frame rate and the event you want to count."
  },
  {
    "name": "Document AI & support",
    "description": "Turn a private document collection into a searchable assistant or connect a Telegram support bot to your existing ticket workflow.",
    "image": "/document-search.jpg",
    "caption": "AI-generated illustration",
    "details": "I turn manuals, product guides and support articles into searchable passages. A retrieval step selects relevant sections before the language model drafts an answer with references. For offline collections I use local embeddings, Qdrant and Ollama.",
    "deliverables": "For customer support, I can connect a Telegram assistant to a FastAPI service and collect order details for human follow-up. For document processing, I can add OCR and structured batch summaries.",
    "brief": "Tell me your file types, languages, update frequency and whether documents must stay on your network."
  },
  {
    "name": "Python backend development",
    "description": "Build Django or FastAPI services with database design, request validation and recovery from provider outages.",
    "image": "/python-api.jpg",
    "caption": "AI-generated illustration",
    "details": "I design REST endpoints around the steps your users take, from submitting a request to checking its status. I use Django REST Framework or FastAPI, model the data in PostgreSQL or MySQL and define how the API handles invalid input.",
    "deliverables": "For third-party integrations I can add timeouts, rate limits and circuit breakers. Deliverables can include an API specification, example requests, automated tests and deployment notes.",
    "brief": "Describe the clients that will use the API, existing integrations and expected request volume."
  },
  {
    "name": "Web3 integrations",
    "description": "Compare cross-chain swap routes, track transactions and show staking balances and rewards from smart contracts.",
    "image": "/ghosty.jpg",
    "caption": "GhostyCash website screenshot",
    "details": "I connect applications to swap providers and smart contracts. A quote service can compare fees across routes, validate destination addresses and track an order after submission.",
    "deliverables": "For staking products I use contract reads to display wallet balances, deposited tokens and rewards. The interface can distinguish a pending transaction from a failed provider request.",
    "brief": "List the networks, providers and public contract addresses in scope. Never include private keys or recovery phrases."
  },
  {
    "name": "Card & tile recognition",
    "description": "Identify playing cards and mahjong tiles in images using YOLO, OpenCV, Python and C++. Tailor the detector to your deck and camera setup.",
    "image": "/cards.jpg",
    "caption": "AI-generated illustration",
    "details": "I build detectors for playing cards and mahjong tiles using Python, OpenCV, C++ and YOLO. The detector locates visible cards or tiles and identifies each one against your deck or tile set.",
    "deliverables": "We test sample images with rotated cards, partial overlap, glare and different table backgrounds. The output can include annotated frames, predicted labels, confidence scores and bounding boxes for a desktop application.",
    "brief": "Describe your deck, camera position and whether you need single-image analysis or a live feed."
  },
  {
    "name": "Panorama stitching",
    "description": "Combine overlapping photos into wide panoramas. Choose finished images or a desktop application with controls for your workflow.",
    "image": "/panorama.jpg",
    "caption": "AI-generated illustration",
    "details": "I combine overlapping photographs into a wide view by matching shared features, aligning frames and blending seams. I review the result for ghosting, exposure changes and distortion around the edges.",
    "deliverables": "You can request finished panoramas from an existing photo set or a reusable desktop tool with image selection, preview and export controls. Custom workflows can include batch processing and handover documentation.",
    "brief": "Tell me how the images were captured, how much they overlap and the output size you need."
  },
  {
    "name": "Watermark removal software",
    "description": "Build a desktop tool to remove outdated overlays from images you own or have permission to modify.",
    "image": "/image-cleanup.jpg",
    "caption": "AI-generated illustration",
    "details": "I build image cleanup tools for material you own or are authorized to edit. The workflow identifies a retired logo, date stamp or other overlay and reconstructs the marked area using the surrounding image.",
    "deliverables": "A desktop interface can preview edits before export and apply a repeatable mask across a batch. I flag difficult areas where texture or hidden detail cannot be recovered reliably.",
    "brief": "Describe the overlay, whether it moves between images, and the formats you need to process."
  },
  {
    "name": "Mobile liveness checks",
    "description": "Add guided camera capture and anti-spoofing checks to an iPhone or Android onboarding flow.",
    "image": "/liveness.jpg",
    "caption": "AI-generated illustration",
    "details": "I integrate live face capture into iPhone and Android apps. The interface guides framing and lighting, requests a new capture when quality is low and returns a liveness result for your onboarding flow.",
    "deliverables": "This can run as a standalone camera step or connect to a registration service. I can provide mobile source code, integration notes and a device test plan for the agreed platforms.",
    "brief": "Specify the devices and OS versions you support, and whether the check must run on-device or through a server."
  },
  {
    "name": "Music apps for iOS & Android",
    "description": "Develop a cross-platform music app with React Native, from the library and track list to the playback screen.",
    "image": "/music.jpg",
    "caption": "AI-generated illustration",
    "details": "I build React Native music apps that let listeners browse a catalog, open a track and control playback on iOS and Android. The interface can connect to a licensed streaming catalog or your own audio library.",
    "deliverables": "The scope can include search, queue management, cover art and playback controls. I test how the player behaves when a call interrupts audio or a network connection drops.",
    "brief": "Tell me where your audio is hosted, how listeners sign in and which playback features are essential."
  },
  {
    "name": "Mobile app development",
    "description": "Build and maintain iPhone and Android apps with a shared React Native codebase and API integration.",
    "image": "/mobile.jpg",
    "caption": "AI-generated illustration",
    "details": "I develop iPhone and Android applications with a shared React Native codebase. I map the main user journey, build the screens and connect them to your APIs, with device-specific handling for permissions and camera access.",
    "deliverables": "I can deliver a working feature, an initial release or updates to an existing app. Handover can include source code, build instructions and a checklist for testing on both platforms.",
    "brief": "Share your priority screens, current backend and any device features the app depends on."
  },
  {
    "name": "OCR & document capture",
    "description": "Extract text from scanned files or phone camera images with Tesseract. Add review and export workflows for desktop or mobile.",
    "image": "/ocr.jpg",
    "caption": "AI-generated illustration",
    "details": "I build OCR workflows for scanned documents and mobile camera captures. I use image processing to straighten pages and improve contrast before extracting text with Tesseract.",
    "deliverables": "The results can appear in a desktop or mobile review screen, with uncertain fields highlighted for correction. I can map approved values into JSON, CSV or an existing database.",
    "brief": "Describe the document layouts, languages, fields and export format. Redacted examples are enough for an initial review."
  },
  {
    "name": "Custom AI & machine learning",
    "description": "Build an image processing or object detection model around your examples and evaluate it against representative test cases.",
    "image": "/machine-learning.jpg",
    "caption": "AI-generated illustration",
    "details": "I start with a specific decision, such as identifying a part or spotting a visible defect. I review sample coverage and label quality, then develop an OpenCV pipeline or train an object detector against representative examples.",
    "deliverables": "I evaluate missed detections and false alarms on a separate test set and share annotated examples. Depending on your deployment needs, the result can run as a Python service or inside a desktop application.",
    "brief": "Tell me which errors are most costly, what examples you have and where the model needs to run."
  },
  {
    "name": "Python desktop tools",
    "description": "Replace repetitive data collection and processing steps with a PyQt or Tkinter application for your team.",
    "image": "/desktop-tools.jpg",
    "caption": "AI-generated illustration",
    "details": "I turn repetitive file processing and data collection into desktop applications using Python, PyQt or Tkinter. Users can choose inputs, adjust options and see progress without running terminal commands.",
    "deliverables": "For batch jobs I can add validation, per-file error logs and exports so a failed file can be retried independently. I can also integrate permitted web data sources or an existing internal API.",
    "brief": "Describe the steps you currently repeat, your operating system and the output you expect."
  }
];
const offers=gallery.map(s=>[s.name,s.description]);
function inspectService(i){
 const s=gallery[i],box=modal.querySelector('div');
 box.replaceChildren();
 const add=(tag,text,cls='')=>{let n=document.createElement(tag);n.textContent=text;n.className=cls;box.append(n);return n}
 add('div','Service','category');
 add('h2',s.name).id='case';
 const link=add('a','');link.href=s.image.slice(1);link.target='_blank';link.rel='noopener';
 const img=new Image();img.src=link.href;img.className='preview';img.alt=s.name;link.append(img);
 add('small',s.caption+' · Select image to enlarge');
 add('p',s.details);
 add('strong','What you get');add('p',s.deliverables);
 add('strong','What to include in your enquiry');add('p',s.brief);
 add('button','Discuss a project','btn').onclick=()=>{modal.close();inquire(i)};
 modal.setAttribute('aria-labelledby','case');modal.showModal();modal.scrollTop=0
}
function inquire(i){location.assign('https://chenggong-li-engineering.chicislet129.chatgpt.site/?utm_source=github_pages&service='+i+'#contact')}

gallery.forEach((s,i)=>{

 const card=document.createElement('div');
 const photo=document.createElement('button');photo.className='service-open';photo.setAttribute('aria-label','View details for '+s.name);
 const img=new Image();img.src=s.image.slice(1);img.loading='lazy';img.alt=s.name;img.className='cover';photo.append(img);
 const title=document.createElement('h3');title.textContent=s.name;
 const desc=document.createElement('p');desc.textContent=s.description;
 const links=document.createElement('div');links.className='service-actions';
 const view=document.createElement('button');view.className='more';view.textContent='View details';view.onclick=photo.onclick=()=>inspectService(i);
 const request=document.createElement('button');request.textContent='Discuss a project';request.onclick=()=>inquire(i);
 links.append(view,request);card.append(photo,title,desc,links);$('.offers').append(card)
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
