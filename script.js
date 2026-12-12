(function(){
"use strict";
const root=document.documentElement;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
const $=(s,c)=>(c||document).querySelector(s);
const $$=(s,c)=>[...(c||document).querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* mobile menu */
const menuToggle=$("#menuToggle"),navLinks=$("#navLinks");
if(menuToggle&&navLinks){
  menuToggle.addEventListener("click",()=>navLinks.classList.toggle("active"));
  $$("a",navLinks).forEach(a=>a.addEventListener("click",()=>navLinks.classList.remove("active")));
}

/* split headings into masked words */
function splitWords(el,step){
  let i=0;
  (function walk(node){
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const f=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t=>{
          if(!t)return;
          if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(" "));return;}
          const w=document.createElement("span"),s=document.createElement("span");
          w.className="word";s.className="word-in";s.textContent=t;
          s.style.transitionDelay=(i++*step)+"ms";w.appendChild(s);f.appendChild(w);
        });
        n.replaceWith(f);
      }else if(n.nodeType===1&&n.tagName!=="BR")walk(n);
    });
  })(el);
  el.classList.add("split");
}

/* soft word-by-word (blur-in) text */
function splitSoft(el,base){
  const words=(el.textContent.match(/\S+/g)||[]).length,step=Math.min(45,1500/Math.max(words,1));
  let i=0;
  (function walk(node){
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const f=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t=>{
          if(!t)return;
          if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(" "));return;}
          const w=document.createElement("span");w.className="sw";w.textContent=t;
          w.style.transitionDelay=(base+i++*step)+"ms";f.appendChild(w);
        });
        n.replaceWith(f);
      }else if(n.nodeType===1&&n.tagName!=="BR")walk(n);
    });
  })(el);
  el.classList.add("soft");
}

/* hero entrance sequence */
const heroH1=$(".hero h1");
[[".hero .status-line",.1],[".hero .eyebrow",.2],[".hero-actions",.8],[".hero-links",.9]].forEach(([s,d])=>{
  const el=$(s);if(el){el.classList.add("hero-item");el.style.setProperty("--d",d+"s");}
});
if(heroH1)splitWords(heroH1,90);
const heroLead=$(".hero-lead");if(heroLead)splitSoft(heroLead,750);

/* scroll reveal */
const io="IntersectionObserver"in window?new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}
}),{threshold:.12,rootMargin:"0px 0px -6% 0px"}):null;
const watch=el=>io?io.observe(el):el.classList.add("in");

$$(".section-intro h2,.section-heading h2,#education h2,.career-inner h2,.project-hero h1,.detail-main>h2").forEach(h=>{splitWords(h,70);watch(h);});
[
 [".eyebrow",""],[".heading-note",""],[".section-index",""],[".about-copy>p:not(.lead)",""],[".about-highlights>div","reveal-left"],
 [".quick-grid>div",""],[".timeline-card","reveal-scale"],[".clean-list li","reveal-left"],[".experience-tags span","reveal-scale"],
 [".skill-panel","reveal-scale"],[".project-card","reveal-scale"],[".education-item","reveal-left"],
 [".career-actions",""],
 [".project-hero-image","reveal-scale"],[".workflow-step","reveal-left"],[".feature-item","reveal-scale"],
 [".side-card",""],[".side-card .project-tags span","reveal-scale"],[".next-link",""],[".next-sub",""],[".detail-side .btn",""]
].forEach(([sel,v])=>$$(sel).forEach(el=>{
  if(el.closest(".hero")||el.classList.contains("hero-item"))return;
  el.classList.add("reveal");if(v)el.classList.add(v);
  el.style.setProperty("--rd",Math.min([...el.parentElement.children].indexOf(el),7)*80+"ms");
  watch(el);
}));

$$(".about-copy .lead,.career-inner>p:not(.eyebrow),.project-hero h2,.project-hero p:not(.eyebrow),.detail-main>p,.side-card p").forEach(el=>{
  splitSoft(el,el.matches(".project-hero h2")?450:el.matches(".project-hero p")?800:0);watch(el);
});

