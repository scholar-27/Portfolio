(function(){
"use strict";
const root=document.documentElement;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const $=(s,c)=>(c||document).querySelector(s);
const $$=(s,c)=>[...(c||document).querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hasIO="IntersectionObserver" in window;

/* ---------- footer year ---------- */
const yr=$("#year");if(yr)yr.textContent=new Date().getFullYear();

/* ---------- hamburger + drawer ---------- */
const toggle=$("#menuToggle"),nav=$("#navLinks");
if(toggle&&nav){
  $$("a",nav).forEach((a,i)=>a.style.setProperty("--n",i));
  const sync=()=>{
    const open=nav.classList.contains("active");
    toggle.classList.toggle("open",open);
    toggle.setAttribute("aria-expanded",open);
    document.body.classList.toggle("menu-open",open);
  };
  new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:["class"]});
  addEventListener("keydown",e=>{if(e.key==="Escape")nav.classList.remove("active");});
  addEventListener("resize",()=>{if(innerWidth>950)nav.classList.remove("active");});
}

/* ---------- page transition curtain ---------- */
const curtain=document.createElement("div");
curtain.className="curtain";curtain.setAttribute("aria-hidden","true");
curtain.innerHTML="<b>VJ</b>";document.body.appendChild(curtain);
if(root.classList.contains("arriving")){
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    root.classList.remove("arriving");curtain.classList.add("out");
    setTimeout(()=>curtain.classList.remove("out"),800);
  }));
}
try{sessionStorage.removeItem("vjNav");}catch(e){}
document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest("a[href]");
  if(!a||reduce||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  if(a.target==="_blank"||a.hasAttribute("download"))return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||!/\.html?$|\/$/.test(u.pathname))return;
  if(u.pathname===location.pathname)return;
  e.preventDefault();
  try{sessionStorage.setItem("vjNav","1");}catch(_){}
  curtain.classList.remove("out");curtain.classList.add("cover");
  setTimeout(()=>{location.href=a.href;},620);
});
addEventListener("pageshow",e=>{if(e.persisted){curtain.classList.remove("cover","out");}});

/* ---------- loader percentage ---------- */
const pct=$("#pct");
if(pct&&!reduce){
  const t0=performance.now();
  (function tick(){const p=clamp((performance.now()-t0)/1100,0,1);pct.textContent=Math.round(p*100);if(p<1)requestAnimationFrame(tick);})();
}

/* ---------- typed rotating role (hero) ---------- */
const typed=$("#typed");
if(typed){
  const roles=["System Executive","SAP Business One Specialist","SQL & MIS Reporter","Full-Stack Developer","Problem Solver"];
  if(reduce){typed.textContent=roles[0];}
  else{
    let r=0,c=0,del=false;
    const loop=()=>{
      const w=roles[r];
      typed.textContent=w.slice(0,c);
      let d=del?32:70;
      if(!del&&c===w.length){d=1500;del=true;}
      else if(del&&c===0){del=false;r=(r+1)%roles.length;d=350;}
      else c+=del?-1:1;
      setTimeout(loop,d);
    };
    setTimeout(loop,1800);
  }
}

/* ---------- count-up stats ---------- */
const since=new Date(2025,4,1);
const months=()=>{const n=new Date();return Math.max(1,(n.getFullYear()-since.getFullYear())*12+n.getMonth()-since.getMonth());};
$$("[data-count]").forEach(el=>{
  const target=el.dataset.count==="months"?months():+el.dataset.count;
  const numEl=el.querySelector(".num")||el;
  const run=()=>{
    if(reduce){numEl.textContent=target;return;}
    const t0=performance.now(),dur=1600;
    (function f(){
      const p=clamp((performance.now()-t0)/dur,0,1),e=1-Math.pow(1-p,4);
      numEl.textContent=Math.round(target*e);
      if(p<1)requestAnimationFrame(f);
    })();
  };
  if(!hasIO){numEl.textContent=target;return;}
  new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){run();o.disconnect();}}),{threshold:.6}).observe(el);
});
/* stagger + reveal stat blocks */
$$(".stat").forEach((s,i)=>{
  s.style.setProperty("--rd",i*100+"ms");
  if(!hasIO){s.classList.add("in");return;}
  new IntersectionObserver((es,o)=>es.forEach(en=>{if(en.isIntersecting){s.classList.add("in");o.disconnect();}}),{threshold:.3}).observe(s);
});

