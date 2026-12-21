/* The entrance: on a first visit, the hero draws itself as a green blueprint,
   stands up to face you, and hands over to the real page piece by piece.
   window.runIntro('blueprint') plays it and resolves with what the hero should treat as
   already in place ({skip:[elements], sweepY}), so the page picks up where the drawing ends. */
(function(){
const css=`
#intro{position:fixed;inset:0;z-index:100;background:#09090b;overflow:hidden;perspective:1000px;transition:opacity .6s cubic-bezier(.2,.7,.1,1)}
#intro.out{opacity:0;pointer-events:none}
#intro .ix-skip{position:absolute;right:18px;bottom:16px;z-index:5;font:11px "JetBrains Mono",monospace;color:#71717a;padding:6px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.07);background:rgba(9,9,11,.6);cursor:pointer}
#intro .ix-skip:hover{color:#fafafa}
`;
const ease3=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2, out3=p=>1-Math.pow(1-p,3), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rnd=(a,b)=>a+Math.random()*(b-a);

function shell(){
  const st=document.createElement('style');st.textContent=css;document.head.append(st);
  const o=document.createElement('div');o.id='intro';o.setAttribute('aria-hidden','true');
  o.innerHTML='<button class="ix-skip" type="button">Skip intro →</button>';document.body.append(o);
  document.documentElement.style.overflow='hidden';scrollTo(0,0);
  return o;
}
function finish(o,res,out){
  o.classList.add('out');document.documentElement.style.overflow='';
  setTimeout(()=>o.remove(),700);res(out);
}
// the hero frame's real box (it waits at scale .975 until the page starts)
/* ---------------- shared: where the hero will sit once it is in place ---------------- */
function heroLayout(){
  const fr=document.getElementById('frame'),h1=document.querySelector('header h1.gt');
  const rvs=[...fr.querySelectorAll('.rv, .gt .ch, .card')].concat(fr.classList.contains('rv')?[fr]:[]);
  rvs.forEach(e=>e.classList.add('ix-measure'));
  const st=document.createElement('style');st.textContent='.ix-measure{transform:none!important;animation:none!important}';document.head.append(st);
  const R=e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}};
  const chs=[...h1.querySelectorAll('.ch')],cs=getComputedStyle(chs[0]);
  const fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight)||fs,pt=parseFloat(cs.paddingTop),pl=parseFloat(cs.paddingLeft);
  const font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m=document.createElement('canvas').getContext('2d');m.font=font;const mm=m.measureText('Hg');
  const asc=mm.fontBoundingBoxAscent,dsc=mm.fontBoundingBoxDescent;
  // read each letter's true baseline with a zero-size marker sitting on it
  const letters=chs.map(c=>{const r=c.getBoundingClientRect(),mk=document.createElement('i');
    mk.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';c.append(mk);const base=mk.getBoundingClientRect().top;mk.remove();
    return {t:c.textContent,x:r.left+pl,base,box:{x:r.left,y:r.top,w:r.width,h:r.height}}});
  const q=sel=>[...fr.querySelectorAll(sel)].map(R);
  const sub=fr.querySelector('.sub'),rg=document.createRange();rg.selectNodeContents(sub);
  const out={frame:R(fr),font,fs,letters,h1:R(h1),nav:q('nav.top')[0],logo:q('.me')[0],links:q('.links a'),pill:q('.pill')[0],
    subLines:[...rg.getClientRects()].map(r=>({x:r.left,y:r.top,w:r.width,h:r.height})),sub:R(sub),
    cards:q('.card'),thumbs:q('.card img, .card .th'),bar:q('#bar')[0],bars:q('#bar .bio, #bar .go')};
  rvs.forEach(e=>e.classList.remove('ix-measure'));st.remove();
  return out;
}