/* footer mega name */
const mega=$(".footer-mega");
if(mega){
  const t=mega.textContent.trim();mega.textContent="";
  [...t].forEach((c,i)=>{const s=document.createElement("span");s.className="ltr";s.textContent=c===" "?"\u00a0":c;s.style.setProperty("--ld",i*55+"ms");mega.appendChild(s);});
  watch(mega);
}

/* loader -> start hero */
const loader=$("#loader"),t0=performance.now();
const start=()=>{root.classList.add("loaded");if(heroH1)heroH1.classList.add("in");if(heroLead)heroLead.classList.add("in");if(loader)setTimeout(()=>loader.remove(),1200);};
let quick=false;try{quick=sessionStorage.getItem("vjNav")==="1";}catch(e){}
if(!loader||reduce||quick){if(loader&&quick)loader.remove();start();}
else{
  const go=()=>setTimeout(start,Math.max(0,1200-(performance.now()-t0)));
  document.readyState==="complete"?go():addEventListener("load",go,{once:true});
}

/* scroll: progress bar, header, parallax */
const bar=document.createElement("div");bar.className="scroll-progress";document.body.appendChild(bar);
const header=$(".header"),hero=$(".hero"),big=$(".hero-bigtext"),portrait=$(".portrait-wrap");
const ghosts=$$("[data-ghost]").map(sec=>{
  const g=document.createElement("div");g.className="ghost-word";g.setAttribute("aria-hidden","true");
  g.textContent=sec.dataset.ghost;sec.prepend(g);return{sec,g};
});
const wf=$(".workflow");
const shots=$$(".project-card .project-visual img");
let tick=false;
function update(){
  tick=false;
  const y=scrollY,vh=innerHeight,max=root.scrollHeight-vh;
  bar.style.transform="scaleX("+(max>0?clamp(y/max,0,1):0)+")";
  if(header)header.classList.toggle("scrolled",y>12);
  if(wf){const r=wf.getBoundingClientRect();wf.style.setProperty("--wp",clamp((vh*.65-r.top)/r.height,0,1));}
  if(reduce)return;
  if(hero){
    const p=clamp(y/hero.offsetHeight,0,1);
    if(big)big.style.transform="translate3d("+(-p*30)+"vw,0,0)";
    if(portrait)portrait.style.translate="0 "+(p*50)+"px";
  }
  shots.forEach(im=>{
    if(innerWidth<=950){im.style.translate="";return;}
    const r=im.parentElement.getBoundingClientRect();
    if(r.bottom<0||r.top>vh)return;
    im.style.translate="0 "+(-clamp((vh-r.top)/(vh+r.height),0,1)*6)+"%";
  });
  ghosts.forEach(({sec,g})=>{
    const r=sec.getBoundingClientRect();
    if(r.bottom<-200||r.top>vh+200)return;
    const p=clamp((vh-r.top)/(vh+r.height),0,1);
    g.style.transform="translate3d("+(8-p*34)+"vw,0,0)";
  });
}
addEventListener("scroll",()=>{if(!tick){tick=true;requestAnimationFrame(update);}},{passive:true});
addEventListener("resize",update);update();

/* active nav link */
const links=$$('.nav-links a[href^="#"]');
if(links.length&&"IntersectionObserver"in window){
  const so=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;
    links.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+e.target.id));
  }),{rootMargin:"-45% 0px -50% 0px"});
  links.forEach(l=>{const s=document.getElementById(l.getAttribute("href").slice(1));if(s)so.observe(s);});
}