/* ---------- text scramble (nav links + logo) ---------- */
const GL="!<>-_\\/[]{}=+*^?#%&";
function scramble(el){
  const final=el.dataset.t||(el.dataset.t=el.textContent);
  let f=0;const total=16;
  clearInterval(el._si);
  el._si=setInterval(()=>{
    let out="";
    for(let i=0;i<final.length;i++){
      out+=(final[i]===" "||i<f/total*final.length)?final[i]:GL[Math.random()*GL.length|0];
    }
    el.textContent=out;
    if(++f>total){clearInterval(el._si);el.textContent=final;}
  },32);
}
if(fine&&!reduce){
  $$(".nav-links a,.back-link,.hero-links a").forEach(a=>{
    if(a.querySelector("*"))return;           /* skip links that contain child elements */
    a.addEventListener("mouseenter",()=>scramble(a));
  });
}
const logoName=$(".logo-name");
if(logoName&&!reduce){
  logoName.addEventListener("mouseenter",()=>scramble(logoName));
  setTimeout(()=>scramble(logoName),1500);
}

/* ---------- custom cursor (mouse only) ---------- */
if(fine&&!reduce){
  const dot=document.createElement("div"),ring=document.createElement("div");
  dot.className="cursor-dot";ring.className="cursor-ring";
  document.body.append(dot,ring);
  let mx=-100,my=-100,rx=-100,ry=-100,on=false;
  addEventListener("mousemove",e=>{
    mx=e.clientX;my=e.clientY;
    if(!on){on=true;root.classList.add("has-cursor");rx=mx;ry=my;}
    dot.style.transform="translate3d("+mx+"px,"+my+"px,0)";
  },{passive:true});
  (function f(){
    rx+=(mx-rx)*.16;ry+=(my-ry)*.16;
    ring.style.transform="translate3d("+rx+"px,"+ry+"px,0)";
    requestAnimationFrame(f);
  })();
  document.addEventListener("mouseover",e=>{
    ring.classList.toggle("hover",!!(e.target.closest&&e.target.closest("a,button,.project-card,.skill-panel,.floating-card")));
  });
  addEventListener("mousedown",()=>ring.classList.add("down"));
  addEventListener("mouseup",()=>ring.classList.remove("down"));
  document.addEventListener("mouseleave",()=>root.classList.remove("has-cursor"));
  document.addEventListener("mouseenter",()=>{if(on)root.classList.add("has-cursor");});
}

/* ---------- hero spotlight (mouse + finger) ---------- */
const hero=$(".hero");
if(hero&&!reduce){
  const spot=document.createElement("div");spot.className="hero-spot";hero.prepend(spot);
  const move=e=>{
    const r=hero.getBoundingClientRect();
    hero.style.setProperty("--sx",(e.clientX-r.left)+"px");
    hero.style.setProperty("--sy",(e.clientY-r.top)+"px");
    hero.classList.add("lit");
  };
  hero.addEventListener("pointermove",move,{passive:true});
  hero.addEventListener("pointerdown",move,{passive:true});
  hero.addEventListener("pointerleave",()=>hero.classList.remove("lit"));
  hero.addEventListener("pointerup",e=>{if(e.pointerType==="touch")setTimeout(()=>hero.classList.remove("lit"),900);});
}

/* ---------- ripple on buttons ---------- */
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest&&e.target.closest(".btn");
  if(!b||reduce)return;
  const r=b.getBoundingClientRect(),s=document.createElement("span");
  s.className="ripple";s.style.left=(e.clientX-r.left)+"px";s.style.top=(e.clientY-r.top)+"px";
  b.appendChild(s);setTimeout(()=>s.remove(),750);
});

/* ---------- marquee speeds up while scrolling ---------- */
const tracks=$$(".marquee-track");
if(tracks.length&&!reduce&&tracks[0].getAnimations){
  let last=scrollY,boost=0;
  addEventListener("scroll",()=>{const d=Math.abs(scrollY-last);last=scrollY;boost=clamp(boost+d*.05,0,6);},{passive:true});
  (function f(){
    boost*=.94;
    const rate=1+boost;
    tracks.forEach(t=>t.getAnimations().forEach(a=>{a.playbackRate=rate;}));
    requestAnimationFrame(f);
  })();
}

/* ---------- back-to-top with progress ring ---------- */
const top=document.createElement("button");
top.className="to-top";top.setAttribute("aria-label","Back to top");
top.innerHTML='<svg viewBox="0 0 44 44" aria-hidden="true"><circle class="bg" cx="22" cy="22" r="20"/><circle class="fg" cx="22" cy="22" r="20"/></svg><span>↑</span>';
document.body.appendChild(top);
const fg=$(".fg",top),C=2*Math.PI*20;
let tt=false;
const upd=()=>{
  tt=false;
  const max=root.scrollHeight-innerHeight,p=max>0?clamp(scrollY/max,0,1):0;
  fg.style.strokeDashoffset=C*(1-p);
  top.classList.toggle("show",scrollY>520);
};
addEventListener("scroll",()=>{if(!tt){tt=true;requestAnimationFrame(upd);}},{passive:true});
addEventListener("resize",upd);upd();
top.addEventListener("click",()=>scrollTo({top:0,behavior:reduce?"auto":"smooth"}));
})();
