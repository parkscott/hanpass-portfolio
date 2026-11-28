/* shared case-study interactions (v3)
   - reveals play forward whenever an element comes into view (scrolling down or up)
     and reset silently once it is fully off screen, so nothing ever "rewinds" in view
   - sticky storytelling (hub / tour / horizontal loop) stays tied to scroll position */
(()=>{
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];

  /* counters: animates the leading number, keeps suffix/prefix */
  const count=el=>{
    const raw=el.dataset.final||el.textContent; el.dataset.final=raw;
    const m=raw.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/); if(!m||reduce){el.textContent=raw;return}
    const to=parseFloat(m[2]),dec=(m[2].split('.')[1]||'').length,t0=performance.now(),d=1400;
    const f=t=>{const p=clamp((t-t0)/d),v=to*(1-Math.pow(1-p,3));el.textContent=m[1]+v.toFixed(dec)+m[3];if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)};

  /* counters run once when first seen; nothing is hidden */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;$$('[data-count]',e.target).forEach(count);io.unobserve(e.target)}),{threshold:.3});
  $$('.oc-stat').forEach(el=>io.observe(el));
  const viewP=el=>{const r=el.getBoundingClientRect();return clamp((innerHeight-r.top)/(innerHeight+r.height))};
  const baLists=$$('.ba-list'), jr=document.querySelector('.jr'), jrFill=jr?.querySelector('.jr-line i'), jrSteps=jr?$$('.jr-step',jr):[];
  $$('.pills').forEach(p=>$$('span',p).forEach((s,i)=>s.style.transitionDelay=(i*.07)+'s'));

  /* tour: active step follows the reading line */
  const tour=document.querySelector('.tour');
  if(tour){
    const imgs=$$('.tour-phone img',tour), steps=$$('.tstep',tour), cnt=tour.querySelector('.tour-count b');
    const scr=tour.querySelector('.scr');
    const set=i=>{steps.forEach((s,j)=>s.classList.toggle('on',j===i));
      const k=+steps[i].dataset.img; imgs.forEach((im,j)=>{im.classList.toggle('on',j===k);im.classList.toggle('past',j<k)});
      if(cnt)cnt.textContent=String(i+1).padStart(2,'0');
      if(scr&&imgs[k])scr.style.setProperty('--ar',imgs[k].dataset.ar)};
    let cur=-1;
    const upd=()=>{let i=0;const mid=innerHeight*0.5;steps.forEach((st,j)=>{if(st.getBoundingClientRect().top<mid)i=j});if(i!==cur){cur=i;set(i)}};
    addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  }

  const stickyP=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
  const bar=document.getElementById('progress');
  const hub=document.querySelector('.hub'), hubImgs=hub?$$('.hub-phone img',hub):[], hubArts=hub?$$('.hub-copy article',hub):[], hubTabs=hub?$$('.hub-tab',hub):[];
  const hz=document.querySelector('.hz'), hzTrack=hz?.querySelector('.hz-track'), hzBar=hz?.querySelector('.hz-bar i'), loopChips=$$('.loop-row span');
  const cvPh=$$('.cv-phones img');
  let hubI=-1;

  function frame(){
    const h=document.documentElement;
    if(bar)bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';
    baLists.forEach(l=>{const p=viewP(l);$$('li',l).forEach((li,i)=>li.classList.toggle('on',reduce||p>0.3+i*0.06))});
    if(jr){const p=reduce?1:clamp((viewP(jr)-0.2)/0.4),mob=innerWidth<=860;jrFill.style.transform=(mob?'scaleY(':'scaleX(')+p+')';
      jrSteps.forEach((s,i)=>s.classList.toggle('on',p>=i/Math.max(1,jrSteps.length-1)-0.001))}
    if(hub){const p=stickyP(hub),n=hubImgs.length,i=Math.min(n-1,Math.floor(p*n));
      hubTabs.forEach((t,j)=>t.style.setProperty('--p',clamp(p*n-j)));
      if(i!==hubI){hubI=i;hubImgs.forEach((im,j)=>im.classList.toggle('on',j===i));hubArts.forEach((a,j)=>a.classList.toggle('on',j===i));hubTabs.forEach((t,j)=>t.classList.toggle('on',j<=i))}}
    if(hz){const p=stickyP(hz),max=Math.max(0,hzTrack.scrollWidth-hzTrack.parentElement.clientWidth);
      hzTrack.style.transform='translateX('+(-max*(reduce?0:p))+'px)';hzBar.style.transform='scaleX('+p+')';
      const n=loopChips.length;loopChips.forEach((c,j)=>c.classList.toggle('on',p>=j/n-0.02))}
  }
  /* tap-to-enlarge for deck images */
  const vw=document.createElement('div');vw.className='viewer';vw.innerHTML='<span class="viewer-hint">크게 보기 · 스크롤해서 확인</span><img alt=""><button aria-label="닫기">✕</button>';document.body.appendChild(vw);
  const vimg=vw.querySelector('img');const close=()=>{vw.classList.remove('on');document.body.style.overflow=''};
  $$('.shot img,.sl img,.gal img').forEach(im=>{im.classList.add('zoomable');im.addEventListener('click',()=>{vimg.src=im.currentSrc||im.src;vimg.alt=im.alt;vw.scrollTop=0;vw.classList.add('on');document.body.style.overflow='hidden'})});
  vw.addEventListener('click',e=>{if(e.target!==vimg)close()});addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  /* cover visual drift */
  const cvv=document.querySelector('.cv-visual img');



  /* v7: sections come in once as they are reached; cover phones drift with the scroll */
  if(!reduce){document.documentElement.classList.add('rvjs');
    const vh0=innerHeight;const els=$$('.rv, .oc-stat');
    els.forEach(el=>{if(el.getBoundingClientRect().top<vh0*0.92)el.classList.add('in')});
    const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in')}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
    els.forEach(el=>{if(!el.classList.contains('in'))rio.observe(el)});
    const cps=$$('.cv-phones img');
    const drift=()=>{if(innerWidth<=860){cps.forEach(i=>i.style.translate='');return}const y=scrollY;cps.forEach((i,k)=>i.style.translate='0 '+(-(y*(k?0.10:0.05))).toFixed(1)+'px')};
    addEventListener('scroll',()=>requestAnimationFrame(drift),{passive:true});drift()}


  /* v9: headline marker — the part after the comma is underlined softly, once */
  if(!reduce){const mio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go')}}),{rootMargin:'0px 0px -15% 0px'});
    $$('.h2').forEach(h=>{if(h.children.length)return;const t=h.textContent;const i=t.lastIndexOf(',');if(i<2||i>t.length-4)return;
      h.textContent=t.slice(0,i+1)+' ';const sp=document.createElement('span');sp.className='mk';sp.textContent=t.slice(i+1).trim();h.appendChild(sp);mio.observe(sp)})}


  /* v10: cards that are not already part of a reveal rise in turn as they are reached */
  if(!reduce){const vh0=innerHeight;const zio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('go')}}),{rootMargin:'0px 0px -10% 0px',threshold:0.01});
    const cards=$$('.hz-card, .ba-list li, .calls .call:not(.rv), .tstep .call').filter(el=>el.getBoundingClientRect().top>vh0*0.92&&!el.closest('.hz'));
    const g=new Map();cards.forEach(el=>{const p=el.parentElement;if(!g.has(p))g.set(p,[]);g.get(p).push(el)});
    g.forEach(l=>l.forEach((el,i)=>{el.classList.add('rz');el.style.setProperty('--rd',Math.min(i*0.09,0.54)+'s');zio.observe(el)}))}

  let tick=false;const on=()=>{if(!tick){tick=true;requestAnimationFrame(()=>{frame();tick=false})}};
  addEventListener('scroll',on,{passive:true});addEventListener('resize',on);frame();
})();

/* replay: when something leaves through the bottom of the screen (scrolling back up), it is quietly reset so it plays again on the way down */
(()=>{const pairs=[['.rq','go'],['.rz','go'],['.mk','go'],['.rv','in'],['.oc-stat','in']];
const ro=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting||e.boundingClientRect.top<=0)return;const el=e.target;(el._rc||[]).forEach(c=>el.classList.remove(c))}),{threshold:0});
setTimeout(()=>pairs.forEach(([s,c])=>document.querySelectorAll(s).forEach(el=>{if(!el._rc){el._rc=[];ro.observe(el)}if(!el._rc.includes(c))el._rc.push(c)})),300)})();
