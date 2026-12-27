// Continuous strips with native touchscreen scrolling. Only the original
// set of cards participates in tab order and screen reader navigation.
(() => {
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  for(const track of document.querySelectorAll('[aria-roledescription="carousel"]')){
    const originals=[...track.children];
    const parent=track.closest('[data-transformation-gallery],[data-review-carousel],[data-service-showcase]');
    const toggle=parent.querySelector('.carousel-pause');
    const rate=track.id==='transformation-track'?18:track.id==='home-reviews-track'?24:28;
    let paused=motion.matches,hover=false,visible=false,drag=null,ignoreClick=false,hasFocus=false;
    let interval=0,start=0,position=0,stopUntil=0,lastTime=0,frame=0;
    const defer=(ms=2600)=>{stopUntil=performance.now()+ms};
    function copy(){
      const frag=document.createDocumentFragment();
      for(const card of originals){
        const clone=card.cloneNode(true);
        clone.setAttribute('aria-hidden','true');
        clone.setAttribute('data-loop-copy','');
        clone.removeAttribute('id');
        clone.tabIndex=-1;
        for(const el of clone.querySelectorAll('a,button,[tabindex]'))el.tabIndex=-1;
        frag.append(clone);
      }
      return frag;
    }
    for(let i=0;i<3;i++){track.prepend(copy());track.append(copy())}
    track.addEventListener('dragstart',e=>e.preventDefault());
    const stride=()=>interval/originals.length;
    function measure(){
      const fraction=interval?(track.scrollLeft-start)/interval:0;
      const first=originals[0].getBoundingClientRect();
      const next=originals.at(-1).nextElementSibling.getBoundingClientRect();
      interval=next.left-first.left;
      start=first.left-track.children[0].getBoundingClientRect().left;
      track.scrollLeft=start+fraction*interval;
      position=track.scrollLeft;
    }
    measure();
    const resize=new ResizeObserver(measure);
    resize.observe(track);
    resize.observe(originals[0]);
    function setPaused(value){
      paused=value;
      toggle.setAttribute('aria-pressed',String(value));
      toggle.setAttribute('aria-label',(value?'Resume':'Pause')+' automatic scrolling');
      if(!value) stopUntil=0;
    }
    setPaused(paused);
    toggle.addEventListener('click',()=>setPaused(!paused));
    motion.addEventListener('change',e=>setPaused(e.matches));
    function move(time){
      const dt=Math.min(time-lastTime,50);
      lastTime=time;
      const x=track.scrollLeft;
      if(Math.abs(x-position)>1)position=x;
      if(!drag && !hasFocus && interval && Math.abs(x-start)>interval*1.45){
        position=start+((x-start)%interval);
        track.scrollLeft=position;
      }
      if(!paused && !hover && !drag && !hasFocus && time>stopUntil &&
         !document.hidden && !document.body.classList.contains('menu-open') && !document.querySelector('dialog[open]')){
        position+=rate*dt/1000;
        track.scrollLeft=position;
      }
      if(visible)frame=requestAnimationFrame(move);
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      cancelAnimationFrame(frame);
      if(visible){lastTime=performance.now();frame=requestAnimationFrame(move)}
    });
    observer.observe(track);
    track.addEventListener('wheel',()=>defer(),{passive:true});
    track.addEventListener('pointerenter',e=>{hover=e.pointerType==='mouse'});
    track.addEventListener('pointerleave',()=>{hover=false});
    track.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0)return;
      ignoreClick=false;
      defer();
      drag={id:e.pointerId,mouse:e.pointerType==='mouse',x:e.clientX,left:track.scrollLeft,moved:false};
    });
    track.addEventListener('pointermove',e=>{
      if(!drag?.mouse || drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x;
      if(!drag.moved && Math.abs(dx)<5)return;
      if(!drag.moved){
        drag.moved=true;
        track.classList.add('is-dragging');
        track.setPointerCapture(e.pointerId);
      }
      track.scrollLeft=drag.left-dx;
      e.preventDefault();
    });
    const end=e=>{
      if(!drag || e.pointerId!==drag.id)return;
      ignoreClick=drag.moved;
      drag=null;
      track.classList.remove('is-dragging');
      position=track.scrollLeft;
      defer();
    };
    window.addEventListener('pointerup',end);
    window.addEventListener('pointercancel',end);
    track.addEventListener('lostpointercapture',end);
    track.addEventListener('click',e=>{
      if(ignoreClick && e.detail){e.preventDefault();e.stopImmediatePropagation()}
      ignoreClick=false;
    },true);
    track.addEventListener('focusin',e=>{hasFocus=e.target.matches(':focus-visible')});
    track.addEventListener('focusout',()=>{hasFocus=false});
    track.addEventListener('keydown',e=>{
      if(e.altKey || e.metaKey || e.ctrlKey)return;
      if(e.key===' ' && e.target===track){
        e.preventDefault();setPaused(!paused);hasFocus=false;return;
      }
      const step=stride();
      const actions={Home:start,End:start+interval-step,ArrowLeft:track.scrollLeft-step,ArrowRight:track.scrollLeft+step};
      if(!Object.hasOwn(actions,e.key))return;
      e.preventDefault();
      defer(4000);
      let x=actions[e.key];
      if(x<start-interval)x+=interval;
      if(x>start+interval)x-=interval;
      track.scrollTo({left:x,behavior:motion.matches?'instant':'smooth'});
    });
  }
})();