/* ---------------- 8. blueprint to build ---------------- */
function blueprint(){return new Promise(res=>{
  const L=heroLayout(),o=shell(),W=innerWidth,H=innerHeight,F=L.frame;
  o.style.perspective='1500px';o.style.perspectiveOrigin=`${F.x+F.w/2}px ${F.y+F.h/2}px`;
  const NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('width',W);svg.setAttribute('height',H);
  svg.style.cssText=`position:absolute;inset:0;overflow:visible;transform-origin:${F.x+F.w/2}px ${F.y+F.h/2}px`;o.append(svg);
  let order=0;const lines=[];let grp='grid';
  const add=(tag,attrs,draw=true,delay)=>{const el=document.createElementNS(NS,tag);for(const k in attrs)el.setAttribute(k,attrs[k]);
    if(draw){el.setAttribute('pathLength','1');el.style.strokeDasharray='1';el.style.strokeDashoffset='1';lines.push({el,d:delay??order++*45})}
    el.dataset.g=grp;svg.append(el);return el};
  const G='rgba(111,220,154,', line={fill:'none',stroke:G+'.75)','stroke-width':1};
  const rect=(r,rx=0,extra={},delay)=>add('rect',{x:r.x,y:r.y,width:r.w,height:r.h,rx,...line,...extra},true,delay);
  // grid + guides
  for(let i=0;i<=12;i++){const x=F.x+34+(F.w-68)*i/12;add('line',{x1:x,y1:F.y,x2:x,y2:F.y+F.h,stroke:G+'.09)','stroke-width':1},true,i*25)}
  add('line',{x1:F.x-60,y1:L.h1.y,x2:F.x+F.w+60,y2:L.h1.y,stroke:G+'.2)','stroke-dasharray':'3 4'},false);
  add('line',{x1:F.x-60,y1:L.h1.y+L.h1.h,x2:F.x+F.w+60,y2:L.h1.y+L.h1.h,stroke:G+'.2)','stroke-dasharray':'3 4'},false);
  order=4;grp='frame';
  const fr=rect(F,22,{'stroke-width':1.2});
  grp='nav';if(L.nav){rect(L.logo,3);L.links.forEach(r=>rect(r,3));rect(L.pill,L.pill.h/2)}
  // headline as outlined type
  const tx=[];L.letters.forEach((l,i)=>{const t=document.createElementNS(NS,'text');t.textContent=l.t;
    t.setAttribute('x',l.x);t.setAttribute('y',l.base);t.style.font=L.font;
    Object.assign(t.style,{fill:'rgba(250,250,250,0)',stroke:G+'.9)',strokeWidth:'1',strokeDasharray:'900',strokeDashoffset:'900',transition:'fill .6s'});
    t.dataset.g='h1';svg.append(t);tx.push(t);lines.push({el:t,d:350+i*55,len:900})});
  order=Math.max(order,12);
  grp='sub';L.subLines.forEach(r=>rect({x:r.x,y:r.y+r.h*.3,w:r.w,h:r.h*.4},2,{stroke:G+'.45)'}));
  grp='cards';L.cards.forEach((r,i)=>{rect(r,12);const s=r.h-16;rect({x:r.x+8,y:r.y+8,w:s,h:s},6,{stroke:G+'.45)'})});
  grp='bar';if(L.bar)add('line',{x1:F.x+34,y1:L.bar.y,x2:F.x+F.w-34,y2:L.bar.y,...line},true);
  L.bars.forEach(r=>rect(r,4,{stroke:G+'.45)'}));
  // annotations
  grp='note';
  const note=(x,y,txt,anchor='start')=>{const t=add('text',{x,y,'text-anchor':anchor,fill:G+'.8)'},false);t.textContent=txt;
    t.style.cssText='font:10px "JetBrains Mono",monospace;letter-spacing:.08em;opacity:0;transition:opacity .5s';lines.push({el:t,d:900+order++*40,fade:1});return t};
  note(F.x,F.y-10,`FRAME  ${Math.round(F.w)} × ${Math.round(F.h)}  ·  R22`);
  note(F.x+F.w,F.y-10,'GLASS  BLUR 22  ·  #6FDC9A','end');
  const hx=L.h1.x-14;add('line',{x1:hx,y1:L.h1.y,x2:hx,y2:L.h1.y+L.h1.h,...line},true);
  note(hx-8,L.h1.y+L.h1.h/2,`H1  ${Math.round(L.fs)}`,'end');
  note(L.h1.x,L.h1.y+L.h1.h+16,'INTER TIGHT 500  ·  −0.06EM');
  if(L.cards[0])note(L.cards[0].x,L.cards[0].y-10,`CARDS  ×${L.cards.length}`);
  let t0=0,done=false,filled=false;
  const end=()=>{if(done)return;done=true;finish(o,res,{skip:[document.getElementById('frame'),document.querySelector('header h1.gt')],light:[L.h1.x+L.h1.w*.55,L.h1.y+L.h1.h*.5]})};
  o.querySelector('.ix-skip').onclick=end;addEventListener('keydown',e=>{if(e.key==='Escape')end()},{once:true});
  const DRAW=420,ROT0=1500,ROT=1250;
  function handoff(){
    done=true;
    // bring the page's own entrance forward so it lands inside the wireframe
    document.querySelectorAll('#frame .h[style*="--d"], #frame .card').forEach(el=>{const d=parseFloat(el.style.getPropertyValue('--d'));if(d)el.style.setProperty('--d',Math.round(d*.45)+'ms')});
    // no fixed light: the page's own left-to-right sweep plays, a little lower than usual
    res({skip:[document.getElementById('frame'),document.querySelector('header h1.gt')],sweepY:.56});
    document.documentElement.style.overflow='';o.style.pointerEvents='none';o.querySelector('.ix-skip').style.opacity=0;
    o.style.transition='background-color .9s cubic-bezier(.2,.7,.1,1)';o.style.backgroundColor='rgba(9,9,11,0)';
    const AT={grid:0,note:0,h1:120,frame:350,nav:250,sub:650,cards:700,bar:800};
    svg.querySelectorAll('[data-g]').forEach(el=>{el.style.transition='opacity .8s cubic-bezier(.2,.7,.1,1), fill .6s';
      setTimeout(()=>{el.style.opacity=0},AT[el.dataset.g]||0)});
    setTimeout(()=>o.remove(),1800);
  }
  const frame=now=>{if(done)return;if(!t0)t0=now;const t=now-t0;
    for(const l of lines){const k=ease3(clamp((t-l.d)/(l.len?1100:DRAW),0,1));
      if(l.fade)l.el.style.opacity=k?1:0;else if(l.len)l.el.style.strokeDashoffset=l.len*(1-k);else l.el.style.strokeDashoffset=1-k}
    // tilted plan view → stands up to face you
    const r=ease3(clamp((t-ROT0)/ROT,0,1)),u=1-r;
    svg.style.transform=`translateZ(${-260*u}px) rotateX(${54*u}deg) rotateZ(${-12*u}deg)`;
    if(r>=1&&!filled){filled=true;handoff();return}
    requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
})}

window.runIntro=kind=>kind==='blueprint'?blueprint():Promise.resolve({});
})();
