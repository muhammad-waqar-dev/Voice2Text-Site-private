const CONFIG = { supabaseUrl:"", supabaseAnonKey:"", waitlistFn:"", feedbackFn:"", feedbackGetFn:"" };
const DEMO = !CONFIG.waitlistFn;
// shared validators (assets/validate.js); inline fallback so it never hard-fails if not loaded
const V2T = (typeof window!=='undefined' && window.V2T) || {
  isValidEmail:e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e||'').trim()),
  validateWaitlist(v){var e=(v&&v.email||'').trim();var ok=this.isValidEmail(e);return {ok,errors:ok?{}:{email:e?'Enter a valid email address':'Email is required'}};},
  validateComment(v){var t=(v&&v.comment||'').trim();return {ok:!!t,errors:t?{}:{comment:'Please write a comment'}};}
};

const SOL = ["① Free-Cloud","② CPU Self-Host","③ Hybrid ⭐","④ GPU"];
const SHORT = ["① Free-Cloud","② CPU-Host","③ Hybrid⭐","④ GPU"];
const COLORS = ["#7c5cff","#ff5fa2","#2dd4bf","#ffae57"];   /* violet · pink · teal · amber */
const GRID="#ececf2", AXIS="#9a97ad", LBL="#2a2740";
const data = {
  price:[3,12,25,120], speed:[9,4,7,10], accuracy:[8,6,8,10], rank:[82,70,90,78],
  radar:{ labels:["Speed","Accuracy","Privacy","Scalability","Ease","Cost-eff."],
    sets:[[9,8,3,7,9,10],[4,6,10,3,6,8],[7,8,7,8,4,6],[10,10,9,9,5,3]] }
};

function toast(msg, err){const t=document.getElementById('toast');t.textContent=msg;
  t.className='toast show'+(err?' err':'');setTimeout(()=>t.className='toast'+(err?' err':''),3200);}