/* desktop-only: hero mouse parallax, card tilt + spotlight, magnetic buttons */
if(fine&&!reduce){
  if(hero){
    const layers=[[".portrait-accent",-26],[".portrait-card",16],[".floating-card-top",50],[".floating-card-bottom",-40],[".hero-glow-one",80],[".hero-glow-two",-70]]
      .map(([s,d])=>({el:$(s),d})).filter(l=>l.el);
    let tx=0,ty=0,cx=0,cy=0,raf=0;
    const step=()=>{
      raf=0;cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
      layers.forEach(l=>l.el.style.translate=cx*l.d+"px "+cy*l.d+"px");
      if(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)raf=requestAnimationFrame(step);
    };
    hero.addEventListener("mousemove",e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;if(!raf)raf=requestAnimationFrame(step);});
    hero.addEventListener("mouseleave",()=>{tx=ty=0;if(!raf)raf=requestAnimationFrame(step);});
  }
  $$(".project-card").forEach(c=>{
    const pill=document.createElement("span");pill.className="view-pill";pill.textContent="View case study \u2197";c.appendChild(pill);
    c.addEventListener("mousemove",e=>{const r=c.getBoundingClientRect();pill.style.left=e.clientX-r.left+"px";pill.style.top=e.clientY-r.top+"px";});
  });
  $$(".skill-panel,.project-card,.project-hero-image").forEach(el=>{
    el.classList.add("tilt","spot");
    el.addEventListener("mousemove",e=>{
      const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      el.style.setProperty("--ry",(x-.5)*8+"deg");el.style.setProperty("--rx",(.5-y)*6+"deg");
      el.style.setProperty("--mx",x*100+"%");el.style.setProperty("--my",y*100+"%");
    });
    el.addEventListener("mouseleave",()=>{el.style.setProperty("--rx","0deg");el.style.setProperty("--ry","0deg");});
  });
  $$(".btn").forEach(b=>{
    b.addEventListener("mousemove",e=>{const r=b.getBoundingClientRect();b.style.translate=(e.clientX-r.left-r.width/2)*.18+"px "+(e.clientY-r.top-r.height/2)*.3+"px";});
    b.addEventListener("mouseleave",()=>{b.style.translate="";});
  });
}

/* drifting leaf particles (hero + contact) */
function leaves(host,count,colsIn){
  if(!host||reduce)return;
  const cv=document.createElement("canvas");cv.className="fx-canvas";cv.setAttribute("aria-hidden","true");host.prepend(cv);
  const ctx=cv.getContext("2d"),dpr=Math.min(devicePixelRatio||1,2),cols=colsIn||["#18a99a","#6edbd1","#3bc2b5","#ffffff"];
  let w=0,h=0,raf=0,ps=[];
  const size=()=>{w=host.clientWidth;h=host.clientHeight;cv.width=w*dpr;cv.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};
  const mk=init=>({x:Math.random()*w,y:init?Math.random()*h:-20,s:5+Math.random()*10,vy:.25+Math.random()*.55,ph:Math.random()*6.28,sw:.4+Math.random()*.8,r:Math.random()*6.28,vr:(Math.random()-.5)*.02,a:.15+Math.random()*.35,c:cols[Math.random()*cols.length|0]});
  size();ps=Array.from({length:count},()=>mk(true));
  const frame=()=>{
    ctx.clearRect(0,0,w,h);
    ps.forEach((p,i)=>{
      p.ph+=.012;p.x+=Math.sin(p.ph)*p.sw;p.y+=p.vy;p.r+=p.vr;
      if(p.y>h+20)ps[i]=mk(false);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.globalAlpha=p.a;ctx.fillStyle=p.c;
      ctx.beginPath();ctx.moveTo(0,-p.s);ctx.quadraticCurveTo(p.s*.7,0,0,p.s);ctx.quadraticCurveTo(-p.s*.7,0,0,-p.s);ctx.fill();ctx.restore();
    });
    raf=requestAnimationFrame(frame);
  };
  new IntersectionObserver(es=>{
    if(es[0].isIntersecting){if(!raf)frame();}else{cancelAnimationFrame(raf);raf=0;}
  }).observe(host);
  addEventListener("resize",size);
}
const n=innerWidth<700?14:28;
leaves($(".hero"),n);leaves($(".career-section"),n);
if(/theme-/.test(document.body.className)){
  const cs=getComputedStyle(document.body),g=v=>cs.getPropertyValue(v).trim();
  leaves($(".project-hero"),n,[g("--hero-accent")||"#fff",g("--teal")||"#18a99a","#ffffff"]);
}
})();