/* ---------- SVG charts ---------- */
function legend(series){
  return `<div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;margin-top:10px;font-size:12.5px;color:${LBL}">`+
    series.map(s=>`<span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${s.color};margin-right:6px;vertical-align:-1px"></i>${s.name}</span>`).join('')+`</div>`;
}
function svgBars({labels, series, max, horizontal, fmt, height}){
  fmt = fmt || (v=>v);
  const W=440, H=height||230, padT=14;
  if(horizontal){
    const padL=104, padR=46, padB=8, iW=W-padL-padR, iH=H-padT-padB, n=labels.length;
    const rowH=iH/n, barH=Math.min(26,rowH*0.55), s=series[0]; max=max||Math.max(...s.data)*1.15;
    let g='';
    for(let i=0;i<n;i++){
      const y=padT+i*rowH+(rowH-barH)/2, len=(s.data[i]/max)*iW, col=s.colors?s.colors[i]:s.color;
      g+=`<rect x="${padL}" y="${y.toFixed(1)}" width="${len.toFixed(1)}" height="${barH.toFixed(1)}" rx="5" fill="${col}"/>`;
      g+=`<text x="${padL-8}" y="${(y+barH/2+4).toFixed(1)}" text-anchor="end" font-size="11.5" fill="${LBL}">${labels[i]}</text>`;
      g+=`<text x="${(padL+len+6).toFixed(1)}" y="${(y+barH/2+4).toFixed(1)}" font-size="11.5" font-weight="700" fill="${LBL}">${fmt(s.data[i])}</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img">${g}</svg>`;
  }
  const padL=34, padR=14, padB=40, iW=W-padL-padR, iH=H-padT-padB, n=labels.length, groupW=iW/n;
  max=max||Math.max(...series.flatMap(s=>s.data))*1.15;
  const ns=series.length, barW=(groupW*0.64)/ns; let g='';
  for(let t=0;t<=4;t++){
    const y=padT+iH-(t/4)*iH;
    g+=`<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W-padR}" y2="${y.toFixed(1)}" stroke="${GRID}" stroke-width="1"/>`;
    g+=`<text x="${padL-6}" y="${(y+3).toFixed(1)}" text-anchor="end" font-size="9.5" fill="${AXIS}">${fmt(Math.round((t/4)*max))}</text>`;
  }
  for(let i=0;i<n;i++){
    const gx=padL+i*groupW+groupW*0.18;
    for(let si=0;si<ns;si++){
      const s=series[si], v=s.data[i], bh=(v/max)*iH, x=gx+si*barW, y=padT+iH-bh, col=s.colors?s.colors[i]:s.color;
      g+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(barW*0.86).toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${col}"/>`;
      g+=`<text x="${(x+barW*0.43).toFixed(1)}" y="${(y-5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${LBL}">${fmt(v)}</text>`;
    }
    g+=`<text x="${(padL+i*groupW+groupW/2).toFixed(1)}" y="${(H-padB+22).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="${LBL}">${labels[i]}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img">${g}</svg>`;
}
function svgRadar({axes, series, max}){
  const W=440,H=320,cx=W/2,cy=H/2-4,R=Math.min(W,H)/2-66,N=axes.length; max=max||10;
  const ang=i=>-Math.PI/2+i*2*Math.PI/N;
  const pt=(val,i)=>[cx+(val/max)*R*Math.cos(ang(i)), cy+(val/max)*R*Math.sin(ang(i))];
  const poly=vals=>vals.map((v,i)=>{const p=pt(v,i);return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ');
  let g='';
  for(let r=1;r<=4;r++) g+=`<polygon points="${poly(axes.map(()=>max*r/4))}" fill="none" stroke="${GRID}" stroke-width="1"/>`;
  axes.forEach((ax,i)=>{
    const o=pt(max,i), lp=pt(max*1.17,i), anchor=Math.abs(lp[0]-cx)<6?'middle':(lp[0]>cx?'start':'end');
    g+=`<line x1="${cx}" y1="${cy}" x2="${o[0].toFixed(1)}" y2="${o[1].toFixed(1)}" stroke="${GRID}" stroke-width="1"/>`;
    g+=`<text x="${lp[0].toFixed(1)}" y="${(lp[1]+3).toFixed(1)}" text-anchor="${anchor}" font-size="10.5" fill="${LBL}">${ax}</text>`;
  });
  series.forEach(s=>{
    g+=`<polygon points="${poly(s.data)}" fill="${s.color}22" stroke="${s.color}" stroke-width="2"/>`;
    s.data.forEach((v,i)=>{const p=pt(v,i);g+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="${s.color}"/>`;});
  });
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img">${g}</svg>`+legend(series);
}
function buildCharts(){
  document.getElementById('cPrice').innerHTML = svgBars({labels:SHORT, series:[{data:data.price,colors:COLORS}], fmt:v=>'$'+v});
  document.getElementById('cPerf').innerHTML = svgBars({labels:SHORT, max:10, series:[
      {name:'Speed',color:'#7c5cff',data:data.speed},{name:'Accuracy',color:'#ff5fa2',data:data.accuracy}]})
    + legend([{name:'Speed',color:'#7c5cff'},{name:'Accuracy',color:'#ff5fa2'}]);
  document.getElementById('cRadar').innerHTML = svgRadar({axes:data.radar.labels, max:10,
    series:data.radar.sets.map((s,i)=>({name:SOL[i],color:COLORS[i],data:s}))});
  document.getElementById('cRank').innerHTML = svgBars({labels:SHORT, max:100, horizontal:true, height:150, series:[{data:data.rank,colors:COLORS}]});
  renderLikesChart();
}
function renderLikesChart(){const el=document.getElementById('cLikes'); if(el) el.innerHTML = svgBars({labels:SHORT, series:[{data:getLikes(),colors:COLORS}]});}

/* ---------- gallery tabs ---------- */
function showTab(which){
  const m=which==='mobile';
  document.getElementById('galM').classList.toggle('hidden',!m);
  document.getElementById('galW').classList.toggle('hidden',m);
  document.getElementById('tabM').classList.toggle('on',m);
  document.getElementById('tabW').classList.toggle('on',!m);
  const g=visibleGallery(); if(g) g.scrollTo({left:0});
}

/* ---------- dynamic gallery (36 mobile screens, in flow order, + 6 web) ---------- */
function assetBase(){const l=document.querySelector('link[rel="stylesheet"]');const h=l?l.getAttribute('href'):'assets/styles.css';return h.replace(/styles\.css.*$/,'');}
const MOBILE_SHOTS=[
  {n:7,b:'Splash',s:'App launch'},{n:8,b:'Welcome',s:'Speak. We type.'},{n:9,b:'Onboarding',s:'Any model, any language'},
  {n:10,b:'Onboarding',s:'Private & offline'},{n:11,b:'Permission',s:'Microphone access'},{n:12,b:'Sign in',s:'Create account'},
  {n:13,b:'Email sign in',s:'Account login'},{n:1,b:'Home',s:'Tap to record'},{n:4,b:'Choose model',s:'Switch any time'},
  {n:5,b:'Language',s:'99+ incl. CN/JP'},{n:14,b:'Import audio',s:'Upload a file'},{n:2,b:'Recording',s:'Live waveform'},
  {n:15,b:'Transcribing',s:'Processing…'},{n:3,b:'Transcript',s:'Result'},{n:16,b:'Timestamps',s:'Per-segment'},
  {n:17,b:'Edit',s:'Inline editing'},{n:18,b:'Translate',s:'JP → EN'},{n:21,b:'Speakers',s:'Diarization'},
  {n:19,b:'Export',s:'.txt / .srt / .vtt'},{n:20,b:'Share',s:'Send & link'},{n:6,b:'History',s:'Past transcripts'},
  {n:23,b:'Detail',s:'Open a transcript'},{n:22,b:'Search',s:'Find anything'},{n:24,b:'Folders',s:'Organize'},
  {n:25,b:'Offline mode',s:'On-device'},{n:26,b:'Models',s:'Download'},{n:27,b:'API keys',s:'BYOK'},
  {n:28,b:'Settings',s:'Preferences'},{n:29,b:'Account',s:'Free plan'},{n:30,b:'Notifications',s:'Alerts'},
  {n:31,b:'Live captions',s:'Real-time'},{n:32,b:'Usage',s:'Dashboard'},{n:33,b:'Auto-failover',s:'Model switch'},
  {n:34,b:'Voice commands',s:'Hands-free'},{n:35,b:'Appearance',s:'Theme'},{n:36,b:'Help & About',s:'Support'}
];
const WEB_SHOTS=[
  {n:1,b:'Landing',s:'Marketing site'},{n:7,b:'Splash',s:'App launch'},{n:8,b:'Welcome',s:'Speak. We type.'},
  {n:9,b:'Onboarding',s:'Any model, any language'},{n:10,b:'Onboarding',s:'Private & offline'},{n:11,b:'Permission',s:'Microphone access'},
  {n:12,b:'Sign in',s:'Split layout'},{n:13,b:'Email sign in',s:'Account login'},{n:14,b:'Dashboard',s:'Home'},
  {n:2,b:'Recorder',s:'Live transcript'},{n:15,b:'Choose model',s:'Model grid'},{n:16,b:'Language',s:'Picker'},
  {n:17,b:'Import audio',s:'Drag & drop'},{n:18,b:'Recording',s:'Live waveform'},{n:19,b:'Transcribing',s:'Processing…'},
  {n:20,b:'Transcript',s:'Read view'},{n:21,b:'Segments',s:'Timestamps'},{n:3,b:'Editor',s:'Edit transcript'},
  {n:22,b:'Translate',s:'Side-by-side'},{n:23,b:'Speakers',s:'Diarization'},{n:24,b:'Export',s:'Formats'},
  {n:25,b:'Share',s:'Link & targets'},{n:26,b:'History',s:'Table'},{n:27,b:'Detail',s:'Open transcript'},
  {n:28,b:'Search',s:'Find anything'},{n:29,b:'Library',s:'Folders'},{n:4,b:'Orchestration',s:'Model health'},
  {n:5,b:'Multi-language',s:'Per-language'},{n:30,b:'Offline mode',s:'On-device'},{n:31,b:'Models',s:'Download'},
  {n:6,b:'Settings · BYOK',s:'Your key'},{n:32,b:'Account',s:'Free plan'},{n:33,b:'Notifications',s:'Alerts'},
  {n:34,b:'Usage',s:'Analytics'},{n:35,b:'Auto-failover',s:'Model switch'},{n:36,b:'Help',s:'Shortcuts'}
];
/* gallery carousel paging — scrolls whichever gallery (mobile/desktop) is visible */
function visibleGallery(){const m=document.getElementById('galM'),w=document.getElementById('galW');
  if(m&&!m.classList.contains('hidden'))return m; if(w&&!w.classList.contains('hidden'))return w; return m||w;}
function galPage(g){const c=g&&g.querySelector('.shot'); if(!g||!c)return 0;
  const gap=parseFloat(getComputedStyle(g).columnGap||getComputedStyle(g).gap)||18;
  const per=g.classList.contains('webs')?2:4; return (c.getBoundingClientRect().width+gap)*per;}
function galSlide(dir){const g=visibleGallery(); if(!g)return; const step=galPage(g); if(!step)return;
  const max=g.scrollWidth-g.clientWidth; let t=g.scrollLeft+dir*step;
  if(t>max+1)t=0; else if(t<0)t=max; g.scrollTo({left:t,behavior:'smooth'});}
function shotCard(prefix,x){return `<div class="shot"><img loading="lazy" src="${assetBase()}${prefix}/${prefix}-${x.n}.svg" alt="${x.b}" /><div class="cap"><b>${x.b}</b>${x.s}</div></div>`;}
function renderGallery(){
  const gm=document.getElementById('galM'), gw=document.getElementById('galW');
  if(gm) gm.innerHTML=MOBILE_SHOTS.map(x=>shotCard('mobile',x)).join('');
  if(gw) gw.innerHTML=WEB_SHOTS.map(x=>shotCard('web',x)).join('');
}

/* ---------- voting ---------- */
function getLikes(){try{return JSON.parse(localStorage.v2t_likes)||[5,3,11,4]}catch(e){return [5,3,11,4]}}
function setLikes(a){localStorage.v2t_likes=JSON.stringify(a)}
function renderLikes(){const a=getLikes();a.forEach((n,i)=>{const el=document.getElementById('v'+i);if(el)el.textContent=n});renderLikesChart();}
function getVoted(){try{return JSON.parse(localStorage.v2t_voted||'{}')}catch(e){return {}}}
function markVoted(i){const el=document.getElementById('v'+i);const card=el&&el.closest('.vote-card');const b=card&&card.querySelector('button');if(b){b.innerHTML='✓ Voted';b.disabled=true;b.classList.add('voted');}}
function applyVotedState(){const v=getVoted();[0,1,2,3].forEach(i=>{if(v[i])markVoted(i);});}
function applyCounts(counts){if(!Array.isArray(counts))return;const a=getLikes();counts.forEach(c=>{const s=+c.solution;if(s>=0&&s<4)a[s]=+c.likes;});setLikes(a);}
async function vote(i, btn){
  const voted=getVoted();
  if(voted[i]){toast('You already voted for '+SOL[i]);return;}
  if(DEMO){const a=getLikes();a[i]++;setLikes(a);voted[i]=1;localStorage.v2t_voted=JSON.stringify(voted);renderLikes();markVoted(i);toast('Thanks for voting! '+SOL[i]);return;}
  setLoading(btn,true,'…');
  try{
    const r=await fetch(CONFIG.feedbackFn,{method:'POST',headers:hdr(),body:JSON.stringify({type:'vote',solution:i})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||d.error)throw 0;
    if(Array.isArray(d.counts))applyCounts(d.counts); else {const a=getLikes();a[i]++;setLikes(a);}
    voted[i]=1;localStorage.v2t_voted=JSON.stringify(voted);
    renderLikes();markVoted(i);toast('Thanks for voting! '+SOL[i]);
  }catch(e){setLoading(btn,false);toast('Vote failed — try again',1);}
}

/* ---------- comments slider ---------- */
let cmIdx=0;
function getComments(){try{return JSON.parse(localStorage.v2t_comments)||seedComments()}catch(e){return seedComments()}}
function seedComments(){return [
  {name:"Wei (Shenzhen)",sol:2,rate:5,text:"Hybrid is perfect — Chinese stays private on the server but bursts to cloud when I upload long meetings."},
  {name:"Yuki (Tokyo)",sol:0,rate:4,text:"Free-Cloud + Groq Whisper nailed my Japanese notes and it was basically free to start."},
  {name:"Sara (Berlin)",sol:0,rate:4,text:"Cheapest option got us to an MVP in a weekend. We'll move to hybrid later."},
  {name:"Daniel O.",sol:3,rate:5,text:"GPU tier transcribes our hour-long podcasts in near real time — accuracy is excellent."},
  {name:"Aisha K.",sol:1,rate:5,text:"Self-hosting on one small VPS means no API keys and no surprise bills. Exactly what we needed."},
  {name:"Chen L.",sol:2,rate:4,text:"Auto-failover saved us — when one model hit its quota the app just switched and kept going."}
];}
function setComments(c){localStorage.v2t_comments=JSON.stringify(c)}
function stars(n){n=Math.max(0,Math.min(5,Math.round(n)));return "★".repeat(n)+"☆".repeat(5-n);}
const AVA=['linear-gradient(135deg,#7c5cff,#ff5fa2)','linear-gradient(135deg,#2dd4bf,#7c5cff)','linear-gradient(135deg,#ffae57,#ff5fa2)','linear-gradient(135deg,#a64bff,#2dd4bf)'];
function initials(name){const p=(name||'Anon').trim().split(/\s+/);return ((p[0]||'A')[0]+(p[1]?p[1][0]:'')).toUpperCase();}
function starsHTML(n){n=Math.max(0,Math.min(5,Math.round(n)));return `<span class="cm-stars">${'★'.repeat(n)}</span><span class="cm-stars-empty">${'★'.repeat(5-n)}</span>`;}
function renderSummary(){
  const c=getComments(),el=document.getElementById('tsummary'); if(!el||!c.length)return;
  const avg=c.reduce((s,x)=>s+(+x.rate||0),0)/c.length;
  el.innerHTML=`<div class="big">${avg.toFixed(1)}</div><div><div>${starsHTML(avg)}</div>
    <div class="ts-sub">Average rating · based on <b>${c.length}</b> review${c.length>1?'s':''}</div></div>`;
}
function renderComments(){
  const c=getComments(),s=document.getElementById('slider'),d=document.getElementById('dots');
  s.innerHTML=c.map((x,i)=>`<div class="comment">
    <span class="cm-quote">&#8220;</span>
    <div class="cm-head"><div class="cm-avatar" style="background:${AVA[i%AVA.length]}">${initials(x.name)}</div>
      <div><div class="cm-name">${escapeHtml(x.name||'Anonymous')}</div>
      <div class="cm-meta">${starsHTML(x.rate)} <span class="cm-pill">${SOL[x.sol]} · ${x.rate}/5</span></div></div></div>
    <p class="cm-text">${escapeHtml(x.text)}</p></div>`).join('');
  d.innerHTML=c.map((_,i)=>`<i onclick="goSlide(${i})"></i>`).join('');
  if(!s.dataset.bound){ s.addEventListener('scroll',()=>{clearTimeout(s._t);s._t=setTimeout(updateDots,60);}); s.dataset.bound='1'; }
  s.scrollTo({left:0}); updateDots(); renderSummary();
}
// multi-card carousel: scroll by one card, loop at the ends, highlight nearest dot
function cardStep(){const s=document.getElementById('slider');const c=s&&s.querySelector('.comment');if(!s||!c)return 0;
  const gap=parseFloat(getComputedStyle(s).columnGap||getComputedStyle(s).gap)||18;return c.getBoundingClientRect().width+gap;}
function updateDots(){const s=document.getElementById('slider'),d=document.getElementById('dots');if(!s||!d)return;
  const step=cardStep()||1,i=Math.round(s.scrollLeft/step);[...d.children].forEach((el,k)=>el.classList.toggle('on',k===i));}
function slide(dir){const s=document.getElementById('slider');if(!s)return;const step=cardStep();if(!step)return;
  const max=s.scrollWidth-s.clientWidth;let t=Math.round(s.scrollLeft/step)*step+dir*step;
  if(t>max+1)t=0; else if(t<0)t=max; s.scrollTo({left:t,behavior:'smooth'});}
function goSlide(i){const s=document.getElementById('slider');if(!s)return;s.scrollTo({left:i*cardStep(),behavior:'smooth'});}
function escapeHtml(s){return (s||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));}
function resetCommentForm(){const t=document.getElementById('cmText');if(t)t.value='';const r=document.getElementById('cmRate');if(r)r.value='5';const rv=document.getElementById('rateVal');if(rv)rv.textContent='5';if(typeof paintStars==='function')paintStars(5);}
async function submitComment(btn){
  const name=val('cmName'),sol=+val('cmSol'),rate=Math.max(1,Math.min(5,+val('cmRate')||5)),text=val('cmText').trim();
  clearErrors(['cmText']);
  const res=V2T.validateComment({comment:text,rating:rate});
  if(!res.ok){const m=res.errors.comment||res.errors.rating;setFieldError('cmText',m);toast(m,1);return;}
  const entry={name,sol,rate,text};
  if(DEMO){const c=getComments();c.unshift(entry);setComments(c);cmIdx=0;renderComments();resetCommentForm();toast('Comment posted — thank you! 🎉');return;}
  setLoading(btn,true,'Posting…');
  try{
    const r=await fetch(CONFIG.feedbackFn,{method:'POST',headers:hdr(),body:JSON.stringify({type:'comment',name,solution:sol,rating:rate,comment:text})});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||d.error)throw 0;
    const c=getComments();c.unshift(entry);setComments(c);cmIdx=0;renderComments();
    setLoading(btn,false);resetCommentForm();toast('Comment posted — thank you! 🎉');
  }catch(e){setLoading(btn,false);toast('Could not post — try again',1);}
}

/* ---------- 5-star picker ---------- */
function paintStars(n){document.querySelectorAll('#starpick span').forEach(s=>s.classList.toggle('on', +s.dataset.v <= n));}
function initStars(){
  const pick=document.getElementById('starpick'), hidden=document.getElementById('cmRate');
  const cur=()=>+hidden.value||5; paintStars(cur());
  pick.querySelectorAll('span').forEach(s=>{
    s.addEventListener('mouseenter',()=>paintStars(+s.dataset.v));
    s.addEventListener('click',()=>{hidden.value=s.dataset.v;document.getElementById('rateVal').textContent=s.dataset.v;paintStars(+s.dataset.v);});
  });
  pick.addEventListener('mouseleave',()=>paintStars(cur()));
}

/* ---------- custom searchable dropdown (dark) — static country list ---------- */
const COUNTRIES=["Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cambodia","Cameroon","Canada","Cape Verde","Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo (Brazzaville)","Congo (Kinshasa)","Costa Rica","Croatia","Cuba","Cyprus","Czechia","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland","France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana","Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Ivory Coast","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau","Palestine","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"];
function initDropdowns(){
  document.querySelectorAll('[data-dd]').forEach(root=>{
    if(root.dataset.bound) return; root.dataset.bound='1';
    const hidden=root.querySelector('input[type=hidden]'), toggle=root.querySelector('.dd-toggle'),
          labelEl=root.querySelector('.dd-label'), search=root.querySelector('.dd-search'), list=root.querySelector('.dd-list');
    const data = root.dataset.src==='countries' ? COUNTRIES.slice() : [];
    const ph = labelEl.textContent;
    function render(q){
      q=(q||'').toLowerCase();
      const items=data.filter(c=>c.toLowerCase().includes(q));
      list.innerHTML = items.length
        ? items.map(c=>`<div class="dd-opt${c===hidden.value?' sel':''}" data-v="${escapeHtml(c)}">${escapeHtml(c)}</div>`).join('')
        : '<div class="dd-empty">No matches</div>';
    }
    function open(){root.classList.add('open');toggle.setAttribute('aria-expanded','true');if(search){search.value='';render('');search.focus();}else render('');}
    function close(){root.classList.remove('open');toggle.setAttribute('aria-expanded','false');}
    toggle.addEventListener('click',e=>{e.stopPropagation();root.classList.contains('open')?close():open();});
    if(search) search.addEventListener('input',()=>render(search.value));
    list.addEventListener('click',e=>{const o=e.target.closest('.dd-opt');if(!o)return;
      hidden.value=o.dataset.v; labelEl.textContent=o.dataset.v; labelEl.classList.remove('placeholder'); close();});
    document.addEventListener('click',e=>{if(!root.contains(e.target))close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
    render('');
  });
}

/* ---------- form helpers (validation UI + loading state) ---------- */
function setFieldError(id,msg){const el=document.getElementById(id);if(!el)return;const f=el.closest('.field')||el.parentElement;f.classList.toggle('error',!!msg);let e=f.querySelector('.field-err');if(msg){if(!e){e=document.createElement('div');e.className='field-err';f.appendChild(e);}e.textContent=msg;}else if(e){e.remove();}}
function clearErrors(ids){(ids||[]).forEach(id=>setFieldError(id,''));}
function setLoading(btn,on,txt){if(!btn)return;if(on){if(!btn.dataset.label)btn.dataset.label=btn.innerHTML;btn.innerHTML=txt||'…';btn.disabled=true;btn.style.opacity=.7;}else{if(btn.dataset.label)btn.innerHTML=btn.dataset.label;btn.disabled=false;btn.style.opacity='';}}

/* ---------- waitlist ---------- */
async function joinWaitlist(btn){
  const email=val('wlEmail').trim();
  clearErrors(['wlEmail']);
  const res=V2T.validateWaitlist({email});
  if(!res.ok){setFieldError('wlEmail',res.errors.email);document.getElementById('wlEmail').focus();return;}
  const country=(document.getElementById('wlCountry')||{value:''}).value;
  const payload={email,preferred_solution:val('wlSol'),country,language:val('wlLang'),goal:val('wlGoal')};
  if(DEMO){const w=JSON.parse(localStorage.v2t_waitlist||'[]');w.push(payload);localStorage.v2t_waitlist=JSON.stringify(w);waitlistSuccess(email);return;}
  setLoading(btn,true,'Joining…');
  try{
    const r=await fetch(CONFIG.waitlistFn,{method:'POST',headers:hdr(),body:JSON.stringify(payload)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok||d.error)throw 0;
    waitlistSuccess(email);
  }catch(e){setLoading(btn,false);toast('Something went wrong — try again',1);}
}
function waitlistSuccess(email){
  const el=document.getElementById('wlEmail'), card=el&&el.closest('.formcard');
  if(card)card.innerHTML=`<div class="success-card"><div class="success-ic">✓</div>
    <h3>You're on the list!</h3>
    <p>We sent a confirmation to <b>${escapeHtml(email)}</b>. We'll email you the moment Voice2Text is live.</p>
    <a class="btn" href="index.html" style="justify-content:center">Back to home</a></div>`;
  toast('You are on the list! ✅');
}

/* ---------- live feed (pull real votes + comments when configured) ---------- */
async function loadFeedback(){
  if(DEMO||!CONFIG.feedbackGetFn)return;
  try{
    const r=await fetch(CONFIG.feedbackGetFn,{headers:hdr()});
    const d=await r.json().catch(()=>({}));
    if(Array.isArray(d.counts))applyCounts(d.counts);
    if(Array.isArray(d.comments)&&d.comments.length)setComments(d.comments.map(c=>({name:c.name,sol:c.solution,rate:c.rating,text:c.comment})));
    if(document.getElementById('voteRow'))renderLikes();
    if(document.getElementById('slider'))renderComments();
  }catch(e){}
}
function hdr(){return {'Content-Type':'application/json','Authorization':'Bearer '+CONFIG.supabaseAnonKey,'apikey':CONFIG.supabaseAnonKey};}
function val(id){return document.getElementById(id).value;}

/* ---------- scroll reveal + stat counters ---------- */
function initReveal(){
  const io=new IntersectionObserver((es)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
}
function countUp(el){
  const to=+el.dataset.to, dur=1100, t0=performance.now();
  function step(t){const p=Math.min(1,(t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(step);}
  requestAnimationFrame(step);
}
function initStats(){document.querySelectorAll('.statnum').forEach(countUp);}

/* ---------- init ---------- */
window.addEventListener('DOMContentLoaded',()=>{
  if(document.getElementById('cPrice')) buildCharts();        // charts page / full page
  if(document.getElementById('voteRow')){ renderLikes(); applyVotedState(); }  // vote counts + voted state
  if(document.getElementById('slider')){ renderComments(); setInterval(()=>slide(1),7000); }
  if(document.getElementById('voteRow')||document.getElementById('slider')) loadFeedback();  // pull live data if configured
  if(document.getElementById('galM')||document.getElementById('galW')) renderGallery();
  if(document.getElementById('starpick')) initStars();
  if(document.querySelector('[data-dd]')) initDropdowns();    // custom searchable dropdowns
  initReveal();                                               // safe on every page
  if(document.querySelector('.statnum')) initStats();         // hero stat counters
});
